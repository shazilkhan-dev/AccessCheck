# AccessCheck: Test Cases and Results

SQA project, Topic 44: Automated Accessibility Testing Tool for Websites

## Test setup

| Item | Value |
|---|---|
| Date of run | 23 December 2026 |
| Build | `npm run build`, then `npm start` |
| Node.js | 22.24.0, on Linux |
| Browser | Chromium 153 (Playwright 1.63.0) |
| Rules | axe-core 4.14 |

All cases were run by a script that controls the browser like a user (clicks, typing, keyboard). The script is not part of the project. The steps below can be repeated by hand.

## Techniques

- **Equivalence partitioning (EP):** inputs are put into groups that should behave the same, and one input is tested from each group.
- **Boundary value analysis (BVA):** test at the edges of a range, where mistakes usually hide.
- **Error handling:** make something go wrong and check that the message is clear.
- **Functional:** check that a feature does its job.

## Test cases

| ID | Title | Technique | Steps | Expected | Actual | Result |
|---|---|---|---|---|---|---|
| TC-01 | Valid link | EP | Type `http://localhost:3000/demo/bad.html`, press Scan | Result page, score 30, 10 issues | Result page, score 30, 10 issues | Pass |
| TC-02 | Empty link | EP | Leave the box empty, press Scan | "Enter a website link." | "Enter a website link." | Pass |
| TC-03 | Text that is not a link | EP | Type `hello`, press Scan | "This is not a valid link" with an example | "This is not a valid link. Example: https://example.com" | Pass |
| TC-04 | Not a web link | EP | Type `ftp://example.com`, press Scan | Message asks for http or https | "The link must start with http:// or https://" | Pass |
| TC-05 | Score 100 | BVA | Scan `demo/fixed.html` | Score 100, 0 issues | Score 100, 0 issues | Pass |
| TC-06 | Score 99 | BVA | `npx vitest run tests/score.test.ts -t "is 99"` | One minor rule gives 99 | Test passed: score 99 | Pass |
| TC-07 | Score 1 | BVA | `npx vitest run tests/score.test.ts -t "is 1 when"` | 99 points lost gives 1 | Test passed: score 1 | Pass |
| TC-08 | Score 0 | BVA | `npx vitest run tests/score.test.ts -t "exactly 100"` | 100 points lost gives 0 | Test passed: score 0 | Pass |
| TC-09 | More than 100 points lost | BVA | `npx vitest run tests/score.test.ts -t "more than 100"` | Score stays 0, never negative | Test passed: score 0 | Pass |
| TC-10 | Site not found | Error handling | With internet on, scan `http://no-such-site.invalid` | "Site not found" message | "Site not found. Check the spelling of the link." | Pass |
| TC-11 | Timeout | Error handling | Run `node -e "require('net').createServer(()=>{}).listen(4000)"`, then scan `http://localhost:4000` | Timeout message after about 30 seconds | "The page took too long to load. Try again later." after 30 s | Pass |
| TC-12 | Server stopped | Error handling | Open the home page, stop the server with Ctrl+C, wait until it has closed, press Scan | Message says the server cannot be reached | "Could not reach the AccessCheck server. Check that it is running." | Pass |
| TC-13 | Severity filter | Functional | On the `bad.html` result, choose "critical" | Only the 4 critical issues | "Showing 4 of 10 issues." and 4 cards | Pass |
| TC-14 | History | Functional | Scan `bad.html`, then `fixed.html`, open History | Both scans, newest first, with date, score and issue count | `fixed.html` (score 100, 0 issues) above `bad.html` (score 30, 10 issues) | Pass |
| TC-15 | Compare | Functional | Compare the `bad.html` scan with the `fixed.html` scan | 30 to 100, 10 fixed | "Score: 30 to 100 (change: +70)", Fixed 10, New 0, Remaining 0 | Pass |
| TC-16 | Report | Functional | On a result, filter to "critical", press "Download report", check the preview | All 10 issues, no menu or buttons | 10 issues, no menu, no buttons | Pass |
| TC-17 | Delete | Functional | On History, press Delete and Cancel, then Delete and OK | Cancel keeps the scan, OK removes it | 2 scans, after Cancel 2, after OK 1 | Pass |
| TC-18 | Link to a file, not a page | EP | Scan `http://localhost:3000/favicon.ico` | Message, no score | "This link is not a web page. Enter a link to a page." | Pass |
| TC-19 | One image never loads | Error handling | `npx vitest run tests/scanner.test.ts -t "never finishes loading"` | The page is still scanned | Test passed: page scanned, 0 issues | Pass |
| TC-20 | Deleted or unknown scan | Error handling | Open the link of a deleted scan | "Page not found" message | "Page not found. This page or saved scan does not exist. It may have been deleted." | Pass |

