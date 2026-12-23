import { formatDate } from "@/lib/format";
import type { Scan } from "@/lib/types";

interface Props {
  scans: Scan[];
  beforeId: string;
  afterId: string;
}

/** A normal GET form: the chosen ids go into the page link. */
export default function CompareForm({ scans, beforeId, afterId }: Props) {
  const fields = [
    { name: "before", label: "First scan (before)", value: beforeId },
    { name: "after", label: "Second scan (after)", value: afterId },
  ];

  return (
    <form action="/compare" method="get" className="mt-4 space-y-3">
      {fields.map((field) => (
        <div key={field.name}>
          <label htmlFor={field.name} className="block font-semibold">
            {field.label}
          </label>
          <select
            // A new key makes the list show the new choice after a page change.
            key={field.value}
            id={field.name}
            name={field.name}
            defaultValue={field.value}
            className="mt-1 w-full rounded border border-slate-500 px-3 py-2"
          >
            {scans.map((scan) => (
              <option key={scan.id} value={scan.id}>
                {formatDate(scan.createdAt)} · score {scan.score} · {scan.url}
              </option>
            ))}
          </select>
        </div>
      ))}
      <button type="submit" className="btn-primary">
        Compare
      </button>
    </form>
  );
}
