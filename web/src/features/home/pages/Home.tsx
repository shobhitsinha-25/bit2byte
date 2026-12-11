import { Link } from "react-router-dom";
import {
  Sparkles,
  ArrowRight,
  Code2,
  Layers,
  Cpu,
  Database,
  Globe,
  Briefcase,
  Video,
  CheckCircle2,
  Star,
  Bot,
  Calendar,
  Users,
} from "lucide-react";
import Navbar from "../../../components/layout/Navbar";

const skillDomains = [
  {
    title: "Full-Stack Web Dev",
    description:
      "Master React, Next.js, TypeScript, and modern UI architecture with real-world project reviews.",
    icon: Globe,
    gradient: "from-blue-500/10 to-cyan-500/10",
    iconColor: "text-blue-600",
    borderHover: "hover:border-blue-300/80",
    tag: "Frontend & Backend",
  },
  {
    title: "System Design & Cloud",
    description:
      "Learn scalable architecture, microservices, caching, and distributed systems from senior engineers.",
    icon: Layers,
    gradient: "from-violet-500/10 to-purple-500/10",
    iconColor: "text-violet-600",
    borderHover: "hover:border-violet-300/80",
    tag: "HLD & LLD",
  },
  {
    title: "DSA & Problem Solving",
    description:
      "Build rock-solid algorithmic intuition, clean code patterns, and interview readiness step by step.",
    icon: Code2,
    gradient: "from-indigo-500/10 to-blue-500/10",
    iconColor: "text-indigo-600",
    borderHover: "hover:border-indigo-300/80",
    tag: "Core CS",
  },
  {
    title: "Backend & Databases",
    description:
      "Design resilient APIs, optimize SQL/NoSQL queries, and master Node.js, Go, Java, or Python.",
    icon: Database,
    gradient: "from-emerald-500/10 to-teal-500/10",
    iconColor: "text-emerald-600",
    borderHover: "hover:border-emerald-300/80",
    tag: "APIs & Scale",
  },
  {
    title: "AI, ML & GenAI",
    description:
      "Build LLM-powered applications, RAG pipelines, and machine learning workflows hands-on.",
    icon: Cpu,
    gradient: "from-amber-500/10 to-orange-500/10",
    iconColor: "text-amber-600",
    borderHover: "hover:border-amber-300/80",
    tag: "Emerging Tech",
  },
  {
    title: "Career & Mock Interviews",
    description:
      "Get 1-on-1 resume audits, realistic mock interviews, and personalized career roadmaps.",
    icon: Briefcase,
    gradient: "from-rose-500/10 to-pink-500/10",
    iconColor: "text-rose-600",
    borderHover: "hover:border-rose-300/80",
    tag: "1:1 Guidance",
  },
];

const steps = [
  {
    step: "01",
    title: "Tell AI or Browse Your Goal",
    description:
      "Use our smart AI Mentor Assistant or filter by tech stack, budget, and experience to find your ideal match.",
    icon: Bot,
  },
  {
    step: "02",
    title: "Book a 1-on-1 Live Session",
    description:
      "Pick a convenient time slot and lock in your personalized session in seconds with transparent pricing.",
    icon: Calendar,
  },
  {
    step: "03",
    title: "Learn, Build & Grow Faster",
    description:
      "Join live interactive sessions for code reviews, architecture deep-dives, or mock interviews.",
    icon: Video,
  },
];

