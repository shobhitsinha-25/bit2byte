import { io, type Socket } from "socket.io-client";
import { getAccessToken } from "./api";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

export interface CallJoinedPayload {
  bookingId: string;
  roomId: string;
  role: "STUDENT" | "MENTOR";
  startAt: string;
  endAt: string;
  otherParticipantPresent: boolean;
}

export interface CallParticipantPayload {
  userId: string;
  role: "STUDENT" | "MENTOR";
}

export interface CallErrorPayload {
  code: string;
  message: string;
}

export const createCallSocket = (): Socket => {
  const accessToken = getAccessToken();

  if (!accessToken) {
    throw new Error("Access token is not available. Please log in again.");
  }

  return io(API_URL, {
    autoConnect: false,
    transports: ["websocket", "polling"],
    withCredentials: true,
    auth: {
      accessToken,
    },
  });
};