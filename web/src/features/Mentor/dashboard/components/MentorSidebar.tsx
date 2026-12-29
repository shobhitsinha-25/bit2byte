import {
  LayoutDashboard,
  Brain,
  CalendarDays,
  Clock,
  UserRound,
  LogOut,
  ChevronRight,
} from "lucide-react";

import { Link, useLocation } from "react-router-dom";
import logo from "../../../../assets/bit2byte.png";

interface MentorSidebarProps {
  onLogout: () => void;
}

const navigation = [
  {
    label: "Dashboard",
    path: "/mentor/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "My Expertise",
    path: "/mentor/expertise",
    icon: Brain,
  },
  {
    label: "My Sessions",
    path: "/mentor/sessions",
    icon: CalendarDays,
  },
  {
    label: "Availability",
    path: "/mentor/availability",
    icon: Clock,
  },
  {
    label: "My Profile",
    path: "/mentor/profile",
    icon: UserRound,
  },
];

export default function MentorSidebar({
  onLogout,
}: MentorSidebarProps) {
  const location = useLocation();

  const isRouteActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(`${path}/`);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-800/80 bg-slate-950 text-slate-300 lg:flex">
        {/* Top Ambient Glow */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-violet-600/10 via-indigo-600/5 to-transparent" />

        {/* Branding */}
        <div className="relative flex h-20 items-center gap-3.5 border-b border-slate-800/80 px-6">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/90 p-1.5 shadow-inner">
            <img
              src={logo}
              alt="Bit2Byte"
              className="h-full w-full object-contain"
            />
          </div>

          <div className="flex flex-col">
            <span className="text-xl font-bold tracking-tight text-white">
              Bit2
              <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
                Byte
              </span>
            </span>
            <span className="text-[10px] font-medium uppercase tracking-widest text-slate-500">
              Connect. Learn. Grow.
            </span>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Mentor Menu
          </p>

          <nav className="space-y-1.5">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = isRouteActive(item.path);

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`group relative flex items-center justify-between rounded-xl px-3.5 py-3 text-sm font-medium transition-all duration-200 ${
                    active
                      ? "bg-violet-500/15 text-white shadow-sm ring-1 ring-inset ring-violet-500/30"
                      : "text-slate-400 hover:bg-slate-900/90 hover:text-slate-100"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                        active
                          ? "bg-violet-500/20 text-violet-400"
                          : "bg-slate-900 text-slate-400 group-hover:bg-slate-800 group-hover:text-slate-200"
                      }`}
                    >
                      <Icon size={17} />
                    </div>
                    <span>{item.label}</span>
                  </div>

                  {active ? (
                    <span className="h-1.5 w-1.5 rounded-full bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.8)]" />
                  ) : (
                    <ChevronRight
                      size={14}
                      className="text-slate-600 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100"
                    />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Logout Footer */}
        <div className="border-t border-slate-800/80 p-4">
          <button
            type="button"
            onClick={onLogout}
            className="group flex w-full items-center gap-3 rounded-xl border border-transparent px-3.5 py-3 text-sm font-medium text-slate-400 transition-all duration-200 hover:border-red-500/20 hover:bg-red-500/10 hover:text-red-400"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-slate-400 transition-colors group-hover:bg-red-500/15 group-hover:text-red-400">
              <LogOut size={17} />
            </div>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t border-slate-800/90 bg-slate-950/90 px-1.5 py-2 backdrop-blur-xl lg:hidden">
        {navigation.map((item) => {
          const Icon = item.icon;
          const active = isRouteActive(item.path);

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-[10px] font-medium transition-all ${
                active
                  ? "bg-violet-500/15 text-violet-300 ring-1 ring-inset ring-violet-500/30"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Icon
                size={17}
                className={active ? "text-violet-400" : "text-slate-400"}
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={onLogout}
          className="flex flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-[10px] font-medium text-slate-400 transition-colors hover:text-red-400"
        >
          <LogOut size={17} />
          <span>Logout</span>
        </button>
      </nav>
    </>
  );
}