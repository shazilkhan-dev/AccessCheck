import AxeBuilder from "@axe-core/playwright";
import {
  chromium,
  errors,
  type Browser,
  type Page,
  type Response,
} from "playwright";
import { calculateScore } from "./score";
import { SEVERITIES, type Issue, type ScanResult } from "./types";

const RULE_TAGS = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
  "best-practice",
];

const NOT_A_PAGE = "This link is not a web page. Enter a link to a page.";

/** An error whose message is safe to show to the user. */
export class ScanError extends Error {}

type AxeResult = Awaited<ReturnType<AxeBuilder["analyze"]>>["violations"][number];

/**
 * Opens the page in a hidden browser and runs the axe-core rules on it.
 * The link is not checked here: call validateUrl first.
 */
export async function scanPage(
  url: string,
  timeoutMs = 30_000,
): Promise<ScanResult> {
  const browser = await openBrowser();
  try {
    // AxeBuilder needs a page that comes from a context.
    const context = await browser.newContext();
    const page = await context.newPage();

    const response = await page.goto(url, {
      timeout: timeoutMs,
      waitUntil: "domcontentloaded",
    });
    if (response) checkResponse(response);
    await waitForRest(page, timeoutMs);

    const analysis = new AxeBuilder({ page }).withTags(RULE_TAGS).analyze();
    const results = await withTimeout(analysis, timeoutMs);

    const issues = toIssues(results.violations);
    return {
      url,
      score: calculateScore(issues),
      issues,
      manualChecks: toIssues(results.incomplete),
    };
  } catch (error) {
    throw toScanError(error);
  } finally {
    await browser.close();
  }
}

async function openBrowser(): Promise<Browser> {
  try {
    return await chromium.launch();
  } catch (error) {
    console.error(error);
    throw new ScanError(
      "The scan browser could not start. Run: npx playwright install chromium",
    );
  }
}

/** Stops early if the link gave an error or something that is not a web page. */
function checkResponse(response: Response): void {
  if (response.status() >= 400) {
    throw new ScanError(
      `The page answered with error ${response.status()}. Check the link.`,
    );
  }
  const type = response.headers()["content-type"] ?? "";
  if (type && !/html/i.test(type)) throw new ScanError(NOT_A_PAGE);
}

/**
 * Gives images and JavaScript a short time to finish. A slow advert or tracker
 * must not fail the whole scan, so running out of time here is not an error.
 */
async function waitForRest(page: Page, timeoutMs: number): Promise<void> {
  const ignore = () => {};
  await page
    .waitForLoadState("load", { timeout: Math.min(timeoutMs, 10_000) })
    .catch(ignore);
  await page
    .waitForLoadState("networkidle", { timeout: 3000 })
    .catch(ignore);
}

/** Changes axe results into our own shape, worst severity first. */
function toIssues(results: AxeResult[]): Issue[] {
  return results
    .map(
      (result): Issue => ({
        ruleId: result.id,
        title: result.help,
        description: result.description,
        helpUrl: result.helpUrl,
        severity: result.impact ?? "minor",
        type: result.tags.includes("best-practice") ? "best-practice" : "wcag",
        elements: result.nodes.map((node) => ({
          selector: node.target.flat().join(" "),
          html: node.html,
          fix: node.failureSummary ?? "",
        })),
      }),
    )
    .sort(
      (a, b) =>
        SEVERITIES.indexOf(a.severity) - SEVERITIES.indexOf(b.severity),
    );
}

/** Stops waiting if a page is so busy that the check never finishes. */
async function withTimeout<T>(work: Promise<T>, ms: number): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  const limit = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new errors.TimeoutError("timeout")), ms);
  });
  try {
    return await Promise.race([work, limit]);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Turns technical browser errors into messages a user understands.
 * Exported so the tests can check each message without a network.
 */
export function toScanError(error: unknown): ScanError {
  if (error instanceof ScanError) return error;

  if (error instanceof errors.TimeoutError) {
    return new ScanError("The page took too long to load. Try again later.");
  }

  const message = error instanceof Error ? error.message : String(error);
  if (message.includes("ERR_NAME_NOT_RESOLVED")) {
    return new ScanError("Site not found. Check the spelling of the link.");
  }
  if (message.includes("ERR_CONNECTION_REFUSED")) {
    return new ScanError(
      "Could not connect to the site. It may be down or the link is wrong.",
    );
  }
  // A link to a file starts a download instead of opening a page.
  if (message.includes("Download is starting")) {
    return new ScanError(NOT_A_PAGE);
  }
  if (message.includes("ERR_INTERNET_DISCONNECTED")) {
    return new ScanError("No internet connection.");
  }

  console.error(error);
  return new ScanError("The page could not be scanned.");
}
