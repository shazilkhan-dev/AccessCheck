# AccessCheck: Demo Script and Viva Notes

## Before the demo

1. On the day before, with internet: `npm install`, `npx playwright install chromium`
2. Run `npm run build`, then `npm start`
3. Open http://localhost:3000
4. For a clean History page, delete old scans first
5. Open a second terminal in the project folder, ready for `npm test`

## 5 minute script

| Time | Do | Say |
|---|---|---|
| 0:00 | Show the home page | "AccessCheck finds common accessibility problems. Accessibility means people with disabilities can use the page." |
| 0:30 | Press "Page with mistakes" | "I planted 10 mistakes in this page. The tool opens it in a real browser and runs the axe-core rules." |
| 1:00 | Show the score and counts | "Score 30. This is our own formula, not a standard." |
| 1:30 | Explain "Images must have alternative text" | "A blind user's screen reader reads this text aloud. Without it, they do not know what the image is. The fix is to add `alt`." |
| 2:15 | Menu "Scan", press "Fixed page" | "The same page with the 10 mistakes corrected scores 100." |
| 2:45 | Menu "Compare", press "Compare" | "30 to 100, 10 rules fixed. A team can use this to check that a fix really worked." |
| 3:15 | Menu "History", open the `bad.html` scan, press "Download report", choose Save as PDF | "The report can be sent to the developer." |
| 3:45 | Menu "Scan", press "Limits page" | "Score 100, but the page has 3 real problems: useless alt text, a 'click here' link and a hidden focus outline. So a human must still test." |
| 4:30 | Run `npm test` in the second terminal | "36 automated tests check the scanner, score, links, storage and compare." |

## What was built in each phase

| Phase | What | Why |
|---|---|---|
| 0 Setup | Next.js with TypeScript and Tailwind | One project holds both the screens (frontend) and the server (backend) |
| 1 Scan engine | Link check, scanner, score, three demo pages, tests | The core was built and proven before any screen |
| 2 Results | Scan form, scan API, result page, saving scans | The user can now use the scanner from the browser |
| 3 History | History, delete, compare, printable report | To follow progress and share results |
| 4 Testing | 20 test cases, detection results, limits, bug fixes | The SQA part: prove what the tool can and cannot do |
| 5 Polish | Phone layout, README, this script | Ready to demonstrate |

## 10 viva questions

**1. Why did you use Next.js?**
It puts the frontend and the backend in one project with one language. The pages show results, and the API routes (server addresses the page sends requests to) run the scan.

**2. Why is it safe only on your own computer?**
The app opens any link it is given, including local ones. If it were online, a stranger could use it to look at private pages of the server. So it listens only on `127.0.0.1`, which means "this computer only".

**3. Why use a real browser instead of just downloading the HTML?**
Many pages build their content with JavaScript, and colour contrast depends on the final styles. A real browser (Playwright) sees the page as a user does.

**4. What is axe-core, and what does "needs manual check" mean?**
axe-core is a widely used library of accessibility rules. When a rule cannot decide, for example the contrast of text on a picture, axe calls it "incomplete". We show these separately and never count them in the score.

**5. How is the score calculated?**
Start at 100 and subtract once per failed rule: critical 10, serious 6, moderate 3, minor 1. The minimum is 0. We count rules and not elements, so one repeated mistake does not destroy the score. The weakness: 1 image or 100 images without alt text cost the same.

**6. Where are scans saved, and how do you protect the files?**
Each scan is one JSON file in `data/scans/`. The app accepts only ids in the exact format it creates, so a request like `../secret` cannot reach other files.

**7. What happens when something goes wrong?**
The scanner turns browser errors into clear messages: site not found, could not connect, timeout, error page, not a web page. The user never sees a stack trace (the technical error list). The browser is always closed in a `finally` block, so hidden browsers do not pile up.

**8. How does compare work?**
It compares the rule ids of two scans. Only in the first: Fixed. Only in the second: New. In both: Remaining. So a rule counts as fixed only when no element fails it any more.

**9. What are boundary value analysis and equivalence partitioning? Where did you use them?**
Boundary value analysis tests the edges of a range: we tested score 0, 1, 99, 100 and more than 100 points lost. Equivalence partitioning tests one input from each group that behaves the same: a valid link, plain text, an `ftp` link and an empty box.

**10. What did testing find, and can the tool prove a site is accessible?**
Testing found real bugs, for example an image link got a score, and one image that never loaded failed the whole scan. Both are fixed and have tests. No, the tool cannot prove a site is accessible: `limits.html` scores 100 but still has 3 problems.
