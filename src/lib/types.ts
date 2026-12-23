export type Severity = "critical" | "serious" | "moderate" | "minor";

/** Worst first. Used for sorting and for showing counts. */
export const SEVERITIES: readonly Severity[] = [
  "critical",
  "serious",
  "moderate",
  "minor",
];

export interface IssueElement {
  selector: string;
  html: string;
  fix: string;
}

export interface Issue {
  ruleId: string;
  title: string;
  description: string;
  helpUrl: string;
  severity: Severity;
  /** "best-practice" is advice. It is not a WCAG failure. */
  type: "wcag" | "best-practice";
  elements: IssueElement[];
}

/** What the scanner finds on a page. */
export interface ScanResult {
  url: string;
  score: number;
  issues: Issue[];
  /** axe calls these "incomplete": it was not sure. Never counted in the score. */
  manualChecks: Issue[];
}

/** A saved scan. */
export interface Scan extends ScanResult {
  id: string;
  createdAt: string;
}
