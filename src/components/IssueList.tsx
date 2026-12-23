"use client";

import { useState } from "react";
import { SEVERITIES, type Issue, type Severity } from "@/lib/types";
import IssueCard from "./IssueCard";

type Filter = Severity | "all";

export default function IssueList({ issues }: { issues: Issue[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const shown = issues.filter(
    (issue) => filter === "all" || issue.severity === filter,
  );

  return (
    <>
      <fieldset className="mt-3 print:hidden">
        <legend className="font-semibold">Show severity</legend>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-2">
          {(["all", ...SEVERITIES] as const).map((value) => (
            <label key={value} className="flex items-center gap-1 capitalize">
              <input
                type="radio"
                name="severity"
                value={value}
                checked={filter === value}
                onChange={() => setFilter(value)}
                className="size-4"
              />
              {value}
            </label>
          ))}
        </div>
      </fieldset>

      <p role="status" className="mt-3 print:hidden">
        Showing {shown.length} of {issues.length} issues.
      </p>
      <ul className="mt-3 space-y-4">
        {/* Hidden issues are still printed, so the report is always complete. */}
        {issues.map((issue) => (
          <IssueCard
            key={issue.ruleId}
            issue={issue}
            className={shown.includes(issue) ? "" : "hidden print:list-item"}
          />
        ))}
      </ul>
    </>
  );
}
