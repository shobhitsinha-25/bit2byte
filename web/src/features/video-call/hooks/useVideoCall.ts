
import { useCallback, useEffect, useRef, useState } from "react";
import type { Socket } from "socket.io-client";

import {
  createCallSocket,
  type CallJoinedPayload,
  type CallParticipantPayload,
  type CallErrorPayload,
} from "../../../services/socket";

type CallConnectionStatus =
  | "CONNECTING"
  | "CONNECTED"
  | "JOINED"
  | "DISCONNECTED"
  | "ERROR";

interface UseVideoCallReturn {
  connectionStatus: CallConnectionStatus;
  callDetails: CallJoinedPayload | null;
  otherParticipantPresent: boolean;
  error: string | null;
  socket: Socket | null;
  leaveCall: () => void;
}

export const useVideoCall = (
  bookingId: string,
  enabled: boolean
): UseVideoCallReturn => {
  const socketRef = useRef<Socket | null>(null);

  const [socket, setSocket] = useState<Socket | null>(null);

  const [connectionStatus, setConnectionStatus] =
    useState<CallConnectionStatus>("DISCONNECTED");

  const [callDetails, setCallDetails] =
    useState<CallJoinedPayload | null>(null);

  const [otherParticipantPresent, setOtherParticipantPresent] =
    useState(false);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled || !bookingId) return;

    let active = true;
    let callSocket: Socket;

    try {
      callSocket = createCallSocket();
    } catch (err) {
      setConnectionStatus("ERROR");
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create call connection."
      );
      return;
    }

    socketRef.current = callSocket;
    setSocket(callSocket);

    setConnectionStatus("CONNECTING");
    setCallDetails(null);
    setOtherParticipantPresent(false);
    setError(null);

    // Socket connected successfully.
    const handleConnect = () => {
      if (!active) return;

      setConnectionStatus("CONNECTED");
      setError(null);

      // Join the private room for this booking.
      callSocket.emit("call:join", { bookingId });
    };

    // Successfully joined the booking room.
    const handleCallJoined = (payload: CallJoinedPayload) => {
      if (!active) return;

      setCallDetails(payload);
      setOtherParticipantPresent(payload.otherParticipantPresent);
      setConnectionStatus("JOINED");
    };

    // Other participant joined.
    const handleParticipantJoined = (
      _participant: CallParticipantPayload
    ) => {
      if (!active) return;

      setOtherParticipantPresent(true);
    };

    // Other participant left.
    const handleParticipantLeft = (
      _participant: CallParticipantPayload
    ) => {
      if (!active) return;

      setOtherParticipantPresent(false);
    };

    // Server-side call error.
    const handleCallError = (payload: CallErrorPayload) => {
      if (!active) return;

      setError(payload.message);
      setConnectionStatus("ERROR");
    };

    // Socket connection error.
    const handleConnectError = (err: Error) => {
      if (!active) return;

      setError(err.message);
      setConnectionStatus("ERROR");
    };

    // Socket disconnected.
    const handleDisconnect = () => {
      if (!active) return;

      setConnectionStatus("DISCONNECTED");
      setOtherParticipantPresent(false);
    };

    // Register socket listeners.
    callSocket.on("connect", handleConnect);
    callSocket.on("call:joined", handleCallJoined);
    callSocket.on("call:participant-joined", handleParticipantJoined);
    callSocket.on("call:participant-left", handleParticipantLeft);
    callSocket.on("call:error", handleCallError);
    callSocket.on("connect_error", handleConnectError);
    callSocket.on("disconnect", handleDisconnect);

    // Start connection.
    callSocket.connect();

    // Cleanup when component unmounts or dependencies change.
    return () => {
      active = false;

      if (callSocket.connected) {
        callSocket.emit("call:leave");
      }

      callSocket.removeAllListeners();
      callSocket.disconnect();

      if (socketRef.current === callSocket) {
        socketRef.current = null;
        setSocket(null);
      }
    };
  }, [bookingId, enabled]);

  // Leave the call manually.
  const leaveCall = useCallback(() => {
    const currentSocket = socketRef.current;

    if (currentSocket) {
      if (currentSocket.connected) {
        currentSocket.emit("call:leave");
      }

      currentSocket.removeAllListeners();
      currentSocket.disconnect();

      socketRef.current = null;
    }

    setSocket(null);
    setConnectionStatus("DISCONNECTED");
    setOtherParticipantPresent(false);
    setCallDetails(null);
    setError(null);
  }, []);

  return {
    connectionStatus,
    callDetails,
    otherParticipantPresent,
    error,
    socket,
    leaveCall,
  };
};
