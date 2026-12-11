
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Clock3,
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  MonitorUp,
  Users,
  Wifi,
  WifiOff,
  LoaderCircle,
} from "lucide-react";

import { useVideoCall } from "../hooks/useVideoCall";
import { useWebRTC } from "../hooks/useWebRTC";

const formatDuration = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds
  ).padStart(2, "0")}`;
};

const VideoCallPage = () => {
  const { bookingId } = useParams<{ bookingId: string }>();
  const navigate = useNavigate();

  const {
    connectionStatus,
    callDetails,
    otherParticipantPresent,
    error,
    leaveCall,
    socket,
  } = useVideoCall(bookingId ?? "", Boolean(bookingId));

  const {
    localStream,
    remoteStream,
    mediaStatus,
    mediaError,
    startMedia,
    createOffer,
    toggleMic,
    toggleCamera,
    stopMedia,
  } = useWebRTC({
    socket,
    bookingId: bookingId ?? "",
  });

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);

  const offerCreatedRef = useRef(false);
  const callStartedAtRef = useRef<number | null>(null);
  const endingRef = useRef(false);

  const [isMicEnabled, setIsMicEnabled] = useState(true);
  const [isCameraEnabled, setIsCameraEnabled] = useState(true);
  const [isJoining, setIsJoining] = useState(false);
  const [hasJoinedMedia, setHasJoinedMedia] = useState(false);
  const [duration, setDuration] = useState(0);
  const [isEnding, setIsEnding] = useState(false);

  const isMentor = callDetails?.role === "MENTOR";

  const isSocketConnected =
    connectionStatus === "CONNECTED" ||
    connectionStatus === "JOINED";

  // Attach local video stream.
  // isCameraEnabled is included because the video element is conditionally rendered.
  useEffect(() => {
    const video = localVideoRef.current;

    if (!video) return;

    video.srcObject = localStream && isCameraEnabled ? localStream : null;

    return () => {
      video.srcObject = null;
    };
  }, [localStream, isCameraEnabled]);

  // Attach remote video stream.
  useEffect(() => {
    const video = remoteVideoRef.current;

    if (!video) return;

    video.srcObject = remoteStream;

    return () => {
      video.srcObject = null;
    };
  }, [remoteStream]);

  // Start call duration after remote media is received.
  useEffect(() => {
    if (!remoteStream) {
      callStartedAtRef.current = null;
      setDuration(0);
      return;
    }

    if (!callStartedAtRef.current) {
      callStartedAtRef.current = Date.now();
    }

    const interval = window.setInterval(() => {
      if (callStartedAtRef.current) {
        setDuration(
          Math.floor((Date.now() - callStartedAtRef.current) / 1000)
        );
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [remoteStream]);

  // Mentor creates the offer once both participants have joined
  // and the mentor has enabled camera/microphone.
  useEffect(() => {
    if (
      !isMentor ||
      !otherParticipantPresent ||
      !localStream ||
      offerCreatedRef.current ||
      !socket?.connected
    ) {
      return;
    }

    offerCreatedRef.current = true;

    void createOffer().catch((err) => {
      console.error("Unable to create offer:", err);
      offerCreatedRef.current = false;
    });
  }, [
    isMentor,
    otherParticipantPresent,
    localStream,
    socket,
    createOffer,
  ]);

  // Join the call and request camera/microphone permissions.
  const handleJoinCall = async () => {
    try {
      setIsJoining(true);

      await startMedia();

      setHasJoinedMedia(true);
      setIsMicEnabled(true);
      setIsCameraEnabled(true);
    } catch (err) {
      console.error("Unable to start media:", err);
    } finally {
      setIsJoining(false);
    }
  };

  // Toggle microphone.
  const handleToggleMic = () => {
    const enabled = toggleMic();
    setIsMicEnabled(enabled);
  };

  // Toggle camera.
  const handleToggleCamera = () => {
    const enabled = toggleCamera();
    setIsCameraEnabled(enabled);
  };

  // End call and clean up resources.
  const handleEndCall = useCallback(() => {
    if (endingRef.current) return;

    endingRef.current = true;
    setIsEnding(true);

    stopMedia();
    leaveCall();

    navigate(-1);
  }, [stopMedia, leaveCall, navigate]);

  if (!bookingId) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-white">
        Invalid video session.
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#080D18] text-white">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-white/10 px-4 py-4 sm:px-8">
        <div className="flex items-center gap-3">
          <button
            onClick={handleEndCall}
            disabled={isEnding}
            className="rounded-xl p-2 text-slate-400 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
            aria-label="Leave call and go back"
          >
            <ArrowLeft size={20} />
          </button>

          <div>
            <h1 className="text-lg font-bold tracking-tight">
              Bit2Byte
            </h1>
            <p className="text-xs text-slate-400">
              Mentorship session
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs">
          {isSocketConnected ? (
            <Wifi size={14} className="text-emerald-400" />
          ) : (
            <WifiOff size={14} className="text-amber-400" />
          )}

          <span className="text-slate-300">
            {connectionStatus === "JOINED"
              ? "Connected"
              : connectionStatus === "CONNECTING"
                ? "Connecting..."
                : connectionStatus}
          </span>
        </div>
      </header>

      {/* Session details */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-8">
        <div>
          <h2 className="text-base font-semibold">
            Live video session
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            {callDetails?.role === "MENTOR"
              ? "You are joining as a mentor"
              : callDetails?.role === "STUDENT"
                ? "You are joining as a student"
                : "Verifying your booking..."}
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-sm">
          <Clock3 size={16} className="text-blue-400" />
          <span className="font-mono">{formatDuration(duration)}</span>
        </div>
      </div>

      {/* Video area */}
      <main className="mx-auto flex w-full max-w-[1500px] flex-1 flex-col px-4 pb-5 sm:px-8">
        <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Remote participant */}
          <div className="relative flex min-h-[260px] items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#151E2E] sm:min-h-[380px]">
            {remoteStream ? (
              <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-4 text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-700">
                  <Users size={32} className="text-slate-300" />
                </div>

                <div>
                  <p className="font-medium">
                    {otherParticipantPresent
                      ? "Participant is here"
                      : "Waiting for participant"}
                  </p>

                  <p className="mt-1 text-sm text-slate-400">
                    {otherParticipantPresent
                      ? "Establishing video connection..."
                      : "The other participant has not joined yet"}
                  </p>
                </div>

                {otherParticipantPresent && (
                  <LoaderCircle className="animate-spin text-blue-400" />
                )}
              </div>
            )}

            <div className="absolute bottom-4 left-4 rounded-lg bg-black/60 px-3 py-2 text-sm backdrop-blur">
              {isMentor ? "Student" : "Mentor"}
            </div>

            {remoteStream && (
              <div className="absolute bottom-4 right-4 rounded-full bg-emerald-500/20 px-3 py-1 text-xs text-emerald-300">
                Connected
              </div>
            )}
          </div>

          {/* Local participant */}
          <div className="relative flex min-h-[260px] items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#151E2E] sm:min-h-[380px]">
            {localStream && isCameraEnabled ? (
              <video
                ref={localVideoRef}
                autoPlay
                muted
                playsInline
                className="h-full w-full scale-x-[-1] object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-3 text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-700">
                  <VideoOff size={30} className="text-slate-300" />
                </div>

                <p className="text-sm text-slate-400">
                  {localStream
                    ? "Camera is off"
                    : "Your camera is not started"}
                </p>
              </div>
            )}

            <div className="absolute bottom-4 left-4 rounded-lg bg-black/60 px-3 py-2 text-sm backdrop-blur">
              You ({callDetails?.role ?? "Participant"})
            </div>

            {!isMicEnabled && (
              <div className="absolute right-4 top-4 rounded-full bg-red-500/20 p-2 text-red-300">
                <MicOff size={16} />
              </div>
            )}
          </div>
        </div>

        {/* Connection status */}
        {hasJoinedMedia && (
          <div className="mt-3 text-center text-xs text-slate-400">
            Media connection:{" "}
            <span
              className={
                mediaStatus === "connected"
                  ? "text-emerald-400"
                  : mediaStatus === "failed"
                    ? "text-red-400"
                    : "text-amber-400"
              }
            >
              {mediaStatus}
            </span>
          </div>
        )}

        {/* Error messages */}
        {(error || mediaError) && (
          <div className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
            {error || mediaError}
          </div>
        )}

        {/* Waiting information */}
        {!hasJoinedMedia && (
          <div className="mt-5 rounded-xl border border-blue-400/20 bg-blue-400/5 p-4 text-center">
            <p className="font-medium">
              Ready to join your session?
            </p>

            <p className="mt-1 text-sm text-slate-400">
              Allow camera and microphone access to start your video session.
            </p>
          </div>
        )}

        {/* Controls */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {!hasJoinedMedia ? (
            <button
              onClick={handleJoinCall}
              disabled={
                isJoining ||
                connectionStatus !== "JOINED"
              }
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-medium transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isJoining ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <Video size={18} />
              )}

              {isJoining ? "Joining..." : "Join with camera"}
            </button>
          ) : (
            <>
              {/* Microphone */}
              <button
                onClick={handleToggleMic}
                className={`flex h-12 w-12 items-center justify-center rounded-full transition ${
                  isMicEnabled
                    ? "bg-slate-700 hover:bg-slate-600"
                    : "bg-red-600 hover:bg-red-500"
                }`}
                aria-label={
                  isMicEnabled
                    ? "Mute microphone"
                    : "Unmute microphone"
                }
              >
                {isMicEnabled ? (
                  <Mic size={20} />
                ) : (
                  <MicOff size={20} />
                )}
              </button>

              {/* Camera */}
              <button
                onClick={handleToggleCamera}
                className={`flex h-12 w-12 items-center justify-center rounded-full transition ${
                  isCameraEnabled
                    ? "bg-slate-700 hover:bg-slate-600"
                    : "bg-red-600 hover:bg-red-500"
                }`}
                aria-label={
                  isCameraEnabled
                    ? "Turn camera off"
                    : "Turn camera on"
                }
              >
                {isCameraEnabled ? (
                  <Video size={20} />
                ) : (
                  <VideoOff size={20} />
                )}
              </button>

              {/* Screen sharing placeholder */}
              <button
                disabled
                title="Screen sharing will be added in a later phase"
                className="flex h-12 w-12 cursor-not-allowed items-center justify-center rounded-full bg-slate-800 text-slate-500"
                aria-label="Screen sharing coming soon"
              >
                <MonitorUp size={20} />
              </button>

              {/* End call */}
              <button
                onClick={handleEndCall}
                disabled={isEnding}
                className="flex h-12 items-center gap-2 rounded-full bg-red-600 px-6 font-medium transition hover:bg-red-500 disabled:opacity-50"
              >
                <PhoneOff size={18} />
                {isEnding ? "Leaving..." : "End call"}
              </button>
            </>
          )}
        </div>

        <p className="mt-4 text-center text-xs text-slate-500">
          Please keep your microphone and camera permissions enabled during the session.
        </p>
      </main>
    </div>
  );
};

export default VideoCallPage;
