# AccessCheck

Web app that scans a website for accessibility problems (Playwright + axe-core), shows them with fixes, saves history and compares scans. University SQA project: it must be easy to demo and explain, so keep it small.

@AGENTS.md

`PLAN.md` holds the scope, the phases and the progress. It is the only source of truth for what is done and what is next.

## Every session

**Start**
1. Read `PLAN.md`, then run `git status` and `git log --oneline -5`.
2. If the code and `PLAN.md` disagree, tell me and correct `PLAN.md` first.
3. Tell me in 2 lines: what is done, and what you will do now. Then start on the "Next step" in `PLAN.md`.

**While working**
- Work on one phase only. Do not start tasks from a later phase.
- Tick a task `[x]` in `PLAN.md` right after it works, not at the end of the session. The session can stop at any time.

**Finish a phase**
1. Run `npm run lint`, `npm test` and `npm run build`. Fix anything that fails.
2. Do the phase's "Done when" check for real. Never tick it without running it.
3. Update `PLAN.md`: phase status, the "Current status" block, and one new row in the session log.
4. Commit the code and `PLAN.md` together: `phase N: short description`.
5. Explain to me in simple English what was built and why, plus 2 viva questions with answers.
6. Stop and wait for my "next".

If a session ends in the middle of a phase, still update "Current status" with exactly where to continue, and commit.

## Commands

- `npm run dev`: development server
- `npm run build` then `npm start`: use this for the demo
- `npm test`: Vitest, runs once
- `npm run lint`

## Rules

- Do not add features or packages outside `PLAN.md`. If something seems needed, ask me first and explain why.
- TypeScript strict, no `any`. Keep files small and names clear, because I must explain this code in a viva.
- All scan logic lives in `src/lib/`. Pages and API routes only call it.
- Every error shows a clear message to the user. Never show a stack trace.
- The app itself must be accessible: labels, keyboard use, good contrast. It must pass its own scan.
- Never write "100% accessible" or "fully WCAG compliant" in the UI, report or docs. Automatic tools cannot prove that.
- Never change a test or a demo page only to make a test pass. Find the real cause.

## Known traps (already tested)

- `next.config.ts` must have `serverExternalPackages: ["playwright", "playwright-core", "@axe-core/playwright", "axe-core"]`. Without it, scans fail with `ReferenceError: b is not defined`.
- `AxeBuilder` needs a page made from `browser.newContext()`, not from `browser.newPage()`.
- Always close the browser in a `finally` block.
- Pages that read saved scans need `export const dynamic = "force-dynamic"`, or the build freezes old data.

## Talking to me

Reply in simple English, even if I write in Roman Urdu. Explain technical words in simple words.
