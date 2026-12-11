
import { useCallback, useEffect, useRef, useState } from "react";
import type { Socket } from "socket.io-client";

import {
  createPeerConnection as buildPeerConnection,
  fetchIceServers,
  getLocalMedia,
  addLocalTracks,
  stopMediaStream,
  closePeerConnection,
} from "../services/webrtc";

interface UseWebRTCProps {
  socket: Socket | null;
  bookingId: string;
}

interface CallOfferPayload {
  bookingId: string;
  offer: RTCSessionDescriptionInit;
}

interface CallAnswerPayload {
  bookingId: string;
  answer: RTCSessionDescriptionInit;
}

interface IceCandidatePayload {
  bookingId: string;
  candidate: RTCIceCandidateInit;
}

export const useWebRTC = ({ socket, bookingId }: UseWebRTCProps) => {
  const peerRef = useRef<RTCPeerConnection | null>(null);

  // Prevent multiple simultaneous ICE configuration requests.
  const peerPromiseRef = useRef<Promise<RTCPeerConnection> | null>(null);

  const localStreamRef = useRef<MediaStream | null>(null);

  // Candidates received before peer creation or remote description.
  const pendingCandidatesRef = useRef<RTCIceCandidateInit[]>([]);

  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);

  const [mediaStatus, setMediaStatus] =
    useState<RTCPeerConnectionState>("new");

  const [mediaError, setMediaError] = useState<string | null>(null);

  /**
   * Create the peer connection using Metered ICE servers.
   * Reuse the existing connection if already created.
   */
  const ensurePeerConnection = useCallback(async () => {
    if (peerRef.current) {
      return peerRef.current;
    }

    if (peerPromiseRef.current) {
      return peerPromiseRef.current;
    }

    const peerPromise = (async () => {
      try {
        setMediaError(null);

        // Retrieve STUN and TURN configuration from our backend.
        const iceServers = await fetchIceServers();

        const peer = buildPeerConnection(
          iceServers,
          (candidate) => {
            if (!socket?.connected) return;

            socket.emit("call:ice-candidate", {
              bookingId,
              candidate: candidate.toJSON(),
            });
          },
          (stream) => {
            setRemoteStream(stream);
          },
          (state) => {
            setMediaStatus(state);
          }
        );

        peerRef.current = peer;

        return peer;
      } catch (error) {
        peerPromiseRef.current = null;

        const message =
          error instanceof Error
            ? error.message
            : "Unable to initialize WebRTC connection.";

        setMediaError(message);

        throw error;
      }
    })();

    peerPromiseRef.current = peerPromise;

    try {
      return await peerPromise;
    } catch (error) {
      if (peerPromiseRef.current === peerPromise) {
        peerPromiseRef.current = null;
      }

      throw error;
    }
  }, [socket, bookingId]);

  /**
   * Get camera and microphone access.
   */
  const startMedia = useCallback(async () => {
    if (localStreamRef.current) {
      return localStreamRef.current;
    }

    try {
      setMediaError(null);

      const stream = await getLocalMedia();

      localStreamRef.current = stream;
      setLocalStream(stream);

      const peer = await ensurePeerConnection();

      addLocalTracks(peer, stream);

      return stream;
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to access camera or microphone.";

      setMediaError(message);

      throw error;
    }
  }, [ensurePeerConnection]);

  /**
   * Add buffered ICE candidates after remote description is ready.
   */
  const flushPendingCandidates = useCallback(async () => {
    const peer = peerRef.current;

    if (!peer || !peer.remoteDescription) return;

    const candidates = [...pendingCandidatesRef.current];

    pendingCandidatesRef.current = [];

    for (const candidate of candidates) {
      try {
        await peer.addIceCandidate(
          new RTCIceCandidate(candidate)
        );
      } catch (error) {
        console.error(
          "Failed to add buffered ICE candidate:",
          error
        );
      }
    }
  }, []);

  /**
   * Handle incoming offer and send answer.
   */
  const handleOffer = useCallback(
    async (payload: CallOfferPayload) => {
      if (payload.bookingId !== bookingId) return;

      try {
        setMediaError(null);

        const peer = await ensurePeerConnection();

        // Ensure local camera and microphone are ready.
        await startMedia();

        await peer.setRemoteDescription(
          new RTCSessionDescription(payload.offer)
        );

        await flushPendingCandidates();

        const answer = await peer.createAnswer();

        await peer.setLocalDescription(answer);

        if (!socket?.connected) {
          throw new Error(
            "Socket disconnected before sending the answer."
          );
        }

        socket.emit("call:answer", {
          bookingId,
          answer: peer.localDescription,
        });
      } catch (error) {
        console.error("Error handling WebRTC offer:", error);

        setMediaError(
          error instanceof Error
            ? error.message
            : "Failed to establish the call."
        );
      }
    },
    [
      bookingId,
      ensurePeerConnection,
      startMedia,
      flushPendingCandidates,
      socket,
    ]
  );

  /**
   * Handle answer received by offer creator.
   */
  const handleAnswer = useCallback(
    async (payload: CallAnswerPayload) => {
      if (payload.bookingId !== bookingId) return;

      const peer = peerRef.current;

      if (!peer) return;

      try {
        await peer.setRemoteDescription(
          new RTCSessionDescription(payload.answer)
        );

        await flushPendingCandidates();
      } catch (error) {
        console.error("Error handling WebRTC answer:", error);

        setMediaError(
          error instanceof Error
            ? error.message
            : "Failed to process call answer."
        );
      }
    },
    [bookingId, flushPendingCandidates]
  );

  /**
   * Handle incoming ICE candidates.
   *
   * Buffer candidates even if the peer connection
   * has not been created yet.
   */
  const handleIceCandidate = useCallback(
    async (payload: IceCandidatePayload) => {
      if (payload.bookingId !== bookingId) return;

      const peer = peerRef.current;

      if (!peer || !peer.remoteDescription) {
        pendingCandidatesRef.current.push(payload.candidate);
        return;
      }

      try {
        await peer.addIceCandidate(
          new RTCIceCandidate(payload.candidate)
        );
      } catch (error) {
        console.error("Error adding ICE candidate:", error);
      }
    },
    [bookingId]
  );

  /**
   * Register Socket.IO signaling listeners.
   */
  useEffect(() => {
    if (!socket) return;

    socket.on("call:offer", handleOffer);
    socket.on("call:answer", handleAnswer);
    socket.on("call:ice-candidate", handleIceCandidate);

    return () => {
      socket.off("call:offer", handleOffer);
      socket.off("call:answer", handleAnswer);
      socket.off("call:ice-candidate", handleIceCandidate);
    };
  }, [socket, handleOffer, handleAnswer, handleIceCandidate]);

  /**
   * Create and send offer.
   *
   * Mentor calls this after both participants have joined.
   */
  const createOffer = useCallback(async () => {
    try {
      setMediaError(null);

      const peer = await ensurePeerConnection();

      await startMedia();

      const offer = await peer.createOffer();

      await peer.setLocalDescription(offer);

      if (!socket?.connected) {
        throw new Error("Socket is not connected.");
      }

      socket.emit("call:offer", {
        bookingId,
        offer: peer.localDescription,
      });
    } catch (error) {
      console.error("Error creating WebRTC offer:", error);

      setMediaError(
        error instanceof Error
          ? error.message
          : "Failed to create call offer."
      );

      throw error;
    }
  }, [bookingId, ensurePeerConnection, startMedia, socket]);

  /**
   * Toggle microphone.
   */
  const toggleMic = useCallback(() => {
    const stream = localStreamRef.current;

    if (!stream) return false;

    const audioTrack = stream.getAudioTracks()[0];

    if (!audioTrack) return false;

    audioTrack.enabled = !audioTrack.enabled;

    return audioTrack.enabled;
  }, []);

  /**
   * Toggle camera.
   */
  const toggleCamera = useCallback(() => {
    const stream = localStreamRef.current;

    if (!stream) return false;

    const videoTrack = stream.getVideoTracks()[0];

    if (!videoTrack) return false;

    videoTrack.enabled = !videoTrack.enabled;

    return videoTrack.enabled;
  }, []);

  /**
   * Stop camera, microphone and peer connection.
   */
  const stopMedia = useCallback(() => {
    stopMediaStream(localStreamRef.current);

    localStreamRef.current = null;

    setLocalStream(null);
    setRemoteStream(null);

    closePeerConnection(peerRef.current);

    peerRef.current = null;
    peerPromiseRef.current = null;

    pendingCandidatesRef.current = [];

    setMediaStatus("new");
    setMediaError(null);
  }, []);

  /**
   * Cleanup when component unmounts.
   */
  useEffect(() => {
    return () => {
      stopMediaStream(localStreamRef.current);

      localStreamRef.current = null;

      closePeerConnection(peerRef.current);

      peerRef.current = null;
      peerPromiseRef.current = null;

      pendingCandidatesRef.current = [];
    };
  }, []);

  return {
    localStream,
    remoteStream,
    mediaStatus,
    mediaError,

    startMedia,
    createOffer,

    toggleMic,
    toggleCamera,

    stopMedia,
  };
};
