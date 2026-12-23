import type { Metadata } from "next";
import Link from "next/link";
import DeleteScanButton from "@/components/DeleteScanButton";
import { formatDate } from "@/lib/format";
import { listScans } from "@/lib/storage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "History" };

export default async function HistoryPage() {
  const scans = await listScans();

  return (
    <>
      <h1 className="text-3xl font-bold">History</h1>
      {scans.length === 0 ? (
        <p className="mt-2">
          No saved scans yet.{" "}
          <Link href="/" className="link">
            Scan a page
          </Link>
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {scans.map((scan) => (
            <li
              key={scan.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded border border-slate-400 p-4"
            >
              <div className="min-w-0">
                <Link href={`/scans/${scan.id}`} className="link break-all">
                  {scan.url}
                </Link>
                <p className="text-sm">
                  {formatDate(scan.createdAt)} · Score {scan.score} · Issues:{" "}
                  {scan.issues.length}
                </p>
              </div>
              <DeleteScanButton
                id={scan.id}
                label={`scan of ${scan.url} from ${formatDate(scan.createdAt)}`}
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
