# AccessCheck: Plan and Progress

SQA project, Topic 44: Automated Accessibility Testing Tool for Websites

## Current status

- **Current phase:** all phases done (0 to 5)
- **Next step:** run the project on your own laptop and practise `docs/DEMO.md`
- **Blockers:** none
- **Last updated:** 2026-12-23

| Phase | What | Status |
|---|---|---|
| 0 | Setup | Done |
| 1 | Scan engine and demo pages | Done |
| 2 | Scan page and results | Done |
| 3 | History, compare and report | Done |
| 4 | Testing the tool (SQA part) | Done |
| 5 | Final polish and demo | Done |

Status values: Not started, In progress, Done

---

## What we are building

The user enters a website link. The app opens it in a hidden browser, runs accessibility rules on it, and shows each problem with its severity and fix. Scans are saved, can be compared, and can be printed as a PDF report.

**In scope:** scan one page, results with score, history, compare two scans, printable report, tests.

**Out of scope:** login, database server, AI, scanning a whole website, hosting online. Do not add these.

## Tech

| Tool | Why |
|---|---|
| Next.js + TypeScript + Tailwind | One project for both frontend and backend |
| Playwright | Opens the page in a real browser, so JavaScript content is tested too |
| axe-core (`@axe-core/playwright`) | Ready, trusted accessibility rules |
| JSON files in `data/scans/` | One file per scan. Enough for one user on a laptop, with no database setup |
| Vitest | Automated tests |

Needs Node.js 22.12 or newer (22 or 24 LTS). Runs on the laptop only.

## Main files

```
public/demo/bad.html      10 planted mistakes
public/demo/fixed.html    same page, corrected
public/demo/limits.html   mistakes that no automatic tool catches
src/lib/types.ts          Scan and Issue types
src/lib/validate-url.ts   checks the link
src/lib/scanner.ts        opens the page and runs axe-core
src/lib/score.ts          calculates the score
src/lib/storage.ts        saves and reads scans
src/lib/compare.ts        fixed / new / remaining issues
src/app/page.tsx          scan form
src/app/api/scan/route.ts scan API
src/app/scans/[id]/       result and report
src/app/history/          old scans
src/app/compare/          compare two scans
tests/                    automated tests
docs/TEST-CASES.md        test case document for submission
```

## Design decisions

**Rules used:** axe tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`, `best-practice`. WCAG is the international accessibility standard. Best-practice issues get their own label, because they are advice and not WCAG failures.

**Score:** start at 100 and subtract once for each *rule* that fails, not for each element. Lowest score is 0.

| Critical | Serious | Moderate | Minor |
|---|---|---|---|
| -10 | -6 | -3 | -1 |

This is our own formula. The UI must say so, and say that a score of 100 does not mean the site is fully accessible.

**Issue data to save:** rule id, title, severity, help text, help link, WCAG or best practice, and for each element its selector, HTML and fix summary.

**"Needs manual check":** axe calls these `incomplete`. It means the tool was not sure. Show them separately and never count them in the score.

**Link rules:** only `http` and `https`. Localhost is allowed, because the demo pages need it. This is safe only because the app runs on our own laptop.

---

## Phase 0: Setup

- [x] Check `node -v` is 22.12 or newer. Folder name must be lowercase with no spaces
- [x] Move `PLAN.md` and `CLAUDE.md` into `docs/` for now (the installer refuses a folder that has them), then run:
  `npx create-next-app@latest . --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --disable-git --yes`
- [x] Move both files back to the root. Keep the `AGENTS.md` that Next.js created
- [x] Install: `npm i playwright @axe-core/playwright`, then `npm i -D vitest @types/node@22`, then `npx playwright install chromium`
- [x] In `next.config.ts`: add `serverExternalPackages` (see CLAUDE.md), remove `cacheComponents` and `partialPrefetching`, keep the Tailwind `turbopack` part
- [x] Replace the Google font in `layout.tsx` with a system font, so the build works without internet
- [x] Add the script `"test": "vitest run"`. Add `data/` to `.gitignore`
- [x] `git init` and first commit

**Done when:** `npm run lint` and `npm run build` pass, and the home page opens.

## Phase 1: Scan engine and demo pages

- [x] `bad.html` with exactly these 10 mistakes, one of each:

| # | Mistake | axe rule | Severity |
|---|---|---|---|
| 1 | Image without `alt` | `image-alt` | Critical |
| 2 | Text input without label | `label` | Critical |
| 3 | Dropdown without label | `select-name` | Critical |
| 4 | Empty button | `button-name` | Critical |
| 5 | Empty link | `link-name` | Serious |
| 6 | Light grey text on white | `color-contrast` | Serious |
| 7 | No page title | `document-title` | Serious |
| 8 | No `lang` on `<html>` | `html-has-lang` | Serious |
| 9 | Heading jumps from h1 to h4 | `heading-order` (best practice) | Moderate |
| 10 | Zoom blocked with `user-scalable=no` | `meta-viewport` | Moderate |

- [x] `fixed.html`: same page with all 10 corrected. Give the link enough padding, or `target-size` fails
- [x] `limits.html`: valid page with `alt="photo1"`, a "click here" link and no visible focus outline
- [x] `types.ts`, `validate-url.ts`, `score.ts`, `scanner.ts` (30 second timeout; clear errors for a wrong link, site not found, timeout)
- [x] Tests for scanner, score and link validation. The scanner test opens the demo files with `file://` links, so call `scanner.ts` directly and keep link validation separate

