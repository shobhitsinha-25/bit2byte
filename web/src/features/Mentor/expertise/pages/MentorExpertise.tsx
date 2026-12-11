import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  BookOpenCheck,
  Sparkles,
  Loader2,
  Save,
  Layers,
} from "lucide-react";

import DashboardLayout from "../../../../layout/DashboardLayout";
import TopicCategory from "../components/TopicCategory";

import {
  getTopics,
  getMentorExpertise,
  updateMentorExpertise,
} from "../services/mentor.api";

import type { Topic } from "../types/mentor.types";

const MentorExpertise = () => {
  const [categories, setCategories] = useState<Topic[]>([]);

  const [selectedTopicIds, setSelectedTopicIds] = useState<Set<string>>(
    new Set()
  );

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // =====================================
  // FETCH TOPICS AND EXISTING EXPERTISE
  // =====================================

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");
      setSuccess("");

      const [topicsResponse, expertiseResponse] = await Promise.all([
        getTopics(),
        getMentorExpertise(),
      ]);

      // Safely extract topics
      const topics = topicsResponse?.data?.topics ?? [];

      // Find Computer Science domain
      const domain = topics.find(
        (topic) => topic.slug === "computer-science"
      );

      if (!domain) {
        throw new Error("Computer Science topic catalogue not found");
      }

      // Safely extract categories
      const domainCategories = domain.children ?? [];

      setCategories(domainCategories);

      // Safely extract existing expertise
      const expertise = expertiseResponse?.data?.expertise ?? [];

      setSelectedTopicIds(
        new Set(expertise.map((topic) => topic.id))
      );
    } catch (err) {
      console.error("Unable to load mentor expertise:", err);

      setCategories([]);
      setSelectedTopicIds(new Set());

      setError(
        "Unable to load topics. Please refresh the page and try again."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // =====================================
  // TOGGLE TOPIC SELECTION
  // =====================================

  const toggleTopic = (topicId: string) => {
    setSelectedTopicIds((previous) => {
      const updated = new Set(previous);

      if (updated.has(topicId)) {
        updated.delete(topicId);
      } else {
        updated.add(topicId);
      }

      return updated;
    });

    setSuccess("");
    setError("");
  };

  // =====================================
  // SAVE EXPERTISE
  // =====================================

  const handleSave = async () => {
    if (isSaving) return;

    try {
      setIsSaving(true);
      setError("");
      setSuccess("");

      const response = await updateMentorExpertise({
        topicIds: Array.from(selectedTopicIds),
      });

      // Safely extract saved expertise
      const savedExpertise = response?.data?.expertise ?? [];

      setSelectedTopicIds(
        new Set(savedExpertise.map((topic) => topic.id))
      );

      setSuccess("Your expertise has been updated successfully.");
    } catch (err) {
      console.error("Unable to update expertise:", err);

      setError(
        "Unable to save your expertise. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <DashboardLayout role="MENTOR">
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6 md:py-8">
        {/* Page Header */}
        <header className="border-b border-slate-200/80 pb-6">
          <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-violet-200/80 bg-violet-50/70 px-3 py-1 text-xs font-medium text-violet-700">
            <BookOpenCheck size={13} className="text-violet-600" />
            <span>Mentor Profile</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            My Expertise
          </h1>

          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Select the Computer Science topics you are confident teaching.
            Students will discover and book you based on these specific topics.
          </p>
        </header>

        {/* Loading State */}
        {isLoading ? (
          <div className="flex min-h-[320px] flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-8 shadow-2xs">
            <Loader2 size={28} className="animate-spin text-violet-600" />
            <p className="text-sm font-medium text-slate-500">
              Loading your expertise...
            </p>
          </div>
        ) : (
          <>
            {/* Selection Summary Banner */}
            <div className="relative overflow-hidden rounded-2xl border border-violet-200/80 bg-gradient-to-r from-violet-50/90 via-indigo-50/60 to-white p-5 shadow-2xs sm:p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-sm">
                    <Sparkles size={21} />
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-violet-700">
                      Selected Topics
                    </p>
                    <div className="mt-0.5 flex items-baseline gap-2">
                      <p className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums sm:text-3xl">
                        {selectedTopicIds.size}
                      </p>
                      <span className="text-xs font-medium text-slate-500">
                        {selectedTopicIds.size === 1 ? "topic" : "topics"}{" "}
                        active
                      </span>
                    </div>
                  </div>
                </div>

                <p className="max-w-md text-xs leading-relaxed text-slate-600 sm:text-sm">
                  Choose only the topics you can confidently explain and guide
                  students through in 1-on-1 live sessions.
                </p>
              </div>
            </div>

            {/* Error Alert */}
            {error && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-2xl border border-red-200/80 bg-red-50/90 p-4 text-sm text-red-700 shadow-2xs"
              >
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
                  <AlertCircle size={17} />
                </div>

                <div className="flex-1">
                  <p className="font-medium">{error}</p>

                  <button
                    type="button"
                    onClick={loadData}
                    className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50"
                  >
                    <RefreshCw size={13} />
                    <span>Try again</span>
                  </button>
                </div>
              </div>
            )}

            {/* Success Alert */}
            {success && (
              <div
                role="status"
                className="flex items-center gap-3 rounded-2xl border border-emerald-200/80 bg-emerald-50/90 p-4 text-sm font-medium text-emerald-700 shadow-2xs"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                  <CheckCircle2 size={17} />
                </div>
                <span>{success}</span>
              </div>
            )}

            {/* Topic Categories List */}
            <div className="space-y-5">
              {categories.length > 0 ? (
                categories.map((category) => (
                  <TopicCategory
                    key={category.id}
                    category={category}
                    selectedTopicIds={selectedTopicIds}
                    onToggle={toggleTopic}
                  />
                ))
              ) : (
                <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300/90 bg-white px-6 py-12 text-center shadow-2xs">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-600 ring-1 ring-inset ring-violet-100">
                    <Layers size={24} />
                  </div>

                  <h3 className="mt-4 text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
                    No topics available
                  </h3>

                  <p className="mt-1.5 max-w-sm text-sm text-slate-500">
                    We couldn't find any Computer Science topics. Please
                    try refreshing the page.
                  </p>

                  <button
                    type="button"
                    onClick={loadData}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-xs font-semibold text-white shadow-2xs transition-all hover:bg-violet-700 active:scale-95 sm:text-sm"
                  >
                    <RefreshCw size={15} />
                    <span>Refresh Topics</span>
                  </button>
                </div>
              )}
            </div>

            {/* Sticky Action Dock */}
            <div className="sticky bottom-16 z-10 flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white/95 px-5 py-4 shadow-lg shadow-slate-200/50 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between lg:bottom-4">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-violet-100 px-1.5 text-xs font-bold text-violet-700 tabular-nums">
                  {selectedTopicIds.size}
                </span>
                <span className="font-medium">
                  {selectedTopicIds.size === 1 ? "topic" : "topics"} selected
                </span>
              </div>

              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving || categories.length === 0}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm shadow-violet-600/20 transition-all hover:opacity-95 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    <span>Save Expertise</span>
                  </>
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default MentorExpertise;