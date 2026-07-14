"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { jobs as ALL_JOBS, CATEGORIES, LOCATIONS, BUDGET_RANGES } from "@/data/jobs";
import type { Job } from "@/data/jobs";
import JobModal from "@/components/JobModal";

// ─── TYPES ────────────────────────────────────────────────────────────────────
type SortKey = "newest" | "budget-high" | "budget-low" | "proposals";

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "newest",      label: "📅 Newest First"       },
  { value: "budget-high", label: "💰 Budget: High → Low" },
  { value: "budget-low",  label: "💸 Budget: Low → High" },
  { value: "proposals",   label: "🔥 Most Proposals"    },
];

// ─── ICONS ────────────────────────────────────────────────────────────────────
function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}
function MapPinIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
    </svg>
  );
}
function BriefcaseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  );
}
function UsersIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}
function MenuIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}
function XIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}
function AlertTriangleIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}
function RefreshIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" />
      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
    </svg>
  );
}

// ─── HELPERS ─────────────────────────────────────────────────────────────────
function formatBudget(min: number, max: number) {
  const fmt = (n: number) =>
    n >= 1000 ? `KES ${(n / 1000).toFixed(0)}K` : `KES ${n}`;
  return `${fmt(min)} – ${fmt(max)}`;
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  return `${days} days ago`;
}

function typeClass(type: string) {
  if (type === "Hybrid") return "badge-type hybrid";
  if (type === "On-site") return "badge-type onsite";
  return "badge-type";
}

// ─── Simulated fetch with intentional failure ─────────────────────────────────
// FAIL_FETCH = true  → simulates a broken API endpoint (shows error state)
// FAIL_FETCH = false → simulates a successful API fetch (shows jobs)
// This flag exists so we can demo the error/retry UX without needing a real
// broken server — toggling it is faster than mocking a network failure in devtools
const FAIL_FETCH = false;

async function fetchJobs(): Promise<Job[]> {
  // Simulate network latency
  await new Promise((res) => setTimeout(res, 1500));

  if (FAIL_FETCH) {
    // Intentionally hits a broken URL to demonstrate error handling
    const res = await fetch("https://api.homelandjobs.co.ke/v1/jobs/broken-endpoint-404");
    if (!res.ok) throw new Error(`Server returned ${res.status} — could not load jobs.`);
  }

  // On success, resolve with our local mock data
  return ALL_JOBS;
}

// ─── SKELETON ────────────────────────────────────────────────────────────────
// Skeleton cards mirror the real card's DOM structure so the layout shift
// is imperceptible when real data replaces them — same grid, same proportions.
function SkeletonCard() {
  return (
    <div className="skeleton-card">
      <div className="skeleton-header">
        <div className="skeleton-line skeleton-avatar" />
        <div className="skeleton-tags">
          <div className="skeleton-line skeleton-tag" />
          <div className="skeleton-line skeleton-tag" />
        </div>
      </div>
      <div className="skeleton-body">
        <div className="skeleton-line skeleton-title" />
        <div className="skeleton-line skeleton-sub" />
      </div>
      <div className="skeleton-body">
        <div className="skeleton-line skeleton-text" />
        <div className="skeleton-line skeleton-text-sm" />
      </div>
      <div className="skeleton-tags">
        <div className="skeleton-line skeleton-tag" />
        <div className="skeleton-line skeleton-tag" />
        <div className="skeleton-line skeleton-tag" />
      </div>
      <div className="skeleton-footer">
        <div className="skeleton-footer-meta">
          <div className="skeleton-line skeleton-text-sm" />
          <div className="skeleton-line skeleton-text-sm" />
        </div>
        <div className="skeleton-line skeleton-btn" />
      </div>
    </div>
  );
}

// ─── ERROR STATE ─────────────────────────────────────────────────────────────
function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="error-state" id="error-state" role="alert" aria-live="assertive">
      <div className="error-icon">
        <AlertTriangleIcon />
      </div>
      <h2 className="error-title">Something went wrong</h2>
      <p className="error-desc">
        We couldn&apos;t load the job listings right now. This might be a
        temporary network issue — please check your connection and try again.
      </p>
      <div className="error-detail">
        <code>{message}</code>
      </div>
      <button
        className="retry-btn"
        id="retry-fetch-btn"
        onClick={onRetry}
      >
        <RefreshIcon />
        Try Again
      </button>
      <p className="error-footnote">
        If the problem persists, please contact{" "}
        <a href="mailto:support@homelandjobs.co.ke">support@homelandjobs.co.ke</a>
      </p>
    </div>
  );
}

