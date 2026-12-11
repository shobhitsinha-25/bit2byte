import type { ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogOut, Sparkles } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

import MentorSidebar from "../features/Mentor/dashboard/components/MentorSidebar";
import StudentSidebar from "../features/Student/dashboard/components/StudentSidebar";
import logo from "../assets/bit2byte.png";

type DashboardRole = "STUDENT" | "MENTOR";

interface DashboardLayoutProps {
  role: DashboardRole;
  children: ReactNode;
}

export default function DashboardLayout({
  role,
  children,
}: DashboardLayoutProps) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const isStudent = role === "STUDENT";

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate("/login", { replace: true });
    }
  };

  const displayName = user?.name || (isStudent ? "Student" : "Mentor");
  const avatarInitial = user?.name?.trim()?.charAt(0)?.toUpperCase() || "U";

  return (
    <div className="min-h-screen bg-slate-50/90 text-slate-900">
      {/* Role-based Sidebar */}
      {isStudent ? (
        <StudentSidebar onLogout={handleLogout} />
      ) : (
        <MentorSidebar onLogout={handleLogout} />
      )}

      {/* Main Content Shell */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-md sm:h-20 sm:px-8">
          {/* Left: Mobile Brand Logo + Desktop Context */}
          <div className="flex items-center gap-3">
            <Link
              to={isStudent ? "/student/dashboard" : "/mentor/dashboard"}
              className="flex items-center gap-2.5 lg:hidden"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-950 p-1.5 shadow-2xs">
                <img
                  src={logo}
                  alt="Bit2Byte"
                  className="h-full w-full object-contain"
                />
              </div>
              <span className="text-lg font-bold tracking-tight text-slate-900">
                Bit2<span className="text-violet-600">Byte</span>
              </span>
            </Link>

            <div className="hidden lg:block">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full border border-violet-200/80 bg-violet-50/80 px-2.5 py-0.5 text-[11px] font-semibold text-violet-700">
                  <Sparkles size={11} className="text-violet-600" />
                  {isStudent ? "Student Portal" : "Mentor Portal"}
                </span>
              </div>
              <p className="mt-1 text-sm font-semibold tracking-tight text-slate-900">
                {displayName}
              </p>
            </div>
          </div>

          {/* Right: User Profile Pill & Mobile Logout */}
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold leading-none text-slate-900">
                {displayName}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {user?.email || (isStudent ? "Learner Account" : "Verified Mentor")}
              </p>
            </div>

            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-sm font-bold text-white shadow-sm">
              {avatarInitial}
              <span
                title="Online"
                className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500"
              />
            </div>

            <button
              type="button"
              onClick={handleLogout}
              title="Logout"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 lg:hidden"
            >
              <LogOut size={16} />
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 pb-24 lg:pb-8">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}