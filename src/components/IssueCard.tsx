import type { Issue } from "@/lib/types";
import SeverityBadge from "./SeverityBadge";

interface Props {
  issue: Issue;
  className?: string;
}

export default function IssueCard({ issue, className = "" }: Props) {
  return (
    <li
      className={`rounded border border-slate-400 p-4 print:break-inside-avoid ${className}`}
    >
      <p className="flex break-after-avoid flex-wrap items-center gap-2">
        <SeverityBadge severity={issue.severity} />
        <span className="rounded border border-slate-500 px-2 py-0.5 text-sm">
          {issue.type === "wcag" ? "WCAG" : "Best practice"}
        </span>
        <code className="text-sm">{issue.ruleId}</code>
      </p>
      <h3 className="mt-2 break-after-avoid text-lg font-semibold">{issue.title}</h3>
      <p className="mt-1">
        <strong>Why:</strong> {issue.description}
      </p>
      <p className="mt-1">
        <a href={issue.helpUrl} className="link print-url">
          Learn more<span className="sr-only"> about {issue.ruleId}</span>
        </a>
      </p>
      <ul className="mt-3 space-y-3">
        {issue.elements.map((element, index) => (
          <li key={index} className="break-inside-avoid rounded bg-slate-100 p-3 text-sm">
            <p className="break-all">
              <strong>Element:</strong> <code>{element.selector}</code>
            </p>
            <pre className="mt-1 break-all whitespace-pre-wrap">
              <code>{element.html}</code>
            </pre>
            <p className="mt-2 whitespace-pre-line">{element.fix}</p>
          </li>
        ))}
      </ul>
    </li>
  );
}
