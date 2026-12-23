import { PENALTY } from "@/lib/score";
import { SEVERITIES, type Scan } from "@/lib/types";
import SeverityBadge from "./SeverityBadge";

export default function ScoreSummary({ scan }: { scan: Scan }) {
  return (
    <section aria-labelledby="score-heading" className="mt-6">
      <h2 id="score-heading" className="text-xl font-semibold">
        Score
      </h2>
      <p className="mt-1">
        <strong className="text-5xl">{scan.score}</strong> out of 100
      </p>

      <ul className="mt-3 flex flex-wrap gap-3">
        {SEVERITIES.map((severity) => (
          <li
            key={severity}
            className="flex items-center gap-2 rounded border border-slate-400 px-3 py-2"
          >
            <SeverityBadge severity={severity} />
            <strong>
              {scan.issues.filter((i) => i.severity === severity).length}
            </strong>
          </li>
        ))}
      </ul>

      <p className="mt-3 text-sm text-slate-700">
        This score is our own formula, not an official standard. It starts at
        100 and subtracts once for each failed rule:{" "}
        {SEVERITIES.map((s) => `${s} ${PENALTY[s]}`).join(", ")}. A score of 100
        does not mean the site is fully accessible.
      </p>
    </section>
  );
}
