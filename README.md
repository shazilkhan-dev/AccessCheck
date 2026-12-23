# AccessCheck

A web app that checks a web page for common accessibility problems, explains how to fix them, saves each scan and compares scans.

University SQA project, Topic 44: Automated Accessibility Testing Tool for Websites.

## What it does

- Opens the page in a real (hidden) browser with Playwright, so content made by JavaScript is checked too
- Runs the axe-core accessibility rules (WCAG 2.0, 2.1, 2.2 level A and AA, plus best practices)
- Shows each problem with its severity, the element, the reason and a fix
- Lists separately the things that need a human check
- Gives a score from 0 to 100 (our own formula)
- Keeps a history of scans, compares two scans and makes a printable PDF report

## Screenshots

| Home | Result | Compare |
|---|---|---|
| ![Home page with a link box, a Scan button and three demo page buttons](docs/screenshots/home.png) | ![Scan result showing score 30 and a list of issues](docs/screenshots/result.png) | ![Comparison showing score 30 to 100 and 10 fixed rules](docs/screenshots/compare.png) |

## How to run

You need Node.js 22.12 or newer. The first two commands need internet and are needed only once.

```bash
npm install
```

```bash
npx playwright install chromium
```

Then build and start the app:

```bash
npm run build
```

```bash
npm start
```

Open http://localhost:3000. After the build, the demo pages work without internet.

Other commands:

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm test` | Automated tests |
| `npm run lint` | Code style check |

## Demo pages

| Page | What it shows |
|---|---|
| `/demo/bad.html` | 10 planted mistakes, score 30 |
| `/demo/fixed.html` | The same page corrected, score 100 |
| `/demo/limits.html` | 3 real problems that the tool cannot find |

## How the score works

Start at 100 and subtract once for each failed **rule**, not for each element. The lowest score is 0.

| Critical | Serious | Moderate | Minor |
|---|---|---|---|
| -10 | -6 | -3 | -1 |

## Limits

- Automatic tools find only some accessibility problems. A score of 100 does not mean a page is accessible.
- One page at a time. It does not crawl a whole website.
- Pages behind a login cannot be scanned.
- Some websites block automated browsers, so they cannot be scanned.
- Files that are very slow to load are not waited for, so content that appears late may be missed.
- It is made to run on one computer for one user. It listens only on `127.0.0.1` and must not be put online, because it opens any link it is given, including local ones.

## Where things are

| Folder | What is in it |
|---|---|
| `src/lib/` | All scan logic: link check, scanner, score, storage, compare |
| `src/app/` | Pages and API routes |
| `src/components/` | Parts of the pages |
| `public/demo/` | Demo pages |
| `tests/` | Automated tests |
| `data/scans/` | Saved scans, one JSON file each (created when you scan) |
| `docs/` | [Test cases](docs/TEST-CASES.md) and [demo script with viva questions](docs/DEMO.md) |