**Summary:** 20 cases, 20 passed, 0 failed.

## Detection results

`bad.html` has 10 mistakes planted on purpose.

| # | Planted mistake | axe rule | Found |
|---|---|---|---|
| 1 | Image without `alt` | `image-alt` | Yes |
| 2 | Text input without label | `label` | Yes |
| 3 | Dropdown without label | `select-name` | Yes |
| 4 | Empty button | `button-name` | Yes |
| 5 | Empty link | `link-name` | Yes |
| 6 | Light grey text on white | `color-contrast` | Yes |
| 7 | No page title | `document-title` | Yes |
| 8 | No `lang` on `<html>` | `html-has-lang` | Yes |
| 9 | Heading jumps from h1 to h4 | `heading-order` | Yes |
| 10 | Zoom blocked | `meta-viewport` | Yes |

| Measure | Result |
|---|---|
| Planted | 10 |
| Found | 10 |
| False alarms on `fixed.html` | 0 |

These numbers are only about our own demo pages. They do not mean the tool finds every problem on every site.

## Limits: what the tool missed

`limits.html` has 3 real problems. The tool reports 0 issues and score 100.

| Problem | Why the tool misses it | What a human does |
|---|---|---|
| Image has `alt="photo1"` | The tool checks that alt text exists, not that it describes the image | Looks at the image and reads the alt text |
| Link says "click here" | The link has a name, so the rule passes. The tool does not judge if the words make sense | Reads the link alone and asks "where does this go?" |
| Focus outline is removed | Our rules do not press Tab and look at the screen | Uses only the keyboard and checks that the current item is visible |

This is why a score of 100 does not mean a page is accessible.

## Scanning our own app

The app's own pages were scanned with the app: home, history, compare (empty and with a result) and two scan results. Every page scored 100 with no issues.

Some states cannot be opened by a link (error message, "Page not found", filtered list). These were checked with the same axe-core rules in the browser, at 1280 and 360 pixels wide. No issues were found, and no page scrolled sideways at 360 pixels. The keyboard order on the home page follows the screen: skip link, menu, link box, Scan, demo buttons.

Nothing needed fixing from this check. A screen reader test by a person has not been done.

## Real bugs found while building

| # | Bug | How it was found | Cause | Fix |
|---|---|---|---|---|
| 1 | A link to an image or a JSON file got a score (75 and 79) with false alarms | Trying unusual links | The scanner checked the browser's own wrapper page | Check the content type and show "not a web page". Test added |
| 2 | One image that never loaded made the whole scan fail after 30 seconds | Trying a slow test server | The scanner waited for every file to finish loading | Wait for the page itself, then give other files a short time. Test added |
| 3 | The build warned that the whole project would be bundled | Reading the build output | The history reads a folder chosen while the app runs | Told the build tool to skip that line |
| 4 | Issue boxes in the PDF report were cut across two pages | Reading the PDF | No print rule for page breaks | Keep each box on one page where it fits |
| 5 | Other computers on the same network could have used the scanner | Design review | Next.js listens on all network addresses by default | The server listens only on this computer (`127.0.0.1`) |
| 6 | `npm test` failed with the internet off | Full practice run without internet | One test expected "Site not found", but offline the correct message is "No internet connection" | Each message is now tested without a network |

## Automated tests

`npm test` runs 36 tests with Vitest.

| File | What it checks |
|---|---|
| `tests/validate-url.test.ts` | Which links are accepted and rejected |
| `tests/score.test.ts` | Score calculation, including the edges |
| `tests/scanner.test.ts` | Demo pages and scan errors, in a real browser |
| `tests/storage.test.ts` | Save, list, delete, damaged files, unsafe ids |
| `tests/compare.test.ts` | Fixed, new and remaining rules |