// ─── JOB CARD ────────────────────────────────────────────────────────────────
function JobCard({ job, onOpen }: { job: Job; onOpen: (j: Job) => void }) {
  return (
    <article
      className={`job-card${job.urgent ? " urgent" : ""}`}
      onClick={() => onOpen(job)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(job);
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`View details for ${job.title} at ${job.employer}`}
      id={`job-card-${job.id}`}
    >
      <div className="card-header">
        <div className="employer-avatar">{job.employerAvatar}</div>
        <div className="card-badges">
          {job.urgent && <span className="badge badge-urgent">🔥 Urgent</span>}
          <span className={`badge ${typeClass(job.type)}`}>{job.type}</span>
        </div>
      </div>

      <div className="card-body">
        <h2 className="job-title">{job.title}</h2>
        <p className="employer-name">{job.employer}</p>
      </div>

      <div className="card-meta">
        <div className="meta-row">
          <MapPinIcon />
          <span>{job.location}</span>
        </div>
        <div className="meta-row">
          <BriefcaseIcon />
          <span className="budget-value">
            {formatBudget(job.budget.min, job.budget.max)}
          </span>
          <span className="budget-period">/mo</span>
        </div>
      </div>

      <div className="skills-row">
        {job.skills.map((skill) => (
          <span key={skill} className="skill-tag">
            {skill}
          </span>
        ))}
      </div>

      <div className="card-footer">
        <div className="footer-meta">
          <span className="posted-date">📅 {timeAgo(job.postedDate)}</span>
          <span className="proposals-count">
            <UsersIcon /> {job.proposals} proposals
          </span>
        </div>
        <button
          className="apply-btn"
          id={`apply-job-${job.id}`}
          onClick={(e) => {
            e.stopPropagation();
            onOpen(job);
          }}
          tabIndex={-1}
          aria-label={`Apply for ${job.title}`}
        >
          Apply Now
        </button>
      </div>
    </article>
  );
}

