# HomelandJobs

Kenya's premier job listings platform — a Next.js 14 app for browsing, filtering, sorting, and applying for jobs across Kenya.

---

## Setup

**Requirements:** Node.js 18+

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

Other commands:

```bash
npm run build   # Production build
npm run start   # Run production build
npm run lint    # Run ESLint
```

---

## Features

- **Job listings grid** — 12 mock jobs across categories: Software, Design, Marketing, Data, Writing, Management, Finance
- **Search** — Live search by job title, employer name, skills, or category
- **Filters** — Filter by category, location, and budget range simultaneously
- **Sorting** — Sort the current filtered set by: Newest First, Budget High→Low, Budget Low→High, Most Proposals
- **Error state** — Simulated API failure with a user-friendly error message and a Retry button (no blank page or browser error)
- **Loading skeleton** — Animated skeleton cards shown during the 1.5s simulated network delay
- **Empty state** — Friendly message with a reset button when no jobs match the active filters
- **Job detail modal** — Full job description, responsibilities, requirements, skills, key stats, and employer profile
- **Proposal form** — Inline form with live validation: cover letter (min 100 chars), proposed budget, timeline, optional portfolio URL
- **Success state** — Confirmation screen after a proposal is submitted
- **Responsive design** — 3-column → 2-column → 1-column grid breakpoints; mobile nav drawer
- **Accessibility** — Keyboard navigation, focus trap in modal, ARIA labels, semantic HTML5 throughout

---

## Simulating the Error State

The fetch function has a `FAIL_FETCH` flag in `app/page.tsx`:

```ts
// Line ~102 in app/page.tsx
const FAIL_FETCH = true;   // shows error state with Retry button
const FAIL_FETCH = false;  // loads the job listings normally
```

Set it to `true` to demonstrate the error/retry UX; set it to `false` to show the full job grid.

---

## Project Structure

```
app/
  page.tsx        Main page — search, filters, sort, job grid
  globals.css     All styling (CSS custom properties + utility classes)
  layout.tsx      Root layout, font imports
components/
  JobModal.tsx    Job detail modal + proposal form
data/
  jobs.ts         Mock job data, categories, locations, budget ranges
```

---

## AI Tools Used

- **Amazon Q / Kiro** — Used throughout development for code generation, refactoring, debugging, and inline suggestions. Specific uses:
  - Generating the initial Next.js component structure and TypeScript types
  - Writing the filter and sort logic (`useMemo` chains)
  - Implementing focus-trap keyboard navigation in the modal
  - Generating the proposal form validation logic
  - CSS layout for the modal stats grid and responsive breakpoints
  - Refactoring inline styles to CSS classes (Code Quality Checkpoint)
  - Adding semantic HTML5 elements and meaningful WHY comments

---

## Known Limitations

- **No real backend** — All job data is static mock data in `data/jobs.ts`. The fetch function simulates a network call with `setTimeout`.
- **No authentication** — "Sign In" and "Post a Job" nav links are placeholder anchors with no routing.
- **Proposals not persisted** — Submitted proposals are discarded on page refresh; there is no database or API to store them.
- **No pagination** — All jobs are loaded and rendered at once. With a real API this would need cursor-based or page-based pagination.
- **No real search backend** — Filtering is done client-side in memory; this would not scale beyond a few hundred jobs without a search service.
- **Images not used** — Employer avatars are two-letter text initials rather than real logos, as there is no image hosting set up.
