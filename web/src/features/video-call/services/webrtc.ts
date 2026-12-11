
import api from "../../../services/api";

export const MEDIA_CONSTRAINTS: MediaStreamConstraints = {
  audio: {
    echoCancellation: true,
    noiseSuppression: true,
    autoGainControl: true,
  },
  video: {
    width: { ideal: 1280 },
    height: { ideal: 720 },
    frameRate: { ideal: 30, max: 30 },
  },
};

/**
 * Fetch STUN and TURN servers from the authenticated backend.
 */
export const fetchIceServers = async (): Promise<RTCIceServer[]> => {
  const response = await api.get<{
    success: boolean;
    data: {
      iceServers: RTCIceServer[];
    };
  }>("/video-call/ice-servers");

  const iceServers = response.data?.data?.iceServers;

  if (
    response.data?.success !== true ||
    !Array.isArray(iceServers) ||
    iceServers.length === 0
  ) {
    throw new Error("Invalid ICE server configuration received.");
  }

  return iceServers;
};

/**
 * Create a peer connection using the supplied ICE servers.
 */
export const createPeerConnection = (
  iceServers: RTCIceServer[],
  onIceCandidate: (candidate: RTCIceCandidate) => void,
  onTrack: (stream: MediaStream) => void,
  onConnectionStateChange?: (
    state: RTCPeerConnectionState
  ) => void
): RTCPeerConnection => {
  const configuration: RTCConfiguration = {
    iceServers,
    iceCandidatePoolSize: 10,
  };

  const peer = new RTCPeerConnection(configuration);

  peer.onicecandidate = (event) => {
    if (event.candidate) {
      onIceCandidate(event.candidate);
    }
  };

  peer.ontrack = (event) => {
    const stream = event.streams[0];

    if (stream) {
      onTrack(stream);
    }
  };

  peer.onconnectionstatechange = () => {
    onConnectionStateChange?.(peer.connectionState);
  };

  return peer;
};

/**
 * Request camera and microphone access.
 */
export const getLocalMedia = async (): Promise<MediaStream> => {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error(
      "Camera and microphone access is not supported in this browser or origin."
    );
  }

  return navigator.mediaDevices.getUserMedia(MEDIA_CONSTRAINTS);
};

/**
 * Stop all local media tracks.
 */
export const stopMediaStream = (
  stream: MediaStream | null
): void => {
  stream?.getTracks().forEach((track) => track.stop());
};

/**
 * Close a peer connection.
 */
export const closePeerConnection = (
  peer: RTCPeerConnection | null
): void => {
  if (!peer) return;

  peer.onicecandidate = null;
  peer.ontrack = null;
  peer.onconnectionstatechange = null;

  peer.close();
};

/**
 * Add local media tracks to the peer connection.
 */
export const addLocalTracks = (
  peer: RTCPeerConnection,
  stream: MediaStream
): void => {
  stream.getTracks().forEach((track) => {
    const alreadyAdded = peer
      .getSenders()
      .some((sender) => sender.track?.id === track.id);

    if (!alreadyAdded) {
      peer.addTrack(track, stream);
    }
  });
};