const Home = () => {
  return (
    <main className="relative min-h-screen overflow-x-clip bg-gradient-to-b from-slate-50 via-white to-slate-50/90 text-slate-900">
      {/* Custom Keyframe Animations */}
      <style>{`
        @keyframes fadeUp {
          0% {
            opacity: 0;
            transform: translateY(18px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes floatSlow {
          0%, 100% {
            transform: translateY(0px) scale(1);
          }
          50% {
            transform: translateY(-10px) scale(1.02);
          }
        }
        @keyframes pulseGlow {
          0%, 100% {
            opacity: 0.45;
            transform: scale(1);
          }
          50% {
            opacity: 0.75;
            transform: scale(1.06);
          }
        }
        .animate-fade-up {
          animation: fadeUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .animate-delay-100 {
          animation-delay: 100ms;
        }
        .animate-delay-200 {
          animation-delay: 200ms;
        }
        .animate-delay-300 {
          animation-delay: 300ms;
        }
        .animate-float-slow {
          animation: floatSlow 6s ease-in-out infinite;
        }
        .animate-pulse-glow {
          animation: pulseGlow 8s ease-in-out infinite;
        }
      `}</style>

      {/* Soothing Ambient Background Gradients */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 overflow-hidden"
      >
        <div className="animate-pulse-glow absolute -top-28 left-1/2 h-[460px] w-[760px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-violet-200/50 via-sky-200/45 to-indigo-200/50 blur-3xl" />
        <div className="animate-float-slow absolute right-[-6%] top-44 h-80 w-80 rounded-full bg-gradient-to-bl from-blue-100/70 to-cyan-100/50 blur-3xl" />
        <div className="animate-float-slow absolute left-[-6%] top-72 h-80 w-80 rounded-full bg-gradient-to-tr from-purple-100/70 to-pink-100/40 blur-3xl" />
      </div>

      {/* Top Navigation */}
      <Navbar />

      {/* Hero Section */}
      <section className="relative mx-auto max-w-7xl px-5 pb-20 pt-16 sm:px-6 md:pb-28 md:pt-24 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          {/* Pill Badge */}
          <div className="animate-fade-up mb-6 inline-flex items-center gap-2 rounded-full border border-violet-200/80 bg-white/80 px-4 py-1.5 text-xs font-semibold text-violet-700 shadow-2xs backdrop-blur-md">
            <Sparkles size={14} className="text-violet-600" />
            <span>1-on-1 Tech Mentorship & AI-Guided Learning</span>
          </div>

          {/* Main Headline */}
          <h1 className="animate-fade-up animate-delay-100 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl sm:leading-[1.12]">
            Master Every Tech Skill.
            <span className="mt-1 block bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 bg-clip-text text-transparent">
              Learn. Build. Grow.
            </span>
          </h1>

          {/* Subtitle */}
          <p className="animate-fade-up animate-delay-200 mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            From Full-Stack Development and System Design to AI, Backend, and
            DSA — accelerate your career through personalized 1-on-1 mentorship
            from industry practitioners.
          </p>

          {/* CTA Buttons */}
          <div className="animate-fade-up animate-delay-300 mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
            <Link
              to="/student/mentors"
              className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-violet-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-violet-600/30 sm:w-auto"
            >
              <span>Explore Mentors</span>
              <ArrowRight
                size={16}
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            </Link>

            <Link
              to="/student/dashboard"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200/90 bg-white/90 px-6 py-3.5 text-sm font-semibold text-slate-700 shadow-2xs backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-300 hover:bg-violet-50/40 hover:text-violet-700 sm:w-auto"
            >
              <Bot size={16} className="text-violet-600" />
              <span>Ask Bit2Byte AI</span>
            </Link>
          </div>

          {/* Trust Micro-Badges */}
          <div className="animate-fade-up animate-delay-300 mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-emerald-500" />
              Verified Industry Mentors
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-emerald-500" />
              AI-Powered Mentor Matching
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-emerald-500" />
              Flexible 1-on-1 Live Sessions
            </span>
          </div>
        </div>

        {/* Floating Interactive Preview Strip */}
        <div className="animate-fade-up animate-delay-300 mx-auto mt-14 max-w-4xl">
          <div className="animate-float-slow rounded-2xl border border-slate-200/80 bg-white/85 p-4 shadow-xl shadow-slate-200/50 backdrop-blur-xl sm:p-6">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-sm">
                  <Bot size={22} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900">
                      Bit2Byte AI Mentor Assistant
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Live
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    “Find me a React & System Design mentor under
                    ₹800 for this weekend”
                  </p>
                </div>
              </div>

              <Link
                to="/student/dashboard"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-violet-600"
              >
                <span>Try AI Match</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Multi-Skill Domains Grid */}
      <section className="relative border-t border-slate-200/70 bg-white/70 py-20 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-widest text-violet-600">
              Multi-Domain Mentorship
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Skills built for modern engineers
            </h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              Whether you are shipping your first full-stack product or
              preparing for senior architecture rounds, find a mentor who has
              done it.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {skillDomains.map((skill) => {
              const Icon = skill.icon;

              return (
                <div
                  key={skill.title}
                  className={`group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-200/60 ${skill.borderHover}`}
                >
                  {/* Soft Card Tint */}
                  <div
                    className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${skill.gradient} opacity-0 transition-opacity duration-300 group-hover:opacity-100`}
                  />

                  <div className="relative">
                    <div className="flex items-center justify-between">
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-xl bg-slate-50 ring-1 ring-inset ring-slate-200/80 transition-transform duration-300 group-hover:scale-105 ${skill.iconColor}`}
                      >
                        <Icon size={21} />
                      </div>
                      <span className="rounded-full border border-slate-200/80 bg-slate-50/80 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                        {skill.tag}
                      </span>
                    </div>

                    <h3 className="mt-5 text-base font-bold text-slate-900 sm:text-lg">
                      {skill.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {skill.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
            Simple & Seamless
          </span>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            How Bit2Byte works
          </h2>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200/80 bg-gradient-to-b from-white to-slate-50/60 p-6 shadow-2xs transition-all duration-200 hover:border-indigo-200 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Icon size={20} />
                  </div>
                  <span className="text-xs font-bold tracking-wider text-slate-300">
                    STEP {item.step}
                  </span>
                </div>

                <h3 className="mt-5 text-base font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="mx-auto max-w-7xl px-5 pb-24 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 px-6 py-12 text-center text-white shadow-xl shadow-indigo-900/15 sm:px-12 sm:py-16">
          <div className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 -right-16 h-64 w-64 rounded-full bg-sky-300/20 blur-3xl" />

          <div className="relative mx-auto max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
              <Users size={14} />
              <span>Join learners & mentors on Bit2Byte</span>
            </div>

            <h2 className="text-2xl font-bold tracking-tight sm:text-4xl">
              Ready to accelerate your engineering journey?
            </h2>

            <p className="mt-3 text-sm text-indigo-100 sm:text-base">
              Book a 1-on-1 session with an experienced mentor or apply to
              share your expertise with aspiring developers.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
              <Link
                to="/student/mentors"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold !text-black shadow-sm transition-all hover:-translate-y-0.5 hover:bg-indigo-50 sm:w-auto"
              >
                <Star size={16} className="!text-black" />
                <span>Find Your Mentor</span>
              </Link>

              <Link
                to="/register"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/20 sm:w-auto"
              >
                <span>Get Started Free</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Home;