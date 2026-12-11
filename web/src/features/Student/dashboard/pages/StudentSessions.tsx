
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarDays,
  Clock3,
  UserRound,
  BookOpen,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Video,
  Timer,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import DashboardLayout from "../../../../layout/DashboardLayout";
import api from "../../../../services/api";

type BookingStatus =
  | "PENDING_PAYMENT"
  | "CONFIRMED"
  | "CANCELLED"
  | "COMPLETED"
  | "PAYMENT_FAILED";

interface Session {
  id: string;
  amount: string;
  currency: string;
  status: BookingStatus;
  createdAt: string;
  expiresAt: string | null;

  availability: {
    id: string;
    startAt: string;
    endAt: string;

    topic: {
      id: string;
      name: string;
      slug: string;
    };

    mentorProfile: {
      user: {
        id: string;
        name: string;
      };
    };
  };

  payments: {
    id: string;
    status: string;
    amount: string;
    currency: string;
  }[];
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

type SessionTimeState =
  | "UPCOMING"
  | "JOINABLE"
  | "LIVE"
  | "GRACE_PERIOD"
  | "ENDED";

const JOIN_BEFORE_MINUTES = 10;
const JOIN_AFTER_MINUTES = 15;

const JOIN_BEFORE_MS = JOIN_BEFORE_MINUTES * 60 * 1000;
const JOIN_AFTER_MS = JOIN_AFTER_MINUTES * 60 * 1000;

const filters: { label: string; value: string }[] = [
  { label: "All Sessions", value: "" },
  { label: "Upcoming", value: "CONFIRMED" },
  { label: "Pending Payment", value: "PENDING_PAYMENT" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Cancelled", value: "CANCELLED" },
  { label: "Payment Failed", value: "PAYMENT_FAILED" },
];

const statusStyles: Record<BookingStatus, string> = {
  PENDING_PAYMENT: "bg-amber-50 text-amber-700",
  CONFIRMED: "bg-blue-50 text-blue-700",
  CANCELLED: "bg-red-50 text-red-700",
  COMPLETED: "bg-emerald-50 text-emerald-700",
  PAYMENT_FAILED: "bg-rose-50 text-rose-700",
};

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const formatTime = (date: string) =>
  new Date(date).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });

const formatStatus = (status: BookingStatus) =>
  status.replaceAll("_", " ");

/**
 * Determines whether a student can join a session.
 *
 * Join window:
 * 10 minutes before start time
 * Until 15 minutes after end time
 */
const getSessionTimeState = (
  startAt: string,
  endAt: string,
  currentTime: number
): SessionTimeState => {
  const startTime = new Date(startAt).getTime();
  const endTime = new Date(endAt).getTime();

  if (
    !Number.isFinite(startTime) ||
    !Number.isFinite(endTime) ||
    endTime <= startTime
  ) {
    return "ENDED";
  }

  const joinOpensAt = startTime - JOIN_BEFORE_MS;
  const joinClosesAt = endTime + JOIN_AFTER_MS;

  if (currentTime < joinOpensAt) {
    return "UPCOMING";
  }

  if (currentTime > joinClosesAt) {
    return "ENDED";
  }

  if (currentTime < startTime) {
    return "JOINABLE";
  }

  if (currentTime <= endTime) {
    return "LIVE";
  }

  return "GRACE_PERIOD";
};

/**
 * Formats remaining time into a readable countdown.
 */
const formatCountdown = (milliseconds: number) => {
  const totalSeconds = Math.max(
    0,
    Math.floor(milliseconds / 1000)
  );

  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (days > 0) {
    return `${days}d ${hours}h ${minutes}m`;
  }

  if (hours > 0) {
    return `${hours}h ${minutes}m ${seconds}s`;
  }

  return `${minutes}m ${seconds}s`;
};

