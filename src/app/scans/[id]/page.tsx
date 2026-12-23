import type { Metadata } from "next";
import { notFound } from "next/navigation";
import IssueCard from "@/components/IssueCard";
import IssueList from "@/components/IssueList";
import PrintButton from "@/components/PrintButton";
import ScoreSummary from "@/components/ScoreSummary";
import { formatDate } from "@/lib/format";
import { getScan } from "@/lib/storage";

// Saved scans change, so this page is built again on every visit.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Scan result" };

export default async function ScanPage({ params }: PageProps<"/scans/[id]">) {
  const scan = await getScan((await params).id);
  if (!scan) notFound();

  return (
    <>
      <h1 className="text-3xl font-bold">Scan result</h1>
      <p className="mt-2 break-all">
        <strong>Page:</strong> {scan.url}
      </p>
      <p>
        <strong>Scanned:</strong> {formatDate(scan.createdAt)}
      </p>

      <PrintButton />

      <ScoreSummary scan={scan} />

      <section aria-labelledby="issues-heading" className="mt-8">
        <h2 id="issues-heading" className="text-xl font-semibold">
          Issues ({scan.issues.length})
        </h2>
        {scan.issues.length > 0 ? (
          <IssueList issues={scan.issues} />
        ) : (
          <p className="mt-2">
            The automatic checks found no issues. This does not prove the page
            is accessible: a person still needs to check it.
          </p>
        )}
      </section>

      {scan.manualChecks.length > 0 && (
        <section aria-labelledby="manual-heading" className="mt-8">
          <h2 id="manual-heading" className="text-xl font-semibold">
            Needs manual check ({scan.manualChecks.length})
          </h2>
          <p className="mt-2">
            The tool was not sure about these. A person should check them. They
            are not counted in the score.
          </p>
          <ul className="mt-3 space-y-4">
            {scan.manualChecks.map((issue) => (
              <IssueCard key={issue.ruleId} issue={issue} />
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