**Done when:** tests prove `bad.html` gives exactly those 10 rules and score 30, `fixed.html` gives 0 issues and score 100, `limits.html` gives 0 issues.

## Phase 2: Scan page and results

- [x] `storage.ts`: save and read scans. Accept only ids that the app made itself
- [x] `POST /api/scan`: validate link, scan, save, return id
- [x] Home page: link input, Scan button, loading and error states, and quick buttons for the demo pages
- [x] Result page: score, count by severity, issue list (worst first) with element, reason, fix and "Learn more" link
- [x] Severity filter and the "Needs manual check" section

**Done when:** scanning `bad.html` in the browser shows 10 issues and score 30, and a wrong link shows a clear message.

## Phase 3: History, compare and report

- [x] History page: link, date, score, issue count, delete button with confirmation
- [x] `compare.ts` and compare page: pick any two scans, show score change and Fixed / New / Remaining rules
- [x] Report: print styles on the result page and a "Download report" button that opens the browser's print window (Save as PDF)
- [x] Tests for storage and compare

**Done when:** comparing `bad.html` with `fixed.html` shows score 30 to 100 and 10 fixed, and the PDF looks clean.

## Phase 4: Testing the tool (SQA part)

- [x] `docs/TEST-CASES.md`, 15 to 20 cases with: ID, title, technique, steps, expected, actual, pass/fail. Run every case for real. Use these techniques:
  - Equivalence partitioning (one test per group of similar inputs): valid link, invalid link, not a web link, empty
  - Boundary value analysis (test at the edges): score at 0, 1, 99, 100, and more than 100 points lost
  - Error handling: site not found, timeout, server stopped
  - Functional: scan, filter, history, compare, report, delete
- [x] Detection result table: 10 planted, how many found, how many false alarms on `fixed.html`
- [x] Limits section: the 3 problems in `limits.html` that the tool missed, and why a human must check them
- [x] Scan our own app pages with the app, and fix what it finds
- [x] List of real bugs found while building, with cause and fix

**Done when:** all tests pass and every row in `TEST-CASES.md` has a real actual result.

## Phase 5: Final polish and demo

- [x] Clean, consistent design. Check it at phone width too
- [x] `README.md`: what it does, how to run it, screenshots, limits
- [x] `docs/DEMO.md`: 5 minute demo script and 10 viva questions with answers
- [x] Full practice run with `npm run build` and `npm start`, with the internet off

**Demo order:** scan `bad.html` → explain one issue → scan `fixed.html` → compare → PDF report → `limits.html` → run `npm test`

**Done when:** the full demo works twice in a row without internet.

---

## Session log

One row per session, newest at the bottom.

| Date | Phase | What was done | Problems or decisions |
|---|---|---|---|
| 2026-12-23 | 0 | Next.js project set up, packages installed, lint and build pass, home page opens | Scaffolded in a temporary folder and copied in, because the installer refuses capital letters and existing files. `playwright` pinned to 1.63.0. `npm test` has no test files until Phase 1. |
| 2026-12-23 | 1 | Demo pages, types, link check, score, scanner, 22 tests. Done-when passed: bad.html 10 rules and score 30, fixed.html 100, limits.html 0 issues | Added one clear error that the plan did not list: a page that answers 404 or 500 is reported, not scanned. |
| 2026-12-23 | 2 | Storage, scan API, home page, result page with filter and manual-check section. Done-when checked in a real browser | The server now listens only on this laptop (127.0.0.1), so others on the same Wi-Fi cannot use the scanner. The API accepts only JSON, so other websites cannot start scans. |
| 2026-12-23 | 3 | History with delete, compare page, printable report, storage and compare tests (31 tests). Done-when checked in a browser: 30 to 100, 10 fixed, PDF clean | The printed report always contains all issues, even when the screen is filtered. |
| 2026-12-23 | 4 | TEST-CASES.md with 20 cases run for real (20 passed), detection table, limits, self-scan, bug list | Fixed two real bugs: non-web-page links got a score, and one hanging image failed the scan. |
| 2026-12-23 | 5 | Phone layout, current-page menu, README with screenshots, DEMO.md. Full demo run twice with no network, 36 tests pass | All phases were done in one session because the request was to complete the project. A test that needed internet was fixed. Not yet run on the real demo laptop. |