export default function StudentSessions() {
  const navigate = useNavigate();

  const [sessions, setSessions] = useState<Session[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);

  const [selectedStatus, setSelectedStatus] = useState("");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Updates countdowns and join-button visibility automatically.
  const [currentTime, setCurrentTime] = useState(Date.now());

  // Refresh the clock every second.
  useEffect(() => {
    const interval = window.setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => window.clearInterval(interval);
  }, []);

  // Fetch student sessions.
  const fetchSessions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/student/bookings", {
        params: {
          page,
          limit: 10,
          ...(selectedStatus ? { status: selectedStatus } : {}),
        },
      });

      setSessions(response.data.data.bookings);
      setPagination(response.data.data.pagination);
    } catch (err) {
      console.error("Failed to fetch sessions:", err);
      setError("Unable to load your sessions. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [page, selectedStatus]);

  useEffect(() => {
    void fetchSessions();
  }, [fetchSessions]);

  const handleFilterChange = (status: string) => {
    setSelectedStatus(status);
    setPage(1);
  };

  // Navigate to the video call.
  const handleJoinSession = (bookingId: string) => {
    navigate(`/call/${bookingId}`);
  };

  return (
    <DashboardLayout role="STUDENT">
      <div className="min-h-screen bg-slate-50 p-5 pb-24 sm:p-8 lg:p-10 lg:pb-10">

        {/* Header */}
        <div className="mb-8">
          <p className="text-sm font-medium text-violet-600">
            Student Portal
          </p>

          <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
            My Sessions
          </h1>

          <p className="mt-2 text-sm text-slate-500 sm:text-base">
            Manage your mentorship bookings and join your live sessions.
          </p>
        </div>

        {/* Filters */}
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
          {filters.map((filter) => (
            <button
              key={filter.value || "all"}
              type="button"
              onClick={() => handleFilterChange(filter.value)}
              className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                selectedStatus === filter.value
                  ? "bg-violet-600 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex min-h-64 items-center justify-center">
            <RefreshCw
              className="animate-spin text-violet-600"
              size={28}
            />
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
            <p className="text-sm text-red-600">{error}</p>

            <button
              type="button"
              onClick={() => void fetchSessions()}
              className="mt-3 text-sm font-semibold text-red-700 underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && sessions.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50">
              <CalendarDays
                className="text-violet-600"
                size={26}
              />
            </div>

            <h2 className="mt-5 text-lg font-semibold text-slate-900">
              No sessions found
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              Your mentorship bookings will appear here once you book a session
              with a mentor.
            </p>
          </div>
        )}

        {/* Session Cards */}
        {!loading && !error && sessions.length > 0 && (
          <div className="space-y-4">
            {sessions.map((session) => {
              const startAt = session.availability.startAt;
              const endAt = session.availability.endAt;

              const startTime = new Date(startAt).getTime();
              const endTime = new Date(endAt).getTime();

              const timeState = getSessionTimeState(
                startAt,
                endAt,
                currentTime
              );

              // Only confirmed bookings can enter a call.
              const canJoin =
                session.status === "CONFIRMED" &&
                timeState !== "UPCOMING" &&
                timeState !== "ENDED";

              const isLive =
                session.status === "CONFIRMED" &&
                timeState === "LIVE";

              const isGracePeriod =
                session.status === "CONFIRMED" &&
                timeState === "GRACE_PERIOD";

              const isJoinableEarly =
                session.status === "CONFIRMED" &&
                timeState === "JOINABLE";

              const joinOpensAt = startTime - JOIN_BEFORE_MS;
              const timeUntilJoin = joinOpensAt - currentTime;

              const timeUntilEnd = endTime - currentTime;

              return (
                <div
                  key={session.id}
                  className={`rounded-2xl border bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6 ${
                    isLive
                      ? "border-emerald-300 ring-1 ring-emerald-100"
                      : "border-slate-200"
                  }`}
                >
                  {/* Card Header */}
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <h2 className="text-lg font-semibold text-slate-900">
                          {session.availability.topic.name}
                        </h2>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[session.status]}`}
                        >
                          {formatStatus(session.status)}
                        </span>

                        {isLive && (
                          <span className="flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                            LIVE NOW
                          </span>
                        )}
                      </div>

                      <div className="mt-4 flex items-center gap-2 text-sm text-slate-600">
                        <UserRound
                          size={16}
                          className="text-slate-400"
                        />

                        <span>
                          Mentor: {session.availability.mentorProfile.user.name}
                        </span>
                      </div>
                    </div>

                    <div className="sm:text-right">
                      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                        Session Fee
                      </p>

                      <p className="mt-1 text-xl font-bold text-slate-900">
                        {session.currency}{" "}
                        {Number(session.amount).toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>

                  {/* Session Details */}
                  <div className="mt-5 grid gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2">
                    <div className="flex items-center gap-3 text-sm text-slate-600">
                      <CalendarDays
                        size={18}
                        className="text-violet-500"
                      />

                      <span>{formatDate(startAt)}</span>
                    </div>

                    <div className="flex items-center gap-3 text-sm text-slate-600">
                      <Clock3
                        size={18}
                        className="text-violet-500"
                      />

                      <span>
                        {formatTime(startAt)} – {formatTime(endAt)}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-sm text-slate-600">
                      <BookOpen
                        size={18}
                        className="text-violet-500"
                      />

                      <span>{session.availability.topic.name}</span>
                    </div>
                  </div>

                  {/* Pending Payment */}
                  {session.status === "PENDING_PAYMENT" &&
                    session.expiresAt && (
                      <div className="mt-4 flex items-start gap-2 rounded-lg bg-amber-50 px-4 py-3 text-xs text-amber-700">
                        <Clock3 size={16} className="shrink-0" />

                        <p>
                          Complete your payment before{" "}
                          {new Date(session.expiresAt).toLocaleString("en-IN")}.
                        </p>
                      </div>
                    )}

                  {/* Upcoming - Show countdown */}
                  {session.status === "CONFIRMED" &&
                    timeState === "UPCOMING" && (
                      <div className="mt-5 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
                        <Timer
                          size={20}
                          className="mt-0.5 shrink-0 text-blue-600"
                        />

                        <div>
                          <p className="text-sm font-semibold text-blue-800">
                            Your session is confirmed
                          </p>

                          <p className="mt-1 text-sm text-blue-700">
                            Join will be available in{" "}
                            <span className="font-bold tabular-nums">
                              {formatCountdown(timeUntilJoin)}
                            </span>
                          </p>

                          <p className="mt-1 text-xs text-blue-600">
                            You can join 10 minutes before the scheduled start.
                          </p>
                        </div>
                      </div>
                    )}

                  {/* Early Join Window */}
                  {isJoinableEarly && (
                    <div className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
                      <CheckCircle2
                        size={20}
                        className="mt-0.5 shrink-0 text-emerald-600"
                      />

                      <div>
                        <p className="text-sm font-semibold text-emerald-800">
                          Your session is ready
                        </p>

                        <p className="mt-1 text-xs text-emerald-700">
                          You can join now. Your scheduled session starts at{" "}
                          {formatTime(startAt)}.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Live Session */}
                  {isLive && (
                    <div className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                      <Video
                        size={20}
                        className="mt-0.5 shrink-0 text-emerald-600"
                      />

                      <div>
                        <p className="text-sm font-semibold text-emerald-800">
                          Your session is live!
                        </p>

                        <p className="mt-1 text-xs text-emerald-700">
                          Join your mentor now. You can rejoin if you get disconnected.
                          {timeUntilEnd > 0 &&
                            ` Scheduled end: ${formatTime(endAt)}.`}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Grace Period */}
                  {isGracePeriod && (
                    <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                      <Clock3
                        size={20}
                        className="mt-0.5 shrink-0 text-amber-600"
                      />

                      <div>
                        <p className="text-sm font-semibold text-amber-800">
                          Session time has ended
                        </p>

                        <p className="mt-1 text-xs text-amber-700">
                          The rejoin window is still open for{" "}
                          {formatCountdown(endTime + JOIN_AFTER_MS - currentTime)}.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Ended */}
                  {session.status === "CONFIRMED" &&
                    timeState === "ENDED" && (
                      <div className="mt-5 flex items-center gap-2 rounded-xl bg-slate-100 p-4 text-sm text-slate-600">
                        <XCircle size={19} />

                        <span>
                          The session joining window has ended.
                        </span>
                      </div>
                    )}

                  {/* Join / Rejoin Button */}
                  {canJoin && (
                    <div className="mt-5 border-t border-slate-100 pt-5">
                      <button
                        type="button"
                        onClick={() => handleJoinSession(session.id)}
                        className={`flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 font-semibold text-white transition sm:w-auto ${
                          isLive
                            ? "bg-emerald-600 hover:bg-emerald-700"
                            : isGracePeriod
                              ? "bg-amber-600 hover:bg-amber-700"
                              : "bg-violet-600 hover:bg-violet-700"
                        }`}
                      >
                        <Video size={19} />

                        {isGracePeriod
                          ? "Rejoin Session"
                          : isLive
                            ? "Join Live Session"
                            : "Join Session"}
                      </button>
                    </div>
                  )}

                  {/* Completed */}
                  {session.status === "COMPLETED" && (
                    <div className="mt-5 flex items-center gap-2 rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-700">
                      <CheckCircle2 size={19} />

                      Session completed
                    </div>
                  )}

                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {!loading && !error && pagination && pagination.totalPages > 1 && (
          <div className="mt-8 flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Page {pagination.page} of {pagination.totalPages}

              <span className="hidden sm:inline">
                {" "}· {pagination.total} sessions
              </span>
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={!pagination.hasPreviousPage}
                onClick={() => setPage((current) => current - 1)}
                className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              <button
                type="button"
                disabled={!pagination.hasNextPage}
                onClick={() => setPage((current) => current + 1)}
                className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
