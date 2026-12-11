import { Sparkles, Users, CalendarCheck, Code2 } from "lucide-react";
import DashboardLayout from "../../../../layout/DashboardLayout";
import BookingChat from "../../../ai-agent/components/BookingChat";

const highlights = [
  {
    icon: Users,
    title: "Curated DSA Mentors",
    description: "Match with vetted engineers based on language, topic, and budget.",
  },
  {
    icon: CalendarCheck,
    title: "Instant Session Booking",
    description: "Check live slot availability and reserve 1:1 sessions in seconds.",
  },
  {
    icon: Code2,
    title: "Focused Problem Solving",
    description: "Get structured guidance on C++, Data Structures, and interviews.",
  },
];

export default function StudentDashboard() {
  return (
    <DashboardLayout role="STUDENT">
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6 md:py-8">
        {/* Top Page Header */}
        <header className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-6 sm:flex-row sm:items-end">
          <div>
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50/70 px-3 py-1 text-xs font-medium text-blue-700">
              <Sparkles size={13} className="text-blue-600" />
              <span>Student Workspace</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Student Dashboard
            </h1>

            <p className="mt-1.5 max-w-2xl text-sm text-slate-600 sm:text-base">
              Learn, connect with top mentors, and improve your skills.
            </p>
          </div>
        </header>

        {/* AI Mentor Assistant Section */}
        <section aria-labelledby="ai-assistant-heading" className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2
                id="ai-assistant-heading"
                className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg"
              >
                AI Mentor Assistant
              </h2>
              <p className="text-xs text-slate-500 sm:text-sm">
                Click the bar below to launch your AI agent and book a
                personalized mentorship session.
              </p>
            </div>
          </div>

          <BookingChat />
        </section>

        {/* Platform Highlights / Quick Overview */}
        <section aria-label="Mentorship Highlights" className="pt-2">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition-colors hover:border-slate-300/80"
                >
                  <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                    <Icon size={18} />
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}