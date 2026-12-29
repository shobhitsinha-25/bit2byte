import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  CalendarCheck,
  Code2,
  GraduationCap,
  Clock3,
  ArrowRight,
  UserRound,
} from "lucide-react";

import DashboardLayout from "../../../../layout/DashboardLayout";
import BookingChat from "../../../ai-agent/components/BookingChat";
import {
  getLatestCompletedMentor,
  type LatestCompletedMentorResponse,
} from "../../services/booking.api";

const highlights = [
  {
    icon: Users,
    title: "Curated DSA Mentors",
    description:
      "Match with vetted engineers based on language, topic, and budget.",
  },
  {
    icon: CalendarCheck,
    title: "Instant Session Booking",
    description:
      "Check live slot availability and reserve 1:1 sessions in seconds.",
  },
  {
    icon: Code2,
    title: "Focused Problem Solving",
    description:
      "Get structured guidance on C++, Data Structures, and interviews.",
  },
];

type LatestMentor = NonNullable<
  LatestCompletedMentorResponse["data"]["mentor"]
>;

export default function StudentDashboard() {
  const navigate = useNavigate();

  const [latestMentor, setLatestMentor] = useState<LatestMentor | null>(null);
  const [mentorLoading, setMentorLoading] = useState(true);

  useEffect(() => {
    const fetchLatestMentor = async () => {
      try {
        const response = await getLatestCompletedMentor();
        setLatestMentor(response.data.mentor);
      } catch (error) {
        console.error("Failed to fetch latest completed mentor:", error);
      } finally {
        setMentorLoading(false);
      }
    };

    fetchLatestMentor();
  }, []);

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <DashboardLayout role="STUDENT">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:py-10">
        {/* Page Header */}
        

        <div className="space-y-10">
          {/* AI Mentor Assistant */}
          <section aria-labelledby="ai-assistant-heading" className="space-y-3">
            <div>
              <h2
                id="ai-assistant-heading"
                className="text-base font-semibold tracking-tight text-zinc-900"
              >
                AI Mentor Assistant
              </h2>
              <p className="mt-0.5 text-sm text-zinc-500">
                Click the bar below to launch your AI agent and book a
                personalized mentorship session.
              </p>
            </div>

            <BookingChat />
          </section>

          {/* Loading State (Minimal Skeleton) */}
          {mentorLoading && (
            <section className="rounded-xl border border-zinc-200 bg-white p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 shrink-0 animate-pulse rounded-full bg-zinc-100" />
                  <div className="space-y-2">
                    <div className="h-4 w-40 animate-pulse rounded bg-zinc-100" />
                    <div className="h-3 w-56 animate-pulse rounded bg-zinc-100" />
                  </div>
                </div>
                <div className="h-9 w-28 animate-pulse rounded-lg bg-zinc-100" />
              </div>
            </section>
          )}

          {/* Previous Mentor Recommendation */}
          {!mentorLoading && latestMentor && (
            <section
              aria-labelledby="previous-mentor-heading"
              className="overflow-hidden rounded-xl border border-zinc-200 bg-white"
            >
              <div className="flex items-center justify-between border-b border-zinc-100 bg-zinc-50/70 px-5 py-3">
                <h2
                  id="previous-mentor-heading"
                  className="text-xs font-semibold uppercase tracking-wider text-zinc-600"
                >
                  Continue with your previous mentor
                </h2>
                <span className="hidden text-xs text-zinc-500 sm:inline">
                  Last session: {formatDate(latestMentor.sessionDate)}
                </span>
              </div>

              <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div className="flex items-start gap-4 sm:items-center">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-zinc-600">
                    <UserRound size={20} strokeWidth={1.75} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-zinc-900">
                      {latestMentor.mentor.name}
                    </h3>
                    <p className="text-sm text-zinc-600">
                      {latestMentor.mentor.headline || "Mentor"}
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-500">
                      <span className="inline-flex items-center gap-1.5">
                        <GraduationCap size={13} className="text-zinc-400" />
                        {latestMentor.mentor.yearsOfExperience} yrs exp
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Code2 size={13} className="text-zinc-400" />
                        {latestMentor.topic.name}
                      </span>
                      <span className="inline-flex items-center gap-1.5 sm:hidden">
                        <Clock3 size={13} className="text-zinc-400" />
                        {formatDate(latestMentor.sessionDate)}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      `/student/mentors/${latestMentor.mentor.mentorProfileId}`
                    )
                  }
                  className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 active:bg-zinc-950"
                >
                  <span>View Mentor</span>
                  <ArrowRight
                    size={15}
                    className="transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </button>
              </div>
            </section>
          )}

          {/* Platform Highlights */}
          <section
            aria-label="Mentorship Highlights"
            className="border-t border-zinc-200 pt-8"
          >
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
              {highlights.map((item) => {
                const Icon = item.icon;

                return (
                  <div key={item.title} className="flex flex-col">
                    <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700">
                      <Icon size={16} strokeWidth={1.75} />
                    </div>

                    <h3 className="text-sm font-semibold text-zinc-900">
                      {item.title}
                    </h3>

                    <p className="mt-1 text-sm leading-relaxed text-zinc-500">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}