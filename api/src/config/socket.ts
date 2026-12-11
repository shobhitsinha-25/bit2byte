
import { Server } from "socket.io";
import type { Server as HttpServer } from "node:http";
import type { Role } from "../generated/prisma/client.js";

import { verifyAccessToken } from "../modules/auth/auth.middleware.js";
import { authorizeBookingForCall } from "../modules/video-call/video-call.service.js";

interface SocketUser {
  id: string;
  role: Role;
}


declare module "socket.io" {
  interface SocketData {
    user: SocketUser;
  }
}


const getSocketUser = (socket: {
  data: { user?: SocketUser };
}): SocketUser | null => {
  return socket.data.user ?? null;
};

let io: Server | null = null;

export const initializeSocket = (httpServer: HttpServer): Server => {
  const socketServer = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:5173",
      credentials: true,
    },
  });

  // Authenticate the socket using the existing access-token verifier.
  socketServer.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.accessToken;

      if (typeof token !== "string" || !token) {
        return next(new Error("Authentication required"));
      }

      socket.data.user = verifyAccessToken(token);

      return next();
    } catch {
      return next(new Error("Invalid or expired access token"));
    }
  });

  socketServer.on("connection", (socket) => {
    const user = socket.data.user;

    console.log(`Authenticated socket connected: ${socket.id}`);

    // =====================================
    // JOIN VIDEO CALL
    // =====================================

    socket.on("call:join", async (payload: unknown) => {
      if (
        !payload ||
        typeof payload !== "object" ||
        !("bookingId" in payload)
      ) {
        socket.emit("call:error", {
          code: "INVALID_BOOKING_ID",
          message: "A valid booking ID is required",
        });
        return;
      }

      const bookingId = (payload as { bookingId: unknown }).bookingId;

      if (
        typeof bookingId !== "string" ||
        bookingId.length === 0 ||
        bookingId.length > 128
      ) {
        socket.emit("call:error", {
          code: "INVALID_BOOKING_ID",
          message: "A valid booking ID is required",
        });
        return;
      }

      try {
        const booking = await authorizeBookingForCall(user, bookingId);
        const roomId = `booking:${booking.bookingId}`;

        const alreadyJoined = socket.rooms.has(roomId);
        const roomSize = socketServer.sockets.adapter.rooms.get(roomId)?.size ?? 0;

        await socket.join(roomId);

        socket.emit("call:joined", {
          bookingId: booking.bookingId,
          roomId,
          role: booking.role,
          startAt: booking.startAt.toISOString(),
          endAt: booking.endAt.toISOString(),
          otherParticipantPresent:
            roomSize > (alreadyJoined ? 1 : 0),
        });

        if (!alreadyJoined) {
          socket.to(roomId).emit("call:participant-joined", {
            userId: user.id,
            role: user.role,
          });
        }
      } catch (error) {
        const code =
          error instanceof Error
            ? error.message
            : "CALL_JOIN_FAILED";

        const messages: Record<string, string> = {
          CALL_ROLE_NOT_ALLOWED:
            "Only students and mentors can join video calls",
          CALL_BOOKING_NOT_FOUND:
            "Confirmed booking not found or you are not a participant",
          CALL_USER_INACTIVE:
            "An account associated with this booking is inactive",
          CALL_NOT_OPEN:
            "The video call is not open yet",
          CALL_ENDED:
            "The video call join window has ended",
        };

        socket.emit("call:error", {
          code,
          message: messages[code] ?? "Unable to join this video call",
        });
      }
    });

    // =====================================
    // LEAVE VIDEO CALL
    // =====================================

    socket.on("call:leave", () => {
      const callRooms = [...socket.rooms].filter((room) =>
        room.startsWith("booking:")
      );

      for (const roomId of callRooms) {
        socket.to(roomId).emit("call:participant-left", {
          userId: user.id,
          role: user.role,
        });

        void socket.leave(roomId);
      }
    });

    // Notify other participant if the connection drops.
    socket.on("disconnecting", () => {
      const callRooms = [...socket.rooms].filter((room) =>
        room.startsWith("booking:")
      );

      for (const roomId of callRooms) {
        socket.to(roomId).emit("call:participant-left", {
          userId: user.id,
          role: user.role,
        });
      }
    });

    socket.on("disconnect", (reason) => {
      console.log(`Socket disconnected: ${socket.id}, reason: ${reason}`);
    });
  });

  io = socketServer;
  return socketServer;
};

export const getIO = (): Server => {
  if (!io) {
    throw new Error("Socket.IO has not been initialized");
  }

  return io;
};
