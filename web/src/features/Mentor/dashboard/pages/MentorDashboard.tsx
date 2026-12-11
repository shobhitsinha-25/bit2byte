import {
  Users,
  CalendarDays,
  IndianRupee,
  ArrowUpRight,
  Video,
  CheckCircle2,
  Briefcase,
  Clock,
  SlidersHorizontal,
} from "lucide-react";
import DashboardLayout from "../../../../layout/DashboardLayout";

const stats = [
  {
    title: "Total Students",
    value: "24",
    description: "8 new this month",
    icon: Users,
  },
  {
    title: "Sessions Completed",
    value: "48",
    description: "This month",
    icon: CheckCircle2,
  },
  {
    title: "Upcoming Sessions",
    value: "06",
    description: "Next 7 days",
    icon: CalendarDays,
  },
  {
    title: "Monthly Earnings",
    value: "₹12,500",
    description: "Dummy earnings",
    icon: IndianRupee,
  },
];

const sessions = [
  {
    student: "Amit Kumar",
    topic: "DSA Interview Preparation",
    date: "Today",
    time: "4:00 PM",
    status: "Upcoming",
  },
  {
    student: "Neha Verma",
    topic: "Backend Development Guidance",
    date: "Tomorrow",
    time: "11:00 AM",
    status: "Upcoming",
  },
  {
    student: "Rohit Singh",
    topic: "Career Guidance",
    date: "Tomorrow",
    time: "3:00 PM",
    status: "Upcoming",
  },
];

const students = [
  { name: "Amit Kumar", course: "Data Structures & Algorithms" },
  { name: "Neha Verma", course: "Backend Development" },
  { name: "Rohit Singh", course: "System Design" },
];

const getInitials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

export default function MentorDashboard() {
  return (
    <DashboardLayout role="MENTOR">
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6 md:py-8">
        {/* Dashboard Header */}
        <header className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-6 sm:flex-row sm:items-end">
          <div>
            <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-violet-200/80 bg-violet-50/70 px-3 py-1 text-xs font-medium text-violet-700">
              <Briefcase size={13} className="text-violet-600" />
              <span>Mentor Workspace</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Welcome back, Mentor! 👋
            </h1>

            <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
              Here&apos;s what&apos;s happening with your mentorship activities.
            </p>
          </div>

          <button
            type="button"
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-2xs transition-all hover:border-violet-300 hover:bg-violet-50/50 hover:text-violet-700 sm:self-auto sm:text-sm"
          >
            <SlidersHorizontal size={15} className="text-violet-600" />
            <span>Availability</span>
          </button>
        </header>

        {/* KPI Stats Grid */}
        <section
          aria-label="Mentorship statistics"
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition-all duration-200 hover:border-violet-300/80 hover:shadow-md hover:shadow-slate-200/50"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    {stat.title}
                  </p>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600 ring-1 ring-inset ring-violet-100 transition-colors group-hover:bg-violet-600 group-hover:text-white">
                    <Icon size={19} />
                  </div>
                </div>

                <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 tabular-nums sm:text-3xl">
                  {stat.value}
                </h2>
                <p className="mt-1 text-xs font-medium text-slate-500">
                  {stat.description}
                </p>
              </div>
            );
          })}
        </section>

        {/* Upcoming Sessions */}
        <section aria-labelledby="upcoming-sessions-heading" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2
                id="upcoming-sessions-heading"
                className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg"
              >
                Upcoming Sessions
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                Your scheduled 1-on-1 mentorship meetings.
              </p>
            </div>

            <button
              type="button"
              className="group inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-violet-600 transition-colors hover:bg-violet-50 hover:text-violet-700 sm:text-sm"
            >
              <span>View all</span>
              <ArrowUpRight
                size={15}
                className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </button>
          </div>

          <div className="space-y-3">
            {sessions.map((session) => (
              <div
                key={session.student}
                className="group flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs transition-all duration-200 hover:border-violet-300/80 hover:shadow-sm sm:flex-row sm:items-center sm:px-5"
              >
                <div className="flex items-start gap-3.5 sm:items-center">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-100 to-indigo-100 text-xs font-bold text-violet-700">
                    {getInitials(session.student)}
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 sm:text-base">
                      {session.topic}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                      Student:{" "}
                      <span className="font-medium text-slate-700">
                        {session.student}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 sm:justify-end sm:gap-4 sm:border-none sm:pt-0">
                  <div className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-1.5 text-xs text-slate-600">
                    <Clock size={13} className="text-slate-400" />
                    <span className="font-semibold text-slate-800">
                      {session.date}
                    </span>
                    <span className="text-slate-300">•</span>
                    <span>{session.time}</span>
                  </div>

                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200/80">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    {session.status}
                  </span>

                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-2xs transition-all hover:bg-violet-700 active:scale-95 sm:text-sm"
                  >
                    <Video size={15} />
                    <span>View</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Students */}
        <section aria-labelledby="recent-students-heading" className="space-y-4">
          <div>
            <h2
              id="recent-students-heading"
              className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg"
            >
              Recent Students
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
              Students currently connected with you.
            </p>
          </div>

          <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs">
            {students.map((student) => (
              <div
                key={student.name}
                className="flex items-center justify-between gap-4 px-4 py-4 transition-colors hover:bg-slate-50/80 sm:px-5"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-xs font-semibold text-slate-700">
                    {getInitials(student.name)}
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-slate-900">
                      {student.name}
                    </h3>
                    <p className="truncate text-xs text-slate-500 sm:text-sm">
                      {student.course}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  className="shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700"
                >
                  View profile
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Availability Callout Banner */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-600 via-violet-600 to-indigo-600 p-6 text-white shadow-md shadow-violet-900/10 sm:p-7">
          <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-white/10 blur-2xl" />

          <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold tracking-tight">
                Manage your availability
              </h2>
              <p className="mt-1 text-sm text-violet-100">
                Set your available hours so students can book sessions seamlessly.
              </p>
            </div>

            <button
              type="button"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-violet-700 shadow-sm transition-all hover:bg-violet-50 active:scale-95"
            >
              <CalendarDays size={16} />
              <span>Manage Availability</span>
            </button>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}