import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  RotateCcw,
} from "lucide-react";

import MentorFilters, {
  type TopicFilterOption,
} from "../components/MentorFilters";

import MentorCard from "../components/MentorCard";
import DashboardLayout from "../../../layout/DashboardLayout";

import {
  getMentors,
  getTopics,
  type Mentor,
  type Pagination,
  type Topic,
} from "../services/mentor.api";

const MentorDiscovery = () => {
  const navigate = useNavigate();

  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedTopicId, setSelectedTopicId] = useState("");

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<Pagination | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const limit = 9;

  // Flatten DOMAIN -> CATEGORY -> TOPIC into selectable topic options.
  const topicOptions = useMemo<TopicFilterOption[]>(() => {
    return topics.flatMap((domain) =>
      domain.children.flatMap((category) =>
        category.children
          .filter((topic) => topic.level === "TOPIC")
          .map((topic) => ({
            id: topic.id,
            name: topic.name,
            categoryName: category.name,
          }))
      )
    );
  }, [topics]);

  // Fetch topics once.
  useEffect(() => {
    const fetchTopics = async () => {
      try {
        const response = await getTopics();
        setTopics(response.data.topics);
      } catch (err) {
        console.error("Failed to fetch topics:", err);
      }
    };

    fetchTopics();
  }, []);

  // Debounce search input.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 400);

    return () => window.clearTimeout(timer);
  }, [search]);

  // Fetch mentors whenever filters or page change.
  useEffect(() => {
    let isActive = true;

    const fetchMentors = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getMentors({
          search: debouncedSearch || undefined,
          topicId: selectedTopicId || undefined,
          page,
          limit,
        });

        if (!isActive) return;

        setMentors(response.data.mentors);
        setPagination(response.data.pagination);
      } catch (err) {
        console.error("Failed to fetch mentors:", err);

        if (isActive) {
          setMentors([]);
          setPagination(null);
          setError("Unable to load mentors. Please try again.");
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    fetchMentors();

    return () => {
      isActive = false;
    };
  }, [debouncedSearch, selectedTopicId, page]);

  const handleTopicChange = (topicId: string) => {
    setSelectedTopicId(topicId);
    setPage(1);
  };

  const handleClearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setSelectedTopicId("");
    setPage(1);
  };

  const handleViewProfile = (mentorId: string) => {
    navigate(`/student/mentors/${mentorId}`);
  };

  const hasActiveFilters = Boolean(debouncedSearch || selectedTopicId);

  return (
    <DashboardLayout role="STUDENT">
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6 md:py-8">
        {/* Page Header */}
        <header className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-6 sm:flex-row sm:items-end">
          <div>
            <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-violet-200/80 bg-violet-50/70 px-3 py-1 text-xs font-medium text-violet-700">
              <Users size={13} className="text-violet-600" />
              <span>Mentor Network</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Find your mentor
            </h1>

            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Connect with experienced industry mentors who can help you learn,
              build real-world skills, and accelerate your career goals.
            </p>
          </div>

          {pagination && !loading && (
            <div className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200/90 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 shadow-2xs sm:self-auto">
              <Sparkles size={14} className="text-violet-600" />
              <span>
                <strong className="font-semibold text-slate-900">
                  {pagination.total}
                </strong>{" "}
                {pagination.total === 1 ? "mentor" : "mentors"} available
              </span>
            </div>
          )}
        </header>

        {/* Filters */}
        <section aria-label="Filter mentors">
          <MentorFilters
            search={search}
            selectedTopicId={selectedTopicId}
            topics={topicOptions}
            onSearchChange={setSearch}
            onTopicChange={handleTopicChange}
            onClear={handleClearFilters}
          />
        </section>

        {/* Results Section */}
        <section aria-labelledby="available-mentors-heading" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2
                id="available-mentors-heading"
                className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg"
              >
                Available mentors
              </h2>

              {pagination && !loading && (
                <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                  Showing {mentors.length} of {pagination.total}{" "}
                  {pagination.total === 1 ? "mentor" : "mentors"}
                </p>
              )}
            </div>

            {hasActiveFilters && !loading && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-violet-200 hover:bg-violet-50/60 hover:text-violet-700"
              >
                <RotateCcw size={13} />
                <span>Reset filters</span>
              </button>
            )}
          </div>

          {/* Skeleton Loading Grid */}
          {loading && (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="animate-pulse rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="h-12 w-12 rounded-xl bg-slate-200/80" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-3/5 rounded-md bg-slate-200/80" />
                      <div className="h-3 w-2/5 rounded-md bg-slate-100" />
                    </div>
                  </div>
                  <div className="mt-4 space-y-2">
                    <div className="h-3 w-full rounded-md bg-slate-100" />
                    <div className="h-3 w-4/5 rounded-md bg-slate-100" />
                  </div>
                  <div className="mt-5 flex gap-2">
                    <div className="h-6 w-16 rounded-full bg-slate-100" />
                    <div className="h-6 w-20 rounded-full bg-slate-100" />
                  </div>
                  <div className="mt-5 h-10 w-full rounded-xl bg-slate-200/70" />
                </div>
              ))}
            </div>
          )}

          {/* Error State */}
          {!loading && error && (
            <div className="flex items-center gap-3 rounded-2xl border border-red-200/80 bg-red-50/80 p-4 text-sm font-medium text-red-700 shadow-2xs">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
                <AlertCircle size={18} />
              </div>
              <span>{error}</span>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && mentors.length === 0 && (
            <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300/90 bg-white px-6 py-12 text-center shadow-2xs">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-600 ring-1 ring-inset ring-violet-100">
                <Users size={24} />
              </div>

              <h3 className="mt-4 text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
                No mentors found
              </h3>

              <p className="mt-1.5 max-w-sm text-sm text-slate-500">
                We couldn't find any mentors matching your current search.
                Try another name or explore a different topic.
              </p>

              <button
                type="button"
                onClick={handleClearFilters}
                className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white shadow-2xs transition-all hover:bg-violet-700 active:scale-95 sm:text-sm"
              >
                <RotateCcw size={14} />
                <span>Clear all filters</span>
              </button>
            </div>
          )}

          {/* Mentor Cards Grid */}
          {!loading && !error && mentors.length > 0 && (
            <>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {mentors.map((mentor) => (
                  <MentorCard
                    key={mentor.id}
                    mentor={mentor}
                    onViewProfile={handleViewProfile}
                  />
                ))}
              </div>

              {/* Pagination */}
              {pagination && pagination.totalPages > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white px-4 py-3.5 shadow-2xs sm:px-5">
                  <p className="text-xs font-medium text-slate-500 sm:text-sm">
                    Page{" "}
                    <span className="font-semibold text-slate-900">
                      {pagination.page}
                    </span>{" "}
                    of{" "}
                    <span className="font-semibold text-slate-900">
                      {pagination.totalPages}
                    </span>
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={!pagination.hasPreviousPage}
                      onClick={() => setPage((current) => current - 1)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-all hover:border-violet-300 hover:bg-violet-50/50 hover:text-violet-700 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-700 sm:text-sm"
                    >
                      <ChevronLeft size={16} />
                      <span>Previous</span>
                    </button>

                    <button
                      type="button"
                      disabled={!pagination.hasNextPage}
                      onClick={() => setPage((current) => current + 1)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-all hover:border-violet-300 hover:bg-violet-50/50 hover:text-violet-700 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-700 sm:text-sm"
                    >
                      <span>Next</span>
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
};

export default MentorDiscovery;