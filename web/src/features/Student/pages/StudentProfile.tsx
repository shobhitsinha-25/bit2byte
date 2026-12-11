import { useEffect, useState, type FormEvent } from "react";
import {
  UserRound,
  Mail,
  GraduationCap,
  Building2,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Save,
} from "lucide-react";

import DashboardLayout from "../../../layout/DashboardLayout";
import {
  getStudentProfile,
  updateStudentProfile,
  type StudentProfile,
} from "../../../services/profile.api";

const initialProfile: StudentProfile = {
  id: "",
  name: "",
  email: "",
  role: "STUDENT",
  educationLevel: "",
  institution: "",
  bio: "",
  learningGoal: "",
};

export default function StudentProfilePage() {
  const [profile, setProfile] = useState<StudentProfile>(initialProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await getStudentProfile();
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

  const handleChange = (field: keyof StudentProfile, value: string) => {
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
      const response = await updateStudentProfile({
        name: profile.name,
        email: profile.email,
        educationLevel: profile.educationLevel || null,
        institution: profile.institution || null,
        bio: profile.bio || null,
        learningGoal: profile.learningGoal || null,
      });

      setProfile(response.data);
      setSuccess("Your profile has been updated successfully.");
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

  return (
    <DashboardLayout role="STUDENT">
      <div className="mx-auto max-w-4xl space-y-8 px-4 py-6 sm:px-6 md:py-8">
        {/* Page Header */}
        <header className="border-b border-slate-200/80 pb-6">
          <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-violet-200/80 bg-violet-50/70 px-3 py-1 text-xs font-medium text-violet-700">
            <UserRound size={13} className="text-violet-600" />
            <span>Account Settings</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            My Profile
          </h1>

          <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
            Manage your personal details, academic background, and learning
            goals so mentors can tailor sessions for you.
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
            {/* Profile Identity Card */}
            <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600" />

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-xl font-bold text-white shadow-sm">
                  {initials || "S"}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="truncate text-lg font-bold tracking-tight text-slate-900">
                      {profile.name || "Student"}
                    </h2>
                    <span className="inline-flex items-center gap-1 rounded-full border border-violet-200/80 bg-violet-50 px-2.5 py-0.5 text-xs font-semibold text-violet-700">
                      <Sparkles size={11} />
                      Student
                    </span>
                  </div>

                  <p className="mt-1 truncate text-sm text-slate-500">
                    {profile.email}
                  </p>

                  {(profile.educationLevel || profile.institution) && (
                    <p className="mt-1.5 text-xs font-medium text-slate-600">
                      {[profile.educationLevel, profile.institution]
                        .filter(Boolean)
                        .join(" • ")}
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

              {/* Learning Information */}
              <section>
                <h2 className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
                  Learning information
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                  Tell mentors about your education and goals.
                </p>

                <div className="mt-5 space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 sm:text-sm">
                        <GraduationCap size={14} className="text-slate-400" />
                        <span>Education level</span>
                      </label>
                      <input
                        value={profile.educationLevel || ""}
                        onChange={(e) =>
                          handleChange("educationLevel", e.target.value)
                        }
                        placeholder="e.g. Undergraduate"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/10"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 sm:text-sm">
                        <Building2 size={14} className="text-slate-400" />
                        <span>Institution</span>
                      </label>
                      <input
                        value={profile.institution || ""}
                        onChange={(e) =>
                          handleChange("institution", e.target.value)
                        }
                        placeholder="Your college or university"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/10"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 sm:text-sm">
                      About me
                    </label>
                    <textarea
                      rows={4}
                      maxLength={1000}
                      value={profile.bio || ""}
                      onChange={(e) => handleChange("bio", e.target.value)}
                      placeholder="Tell mentors a little about yourself..."
                      className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/10"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 sm:text-sm">
                      Learning goals
                    </label>
                    <textarea
                      rows={4}
                      maxLength={1000}
                      value={profile.learningGoal || ""}
                      onChange={(e) =>
                        handleChange("learningGoal", e.target.value)
                      }
                      placeholder="What do you want to achieve with Bit2Byte?"
                      className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/10"
                    />
                  </div>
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