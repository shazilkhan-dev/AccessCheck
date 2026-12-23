import type { Issue, Scan } from "./types";

export interface Comparison {
  scoreChange: number;
  /** Failed before, not any more. */
  fixed: Issue[];
  /** Fails now, did not before. */
  added: Issue[];
  /** Fails in both scans. */
  remaining: Issue[];
}

/** Compares two scans rule by rule (not element by element). */
export function compareScans(before: Scan, after: Scan): Comparison {
  const beforeIds = new Set(before.issues.map((issue) => issue.ruleId));
  const afterIds = new Set(after.issues.map((issue) => issue.ruleId));

  return {
    scoreChange: after.score - before.score,
    fixed: before.issues.filter((issue) => !afterIds.has(issue.ruleId)),
    added: after.issues.filter((issue) => !beforeIds.has(issue.ruleId)),
    remaining: after.issues.filter((issue) => beforeIds.has(issue.ruleId)),
  };
}
