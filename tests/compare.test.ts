import { describe, expect, it } from "vitest";
import { compareScans } from "../src/lib/compare";
import type { Issue, Scan } from "../src/lib/types";

function scan(score: number, ruleIds: string[]): Scan {
  const issues = ruleIds.map(
    (ruleId): Issue => ({
      ruleId,
      title: ruleId,
      description: "",
      helpUrl: "",
      severity: "minor",
      type: "wcag",
      elements: [],
    }),
  );
  return {
    id: "test",
    createdAt: "2026-01-01T00:00:00Z",
    url: "http://localhost",
    score,
    issues,
    manualChecks: [],
  };
}

const ids = (issues: Issue[]) => issues.map((issue) => issue.ruleId);

describe("compareScans", () => {
  it("splits rules into fixed, new and remaining", () => {
    const result = compareScans(
      scan(80, ["label", "image-alt"]),
      scan(90, ["label", "link-name"]),
    );

    expect(ids(result.fixed)).toEqual(["image-alt"]);
    expect(ids(result.added)).toEqual(["link-name"]);
    expect(ids(result.remaining)).toEqual(["label"]);
    expect(result.scoreChange).toBe(10);
  });

  it("shows everything as fixed when the new scan is clean", () => {
    const result = compareScans(scan(90, ["label"]), scan(100, []));

    expect(ids(result.fixed)).toEqual(["label"]);
    expect(result.added).toEqual([]);
    expect(result.remaining).toEqual([]);
  });

  it("gives a negative change when the page got worse", () => {
    const result = compareScans(scan(100, []), scan(90, ["label"]));

    expect(result.scoreChange).toBe(-10);
    expect(ids(result.added)).toEqual(["label"]);
  });
});