// ─── MAIN PAGE ───────────────────────────────────────────────────────────────
export default function HomePage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [location, setLocation] = useState("All Locations");
  const [budgetIdx, setBudgetIdx] = useState(0);
  const [sortKey, setSortKey] = useState<SortKey>("newest");
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  // ── Fetch (with retry) ──────────────────────────────────────────────────────
  // Wrapped in useCallback so the same function reference is passed to the
  // retry button — without this, every render would create a new function and
  // the useEffect dependency array would re-trigger the fetch unintentionally
  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchJobs();
      setJobs(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  // ── Filter ─────────────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    const budget = BUDGET_RANGES[budgetIdx];
    return jobs.filter((job) => {
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.employer.toLowerCase().includes(q) ||
        job.skills.some((s) => s.toLowerCase().includes(q)) ||
        job.category.toLowerCase().includes(q);

      const matchCategory =
        category === "All Categories" || job.category === category;

      const matchLocation =
        location === "All Locations" || job.location === location;

      const matchBudget =
        budgetIdx === 0 ||
        (job.budget.min >= budget.min && job.budget.max <= budget.max) ||
        (job.budget.min >= budget.min && budget.max === Infinity);

      return matchSearch && matchCategory && matchLocation && matchBudget;
    });
  }, [jobs, search, category, location, budgetIdx]);

  // ── Sort (applied on top of the FILTERED set, not the full list) ────────────
  // Sorting `filtered` instead of `ALL_JOBS` means the user sees results ranked
  // within their chosen criteria — sorting the full list then filtering would
  // give a different (and less useful) ordered subset
  const displayed = useMemo(() => {
    const arr = [...filtered];
    switch (sortKey) {
      case "newest":
        return arr.sort(
          (a, b) => new Date(b.postedDate).getTime() - new Date(a.postedDate).getTime()
        );
      case "budget-high":
        return arr.sort((a, b) => b.budget.max - a.budget.max);
      case "budget-low":
        return arr.sort((a, b) => a.budget.min - b.budget.min);
      case "proposals":
        return arr.sort((a, b) => b.proposals - a.proposals);
      default:
        return arr;
    }
  }, [filtered, sortKey]);

  const hasFilters =
    search || category !== "All Categories" || location !== "All Locations" || budgetIdx !== 0;

  function clearFilters() {
    setSearch("");
    setCategory("All Categories");
    setLocation("All Locations");
    setBudgetIdx(0);
  }

  const currentSortLabel =
    SORT_OPTIONS.find((o) => o.value === sortKey)?.label ?? "Newest First";

  return (
    <>
      {/* ── HEADER ── */}
      <header className="header">
        <a href="/" className="header-logo">
          <div className="logo-icon">H</div>
          <span className="logo-text">
            Homeland<span>Jobs</span>
          </span>
        </a>

        <nav className={`header-nav${menuOpen ? " open" : ""}`} id="main-nav">
          <a href="/" className="nav-link active" id="nav-home">Home</a>
          <a href="#jobs" className="nav-link" id="nav-jobs">Jobs</a>
          <a href="#post" className="nav-link" id="nav-post-job">Post a Job</a>
          <a href="#signin" className="nav-cta" id="nav-signin">Sign In</a>
        </nav>

        <button
          className="mobile-menu-btn"
          id="mobile-menu-toggle"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <XIcon /> : <MenuIcon />}
        </button>
      </header>

      {/* ── HERO ── */}
      <section className="hero">
        <div className="hero-badge">🇰🇪 Kenya&apos;s #1 Job Platform</div>
        <h1 className="hero-title">
          Find Your Next<br />Dream Opportunity
        </h1>
        <p className="hero-subtitle">
          Browse hundreds of freelance and full-time jobs across Nairobi,
          Mombasa, Kisumu and beyond. Your career starts here.
        </p>

        <div className="search-bar">
          <span className="search-icon">
            <SearchIcon />
          </span>
          <input
            id="search-input"
            type="text"
            className="search-input"
            placeholder="Search by title, skill, employer…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search jobs"
          />
        </div>
      </section>

      {/* ── FILTERS (hidden while loading/error) ── */}
      {!loading && !error && (
        <div className="filters-section" id="jobs">
          <div className="filters-row">
            <span className="filters-label">Filter:</span>

            <select
              id="filter-category"
              className={`filter-select${category !== "All Categories" ? " active-filter" : ""}`}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by category"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <select
              id="filter-location"
              className={`filter-select${location !== "All Locations" ? " active-filter" : ""}`}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              aria-label="Filter by location"
            >
              {LOCATIONS.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>

            <select
              id="filter-budget"
              className={`filter-select${budgetIdx !== 0 ? " active-filter" : ""}`}
              value={budgetIdx}
              onChange={(e) => setBudgetIdx(Number(e.target.value))}
              aria-label="Filter by budget"
            >
              {BUDGET_RANGES.map((r, i) => (
                <option key={r.label} value={i}>{r.label}</option>
              ))}
            </select>

            {hasFilters && (
              <button
                className="clear-filters-btn"
                id="clear-filters"
                onClick={clearFilters}
              >
                ✕ Clear filters
              </button>
            )}
          </div>
        </div>
      )}

      {/* ── MAIN ── */}
      <main className="main-content">

        {/* ── RESULTS BAR + SORT ── */}
        {!loading && !error && (
          <div className="results-bar">
            <p className="results-count" id="results-count">
              Showing{" "}
              <strong className="highlight">{displayed.length}</strong> of{" "}
              <strong>{jobs.length}</strong> jobs
              {hasFilters && (
                <span className="results-filtered-label">
                  (filtered)
                </span>
              )}
            </p>

            {/* ── SORT DROPDOWN ── */}
            <div className="sort-row">
              <label htmlFor="sort-select" className="sort-label">
                Sort by:
              </label>
              <select
                id="sort-select"
                className={`filter-select sort-select${sortKey !== "newest" ? " active-filter" : ""}`}
                value={sortKey}
                onChange={(e) => setSortKey(e.target.value as SortKey)}
                aria-label="Sort jobs"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* ── SKELETON ── */}
        {loading && (
          <div className="skeleton-grid" aria-label="Loading jobs">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {/* ── ERROR STATE ── */}
        {!loading && error && (
          <ErrorState message={error} onRetry={loadJobs} />
        )}

        {/* ── JOB GRID ── */}
        {!loading && !error && (
          <div className="job-grid">
            {displayed.length === 0 ? (
              <div className="empty-state" id="empty-state">
                <div className="empty-icon">🔍</div>
                <h2 className="empty-title">No jobs found</h2>
                <p className="empty-desc">
                  We couldn&apos;t find any jobs matching your current filters.
                  Try adjusting your search or clearing the filters to see all
                  available opportunities.
                </p>
                <button
                  className="empty-reset-btn"
                  id="reset-filters-btn"
                  onClick={clearFilters}
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              displayed.map((job) => (
                <JobCard key={job.id} job={job} onOpen={setSelectedJob} />
              ))
            )}
          </div>
        )}
      </main>

      {/* ── FOOTER ── */}
      <footer className="footer">
        <p>
          © 2026 <a href="/">HomelandJobs</a> — Kenya&apos;s Premier Job
          Platform. Built with ❤️ in Nairobi.
        </p>
      </footer>

      {/* ── MODAL ── */}
      <JobModal job={selectedJob} onClose={() => setSelectedJob(null)} />
    </>
  );
}
