"use client";

import { useEffect, useRef, useCallback, useState, useId } from "react";
import type { Job } from "@/data/jobs";

// ─── ICONS ────────────────────────────────────────────────────────────────────
function XIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}
function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill={filled ? "#f59e0b" : "none"} stroke="#f59e0b" strokeWidth="1.5">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}
function MapPinIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
    </svg>
  );
}
function CalendarIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}
function BriefcaseIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  );
}
function CheckCircleIcon() {
  return (
    <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}
function AlertIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}
function ExternalLinkIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  );
}

// ─── HELPERS ─────────────────────────────────────────────────────────────────
function formatBudget(min: number, max: number) {
  const fmt = (n: number) =>
    n >= 1000 ? `KES ${(n / 1000).toFixed(0)}K` : `KES ${n}`;
  return `${fmt(min)} – ${fmt(max)}`;
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-KE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function StarRating({ rating }: { rating: number }) {
  return (
    // aria-label on the wrapping element lets screen readers announce the
    // numeric rating without reading out five individual unlabelled SVGs
    <div className="star-rating" aria-label={`Rating: ${rating.toFixed(1)} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <StarIcon key={i} filled={i <= Math.round(rating)} />
      ))}
    </div>
  );
}

function typeClass(type: string) {
  if (type === "Hybrid") return "badge badge-type badge-type--hybrid";
  if (type === "On-site") return "badge badge-type badge-type--onsite";
  return "badge badge-type";
}

// ─── FORM TYPES ──────────────────────────────────────────────────────────────
interface FormState {
  coverLetter: string;
  proposedBudget: string;
  timeline: string;
  portfolioUrl: string;
}

interface FormErrors {
  coverLetter?: string;
  proposedBudget?: string;
  timeline?: string;
  portfolioUrl?: string;
}

const INITIAL_FORM: FormState = {
  coverLetter: "",
  proposedBudget: "",
  timeline: "",
  portfolioUrl: "",
};

// ─── PROPOSAL FORM ────────────────────────────────────────────────────────────
function ProposalForm({ job, onSuccess }: { job: Job; onSuccess: () => void }) {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof FormState, boolean>>>({});
  const [submitting, setSubmitting] = useState(false);

  const uid = useId();
  const ids = {
    coverLetter: `${uid}-cover-letter`,
    proposedBudget: `${uid}-proposed-budget`,
    timeline: `${uid}-timeline`,
    portfolioUrl: `${uid}-portfolio-url`,
  };

  // ── validate a single field ──
  function validateField(name: keyof FormState, value: string): string | undefined {
    switch (name) {
      case "coverLetter":
        if (!value.trim()) return "Cover letter is required.";
        if (value.trim().length < 100)
          return `At least 100 characters required (${value.trim().length}/100).`;
        return undefined;
      case "proposedBudget": {
        if (!value.trim()) return "Proposed budget is required.";
        const n = Number(value);
        if (isNaN(n) || n <= 0) return "Please enter a valid positive amount.";
        if (n < job.budget.min)
          return `Budget is below the employer's minimum of ${formatBudget(job.budget.min, job.budget.min).split("–")[0].trim()}.`;
        return undefined;
      }
      case "timeline": {
        if (!value.trim()) return "Timeline is required.";
        const n = Number(value);
        if (!Number.isInteger(n) || n < 1) return "Timeline must be at least 1 day.";
        if (n > 365) return "Timeline cannot exceed 365 days.";
        return undefined;
      }
      case "portfolioUrl":
        if (!value.trim()) return undefined; // optional
        try {
          new URL(value.trim());
          return undefined;
        } catch {
          return "Please enter a valid URL (e.g. https://myportfolio.com).";
        }
    }
  }

  // ── validate all fields, return errors map ──
  function validateAll(): FormErrors {
    const e: FormErrors = {};
    (Object.keys(form) as (keyof FormState)[]).forEach((k) => {
      const err = validateField(k, form[k]);
      if (err) e[k] = err;
    });
    return e;
  }

  function handleChange(name: keyof FormState, value: string) {
    setForm((prev) => ({ ...prev, [name]: value }));
    // Only re-validate after the user has already blurred a field — showing
    // errors on every keystroke before the user finishes typing is jarring
    if (touched[name]) {
      const err = validateField(name, value);
      setErrors((prev) => ({ ...prev, [name]: err }));
    }
  }

  function handleBlur(name: keyof FormState) {
    setTouched((prev) => ({ ...prev, [name]: true }));
    const err = validateField(name, form[name]);
    setErrors((prev) => ({ ...prev, [name]: err }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    // Touch all fields at once so that any untouched-but-empty fields reveal
    // their errors on submit — users who skip a field never saw its onBlur
    setTouched({ coverLetter: true, proposedBudget: true, timeline: true, portfolioUrl: true });
    const allErrors = validateAll();
    setErrors(allErrors);
    if (Object.keys(allErrors).length > 0) return;

    setSubmitting(true);
    // Simulate API call
    await new Promise((res) => setTimeout(res, 1800));
    setSubmitting(false);
    onSuccess();
  }

  const charCount = form.coverLetter.trim().length;

  return (
    <form onSubmit={handleSubmit} noValidate id="proposal-form" className="proposal-form">
      <h3 className="form-section-title">Submit Your Proposal</h3>

      {/* Cover Letter */}
      <div className={`form-group${errors.coverLetter && touched.coverLetter ? " form-group--error" : ""}`}>
        <label htmlFor={ids.coverLetter} className="form-label">
          Cover Letter <span className="required-star" aria-hidden>*</span>
        </label>
        <p className="form-hint">
          Introduce yourself and explain why you&apos;re the perfect fit for this role.
        </p>
        <textarea
          id={ids.coverLetter}
          className="form-textarea"
          placeholder="Start with a strong opening that highlights your most relevant experience…"
          value={form.coverLetter}
          onChange={(e) => handleChange("coverLetter", e.target.value)}
          onBlur={() => handleBlur("coverLetter")}
          rows={6}
          aria-describedby={`${ids.coverLetter}-error ${ids.coverLetter}-count`}
          aria-invalid={!!(errors.coverLetter && touched.coverLetter)}
          aria-required="true"
          tabIndex={0}
        />
        <div className="form-footer-row">
          {errors.coverLetter && touched.coverLetter ? (
            <span className="field-error" id={`${ids.coverLetter}-error`} role="alert">
              <AlertIcon /> {errors.coverLetter}
            </span>
          ) : (
            <span />
          )}
          <span
            id={`${ids.coverLetter}-count`}
            className={`char-count${charCount >= 100 ? " char-count--ok" : ""}`}
          >
            {charCount} / 100
          </span>
        </div>
      </div>

      {/* Budget + Timeline — side by side */}
      <div className="form-row-2col">
        {/* Proposed Budget */}
        <div className={`form-group${errors.proposedBudget && touched.proposedBudget ? " form-group--error" : ""}`}>
          <label htmlFor={ids.proposedBudget} className="form-label">
            Proposed Budget (KES) <span className="required-star" aria-hidden>*</span>
          </label>
          <p className="form-hint">
            Employer range: {formatBudget(job.budget.min, job.budget.max)}/mo
          </p>
          <div className="input-prefix-wrap">
            <span className="input-prefix">KES</span>
            <input
              id={ids.proposedBudget}
              type="number"
              className="form-input form-input--prefixed"
              placeholder="e.g. 100000"
              value={form.proposedBudget}
              onChange={(e) => handleChange("proposedBudget", e.target.value)}
              onBlur={() => handleBlur("proposedBudget")}
              min={0}
              aria-describedby={`${ids.proposedBudget}-error`}
              aria-invalid={!!(errors.proposedBudget && touched.proposedBudget)}
              aria-required="true"
              tabIndex={0}
            />
          </div>
          {errors.proposedBudget && touched.proposedBudget && (
            <span className="field-error" id={`${ids.proposedBudget}-error`} role="alert">
              <AlertIcon /> {errors.proposedBudget}
            </span>
          )}
        </div>

        {/* Timeline */}
        <div className={`form-group${errors.timeline && touched.timeline ? " form-group--error" : ""}`}>
          <label htmlFor={ids.timeline} className="form-label">
            Your Timeline (days) <span className="required-star" aria-hidden>*</span>
          </label>
          <p className="form-hint">
            Deadline: {formatDate(job.deadline)}
          </p>
          <div className="input-suffix-wrap">
            <input
              id={ids.timeline}
              type="number"
              className="form-input form-input--suffixed"
              placeholder="e.g. 30"
              value={form.timeline}
              onChange={(e) => handleChange("timeline", e.target.value)}
              onBlur={() => handleBlur("timeline")}
              min={1}
              max={365}
              aria-describedby={`${ids.timeline}-error`}
              aria-invalid={!!(errors.timeline && touched.timeline)}
              aria-required="true"
              tabIndex={0}
            />
            <span className="input-suffix">days</span>
          </div>
          {errors.timeline && touched.timeline && (
            <span className="field-error" id={`${ids.timeline}-error`} role="alert">
              <AlertIcon /> {errors.timeline}
            </span>
          )}
        </div>
      </div>

      {/* Portfolio URL */}
      <div className={`form-group${errors.portfolioUrl && touched.portfolioUrl ? " form-group--error" : ""}`}>
        <label htmlFor={ids.portfolioUrl} className="form-label">
          Portfolio / Work Sample URL{" "}
          <span className="optional-label">(optional)</span>
        </label>
        <p className="form-hint">
          Link to your portfolio, GitHub, Behance, LinkedIn, or a relevant project.
        </p>
        <div className="input-icon-wrap">
          <span className="input-icon"><ExternalLinkIcon /></span>
          <input
            id={ids.portfolioUrl}
            type="url"
            className="form-input form-input--icon"
            placeholder="https://yourportfolio.com"
            value={form.portfolioUrl}
            onChange={(e) => handleChange("portfolioUrl", e.target.value)}
            onBlur={() => handleBlur("portfolioUrl")}
            aria-describedby={`${ids.portfolioUrl}-error`}
            aria-invalid={!!(errors.portfolioUrl && touched.portfolioUrl)}
            tabIndex={0}
          />
        </div>
        {errors.portfolioUrl && touched.portfolioUrl && (
          <span className="field-error" id={`${ids.portfolioUrl}-error`} role="alert">
            <AlertIcon /> {errors.portfolioUrl}
          </span>
        )}
      </div>

      <button
        type="submit"
        className="submit-btn"
        id="submit-proposal-btn"
        disabled={submitting}
        tabIndex={0}
      >
        {submitting ? (
          <span className="submit-spinner" aria-label="Submitting…" />
        ) : null}
        {submitting ? "Submitting…" : "Submit Proposal"}
      </button>
    </form>
  );
}

// ─── SUCCESS STATE ────────────────────────────────────────────────────────────
function SuccessState({ job, onClose }: { job: Job; onClose: () => void }) {
  return (
    <div className="success-state" id="proposal-success">
      <div className="success-icon">
        <CheckCircleIcon />
      </div>
      <h3 className="success-title">Proposal Submitted!</h3>
      <p className="success-desc">
        Your proposal for <strong>{job.title}</strong> at{" "}
        <strong>{job.employer}</strong> has been sent successfully. The employer
        will review your application and get back to you within 3–5 business days.
      </p>
      <div className="success-tips">
        <p className="success-tips-title">What happens next?</p>
        <ul>
          <li>📬 You&apos;ll receive a confirmation email shortly</li>
          <li>👀 The employer reviews your proposal and portfolio</li>
          <li>💬 If shortlisted, they&apos;ll send an interview invite</li>
        </ul>
      </div>
      <button className="submit-btn" onClick={onClose} id="close-success-btn">
        Browse More Jobs
      </button>
    </div>
  );
}

// ─── MAIN MODAL ───────────────────────────────────────────────────────────────
interface JobModalProps {
  job: Job | null;
  onClose: () => void;
}

export default function JobModal({ job, onClose }: JobModalProps) {
  const [submitted, setSubmitted] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Reset submitted state when job changes
  useEffect(() => {
    setSubmitted(false);
  }, [job?.id]);

  // Escape key handler
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!job) return;
      if (e.key === "Escape") {
        onClose();
      }
      // Trap focus inside modal so keyboard-only users can't accidentally
      // tab out to the dimmed background content behind the overlay
      if (e.key === "Tab" && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    },
    [job, onClose]
  );

  useEffect(() => {
    if (job) {
      document.addEventListener("keydown", handleKeyDown);
      // Prevent the page behind the modal from scrolling while it's open;
      // without this the user could scroll the background while the modal is up
      document.body.style.overflow = "hidden";
      // Delay focus by one tick so the modal has fully painted before we move
      // focus — avoids a race condition where focus lands on the wrong element
      setTimeout(() => closeButtonRef.current?.focus(), 50);
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [job, handleKeyDown]);

  // Click-outside handler
  function handleOverlayClick(e: React.MouseEvent<HTMLDivElement>) {
    if (e.target === overlayRef.current) onClose();
  }

  if (!job) return null;

  return (
    <div
      className="modal-overlay"
      ref={overlayRef}
      onClick={handleOverlayClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-job-title"
      id="job-detail-modal"
    >
      <div className="modal-panel" ref={modalRef}>
        {/* ── CLOSE ── */}
        <button
          className="modal-close-btn"
          onClick={onClose}
          ref={closeButtonRef}
          aria-label="Close job details"
          id="modal-close-btn"
          tabIndex={0}
        >
          <XIcon />
        </button>

        <div className="modal-scroll">
          {/* ── JOB HEADER ── */}
          <div className="modal-job-header">
            <div className="modal-employer-avatar">{job.employerAvatar}</div>
            <div className="modal-job-header-info">
              <div className="modal-badges">
                {job.urgent && (
                  <span className="badge badge-urgent">🔥 Urgent Hire</span>
                )}
                <span className={typeClass(job.type)}>{job.type}</span>
                <span className="badge badge-category">{job.category}</span>
              </div>
              <h2 className="modal-job-title" id="modal-job-title">
                {job.title}
              </h2>
              <p className="modal-employer-name">{job.employer}</p>
            </div>
          </div>

          {/* ── KEY STATS ── */}
          <div className="modal-stats-grid">
            <div className="stat-card">
              <span className="stat-icon"><BriefcaseIcon /></span>
              <div>
                <p className="stat-label">Budget Range</p>
                <p className="stat-value stat-value--green">
                  {formatBudget(job.budget.min, job.budget.max)}/mo
                </p>
              </div>
            </div>
            <div className="stat-card">
              <span className="stat-icon"><MapPinIcon /></span>
              <div>
                <p className="stat-label">Location</p>
                <p className="stat-value">{job.location}</p>
              </div>
            </div>
            <div className="stat-card">
              <span className="stat-icon"><CalendarIcon /></span>
              <div>
                <p className="stat-label">Application Deadline</p>
                <p className="stat-value">{formatDate(job.deadline)}</p>
              </div>
            </div>
            <div className="stat-card">
              <span className="stat-icon">👥</span>
              <div>
                <p className="stat-label">Proposals So Far</p>
                <p className="stat-value">{job.proposals} applicants</p>
              </div>
            </div>
          </div>

          <div className="modal-body-grid">
            {/* ── LEFT COLUMN ── */}
            <div className="modal-left">
              {/* Description */}
              <section className="modal-section">
                <h3 className="modal-section-title">About the Role</h3>
                <p className="modal-description">{job.description}</p>
              </section>

              {/* Responsibilities */}
              <section className="modal-section">
                <h3 className="modal-section-title">Key Responsibilities</h3>
                <ul className="modal-list">
                  {job.responsibilities.map((r, i) => (
                    <li key={i} className="modal-list-item">
                      <span className="list-bullet" aria-hidden>→</span>
                      {r}
                    </li>
                  ))}
                </ul>
              </section>

              {/* Requirements */}
              <section className="modal-section">
                <h3 className="modal-section-title">Requirements</h3>
                <ul className="modal-list">
                  {job.requirements.map((r, i) => (
                    <li key={i} className="modal-list-item">
                      <span className="list-bullet list-bullet--check" aria-hidden>✓</span>
                      {r}
                    </li>
                  ))}
                </ul>
              </section>

              {/* Skills */}
              <section className="modal-section">
                <h3 className="modal-section-title">Required Skills</h3>
                <div className="skills-row">
                  {job.skills.map((s) => (
                    <span key={s} className="skill-tag skill-tag--lg">
                      {s}
                    </span>
                  ))}
                </div>
              </section>
            </div>

            {/* ── RIGHT COLUMN ── */}
            <div className="modal-right">
              {/* Employer Card */}
              <div className="employer-card">
                <h3 className="modal-section-title">About the Employer</h3>
                <div className="employer-card-header">
                  <div className="employer-avatar-lg">{job.employerAvatar}</div>
                  <div>
                    <p className="employer-card-name">{job.employer}</p>
                    <div className="employer-rating-row">
                      <StarRating rating={job.employerRating} />
                      <span className="employer-rating-num">
                        {job.employerRating.toFixed(1)}
                      </span>
                      <span className="employer-reviews">
                        ({job.employerReviews} reviews)
                      </span>
                    </div>
                  </div>
                </div>
                <div className="employer-meta">
                  <div className="employer-meta-item">
                    <span className="employer-meta-label">Member since</span>
                    <span className="employer-meta-val">{job.employerMemberSince}</span>
                  </div>
                  <div className="employer-meta-item">
                    <span className="employer-meta-label">Jobs posted</span>
                    <span className="employer-meta-val">{job.employerJobsPosted}</span>
                  </div>
                  <div className="employer-meta-item">
                    <span className="employer-meta-label">Hire rate</span>
                    <span className="employer-meta-val">92%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── DIVIDER ── */}
          <div className="modal-divider" />

          {/* ── FORM / SUCCESS ── */}
          {submitted ? (
            <SuccessState job={job} onClose={onClose} />
          ) : (
            <ProposalForm job={job} onSuccess={() => setSubmitted(true)} />
          )}
        </div>
      </div>
    </div>
  );
}
