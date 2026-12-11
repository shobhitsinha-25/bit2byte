import { useEffect, useState, type FormEvent } from "react";
import {
  UserRound,
  Mail,
  Briefcase,
  Award,
  BadgeCheck,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Save,
  ShieldAlert,
} from "lucide-react";

import DashboardLayout from "../../../../layout/DashboardLayout";
import {
  getMentorProfile,
  updateMentorProfile,
  type MentorProfile,
} from "../../../../services/profile.api";

const initialProfile: MentorProfile = {
  id: "",
  name: "",
  email: "",
  role: "MENTOR",
  headline: "",
  bio: "",
  yearsOfExperience: 0,
  isVerified: false,
};

export default function MentorProfilePage() {
  const [profile, setProfile] = useState<MentorProfile>(initialProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await getMentorProfile();
        setProfile(response.data);
      } catch (err: any) {
        setError(
          err.response?.data?.message || "Unable to load your profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (
    field: keyof MentorProfile,
    value: string | number
  ) => {
    setProfile((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await updateMentorProfile({
        name: profile.name,
        email: profile.email,
        headline: profile.headline || null,
        bio: profile.bio || null,
        yearsOfExperience: profile.yearsOfExperience,
      });

      setProfile(response.data);
      setSuccess("Your mentor profile has been updated successfully.");
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Unable to update your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const initials = profile.name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const bioText = profile.bio || "";

  return (
    <DashboardLayout role="MENTOR">
      <div className="mx-auto max-w-4xl space-y-8 px-4 py-6 sm:px-6 md:py-8">
        {/* Page Header */}
        <header className="border-b border-slate-200/80 pb-6">
          <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-violet-200/80 bg-violet-50/70 px-3 py-1 text-xs font-medium text-violet-700">
            <Briefcase size={13} className="text-violet-600" />
            <span>Mentor Account</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            My Profile
          </h1>

          <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
            Manage your professional details and mentor introduction visible to
            students.
          </p>
        </header>

        {loading ? (
          <div className="flex min-h-[320px] flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-8 shadow-2xs">
            <Loader2 size={28} className="animate-spin text-violet-600" />
            <p className="text-sm font-medium text-slate-500">
              Loading your profile...
            </p>
          </div>
        ) : (
          <>
            {/* Mentor Identity Card */}
            <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600" />

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-xl font-bold text-white shadow-sm">
                  {initials || "M"}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate text-lg font-bold tracking-tight text-slate-900">
                      {profile.name || "Mentor"}
                    </h2>

                    <span className="inline-flex items-center gap-1 rounded-full border border-violet-200/80 bg-violet-50 px-2.5 py-0.5 text-xs font-semibold text-violet-700">
                      Mentor
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
                        profile.isVerified
                          ? "bg-emerald-50 text-emerald-700 ring-emerald-200/80"
                          : "bg-amber-50 text-amber-700 ring-amber-200/80"
                      }`}
                    >
                      {profile.isVerified ? (
                        <>
                          <BadgeCheck size={13} className="text-emerald-600" />
                          <span>Verified</span>
                        </>
                      ) : (
                        <>
                          <Clock size={12} className="text-amber-600" />
                          <span>Not verified</span>
                        </>
                      )}
                    </span>
                  </div>

                  <p className="mt-1 truncate text-sm text-slate-500">
                    {profile.email}
                  </p>

                  {profile.headline && (
                    <p className="mt-1.5 truncate text-xs font-medium text-slate-700">
                      {profile.headline}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Profile Form */}
            <form
              onSubmit={handleSubmit}
              className="space-y-8 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs sm:p-8"
            >
              {/* Personal Information */}
              <section>
                <h2 className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
                  Personal information
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                  Update your basic account details.
                </p>

                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 sm:text-sm">
                      <UserRound size={14} className="text-slate-400" />
                      <span>Full name</span>
                    </label>
                    <input
                      required
                      minLength={2}
                      value={profile.name}
                      onChange={(e) => handleChange("name", e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/10"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 sm:text-sm">
                      <Mail size={14} className="text-slate-400" />
                      <span>Email address</span>
                    </label>
                    <input
                      required
                      type="email"
                      value={profile.email}
                      onChange={(e) => handleChange("email", e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/10"
                    />
                  </div>
                </div>
              </section>

              <div className="border-t border-slate-100" />

              {/* Professional Information */}
              <section>
                <h2 className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
                  Professional information
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                  Help students understand your experience and mentoring
                  approach.
                </p>

                <div className="mt-5 space-y-5">
                  <div className="grid gap-5 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 sm:text-sm">
                        <Briefcase size={14} className="text-slate-400" />
                        <span>Professional headline</span>
                      </label>
                      <input
                        maxLength={200}
                        value={profile.headline || ""}
                        onChange={(e) =>
                          handleChange("headline", e.target.value)
                        }
                        placeholder="e.g. Senior Software Engineer | System Design & DSA Mentor"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/10"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 sm:text-sm">
                        <Award size={14} className="text-slate-400" />
                        <span>Years of experience</span>
                      </label>
                      <input
                        required
                        type="number"
                        min={0}
                        max={60}
                        step={1}
                        value={profile.yearsOfExperience}
                        onChange={(e) =>
                          handleChange(
                            "yearsOfExperience",
                            e.target.value === "" ? 0 : Number(e.target.value)
                          )
                        }
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/10"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label className="text-xs font-semibold text-slate-700 sm:text-sm">
                        Professional bio
                      </label>
                      <span className="text-xs tabular-nums text-slate-400">
                        {bioText.length}/2000
                      </span>
                    </div>
                    <textarea
                      rows={6}
                      maxLength={2000}
                      value={bioText}
                      onChange={(e) => handleChange("bio", e.target.value)}
                      placeholder="Describe your technical background, expertise, and how you help students..."
                      className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/10"
                    />
                  </div>
                </div>
              </section>

              <div className="border-t border-slate-100" />

              {/* Verification Status Callout */}
              <section
                className={`flex items-start gap-3.5 rounded-xl border p-4 ${
                  profile.isVerified
                    ? "border-emerald-200/80 bg-emerald-50/50"
                    : "border-amber-200/80 bg-amber-50/50"
                }`}
              >
                <div
                  className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    profile.isVerified
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {profile.isVerified ? (
                    <BadgeCheck size={18} />
                  ) : (
                    <ShieldAlert size={18} />
                  )}
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Verification status
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">
                    {profile.isVerified
                      ? "Your mentor profile has been verified."
                      : "Your mentor profile is awaiting verification."}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Verification status is managed by the platform and cannot
                    be changed here.
                  </p>
                </div>
              </section>

              {/* Status Alerts */}
              {error && (
                <div
                  role="alert"
                  className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
                >
                  <AlertCircle size={17} className="shrink-0 text-red-600" />
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div
                  role="status"
                  className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700"
                >
                  <CheckCircle2
                    size={17}
                    className="shrink-0 text-emerald-600"
                  />
                  <span>{success}</span>
                </div>
              )}

              {/* Submit Footer */}
              <div className="flex justify-end border-t border-slate-100 pt-5">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm shadow-violet-600/20 transition-all hover:opacity-95 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save size={16} />
                      <span>Save changes</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}