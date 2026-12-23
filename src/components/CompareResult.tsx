import { compareScans } from "@/lib/compare";
import { formatDate } from "@/lib/format";
import type { Issue, Scan } from "@/lib/types";
import SeverityBadge from "./SeverityBadge";

interface Props {
  before: Scan;
  after: Scan;
}

export default function CompareResult({ before, after }: Props) {
  const { scoreChange, fixed, added, remaining } = compareScans(before, after);
  const change = scoreChange > 0 ? `+${scoreChange}` : `${scoreChange}`;

  return (
    <section aria-labelledby="result-heading" className="mt-8">
      <h2 id="result-heading" className="text-xl font-semibold">
        Result
      </h2>
      <p className="mt-2 break-all">
        <strong>Before:</strong> {before.url} ({formatDate(before.createdAt)})
      </p>
      <p className="break-all">
        <strong>After:</strong> {after.url} ({formatDate(after.createdAt)})
      </p>
      {before.url !== after.url && (
        <p className="mt-1 text-sm">
          Note: these two scans have different links.
        </p>
      )}
      <p className="mt-2 text-lg">
        Score: <strong>{before.score}</strong> to <strong>{after.score}</strong>{" "}
        (change: {change})
      </p>
      <RuleList title="Fixed" issues={fixed} />
      <RuleList title="New" issues={added} />
      <RuleList title="Remaining" issues={remaining} />
    </section>
  );
}

function RuleList({ title, issues }: { title: string; issues: Issue[] }) {
  return (
    <>
      <h3 className="mt-4 text-lg font-semibold">
        {title} ({issues.length})
      </h3>
      {issues.length === 0 ? (
        <p>None.</p>
      ) : (
        <ul className="mt-2 space-y-2">
          {issues.map((issue) => (
            <li key={issue.ruleId} className="flex flex-wrap items-center gap-2">
              <SeverityBadge severity={issue.severity} />
              <span>{issue.title}</span>
              <code className="text-sm">{issue.ruleId}</code>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
