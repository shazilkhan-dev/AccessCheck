import type { Severity } from "@/lib/types";

// The word is always shown, so colour is never the only signal.
const STYLES: Record<Severity, string> = {
  critical: "bg-red-800 text-white",
  serious: "bg-orange-800 text-white",
  moderate: "bg-yellow-200 text-yellow-950",
  minor: "bg-slate-200 text-slate-900",
};

export default function SeverityBadge({ severity }: { severity: Severity }) {
  return (
    <span
      className={`rounded px-2 py-0.5 text-sm font-semibold capitalize ${STYLES[severity]}`}
    >
      {severity}
    </span>
  );
}
