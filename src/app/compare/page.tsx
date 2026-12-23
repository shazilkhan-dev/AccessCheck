import type { Metadata } from "next";
import CompareForm from "@/components/CompareForm";
import CompareResult from "@/components/CompareResult";
import { listScans } from "@/lib/storage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Compare" };

export default async function ComparePage({
  searchParams,
}: PageProps<"/compare">) {
  const query = await searchParams;
  const scans = await listScans();
  const before = scans.find((scan) => scan.id === query.before);
  const after = scans.find((scan) => scan.id === query.after);
  const chosen = query.before !== undefined || query.after !== undefined;

  return (
    <>
      <h1 className="text-3xl font-bold">Compare two scans</h1>
      {scans.length < 2 ? (
        <p className="mt-2">You need at least two saved scans to compare.</p>
      ) : (
        <>
          {/* Start with the two newest scans selected. */}
          <CompareForm
            scans={scans}
            beforeId={before?.id ?? scans[1].id}
            afterId={after?.id ?? scans[0].id}
          />
          {chosen && (!before || !after) && (
            <p role="alert" className="mt-4 text-red-900">
              One of these scans no longer exists. Pick two scans again.
            </p>
          )}
          {before && after && before.id === after.id && (
            <p role="alert" className="mt-4 text-red-900">
              You picked the same scan twice. Pick two different scans.
            </p>
          )}
          {before && after && before.id !== after.id && (
            <CompareResult before={before} after={after} />
          )}
        </>
      )}
    </>
  );
}
