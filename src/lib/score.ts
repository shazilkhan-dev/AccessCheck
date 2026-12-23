import type { Issue, Severity } from "./types";

/** Points lost for each failed rule. This is our own formula, not a standard. */
export const PENALTY: Record<Severity, number> = {
  critical: 10,
  serious: 6,
  moderate: 3,
  minor: 1,
};

/**
 * Starts at 100 and subtracts once for each failed rule (not for each element).
 * The lowest score is 0.
 */
export function calculateScore(issues: Pick<Issue, "severity">[]): number {
  const lost = issues.reduce((sum, issue) => sum + PENALTY[issue.severity], 0);
  return Math.max(0, 100 - lost);
}
