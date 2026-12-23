"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";

const DEMO_PAGES = [
  { file: "bad.html", label: "Page with mistakes" },
  { file: "fixed.html", label: "Fixed page" },
  { file: "limits.html", label: "Limits page" },
];

export default function ScanForm() {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [scanning, setScanning] = useState(false);

  // After an error, put the keyboard back on the link box.
  useEffect(() => {
    if (error) input.current?.focus();
  }, [error]);

  async function scan(target: string) {
    setError("");
    setScanning(true);
    try {
      const response = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: target }),
      });
      const data: { id?: string; error?: string } = await response.json();
      if (response.ok && data.id) {
        router.push(`/scans/${data.id}`);
        return;
      }
      setError(data.error ?? "The scan failed. Please try again.");
    } catch {
      setError(
        "Could not reach the AccessCheck server. Check that it is running.",
      );
    }
    setScanning(false);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    scan(url);
  }

  function scanDemo(file: string) {
    const target = `${window.location.origin}/demo/${file}`;
    setUrl(target);
    scan(target);
  }

  return (
    <>
      <form onSubmit={handleSubmit} noValidate className="mt-6">
        <label htmlFor="url" className="block font-semibold">
          Website link
        </label>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <input
            ref={input}
            id="url"
            type="text"
            inputMode="url"
            autoComplete="url"
            placeholder="https://example.com"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "scan-error" : undefined}
            className="min-w-0 flex-1 rounded border border-slate-500 px-3 py-2"
          />
          <button type="submit" disabled={scanning} className="btn-primary">
            {scanning ? "Scanning…" : "Scan"}
          </button>
        </div>
      </form>

      <p role="status" className="mt-3">
        {scanning && "Scanning the page. This can take up to 30 seconds."}
      </p>
      {error && (
        <p
          id="scan-error"
          role="alert"
          className="mt-1 rounded border border-red-800 bg-red-50 p-3 text-red-900"
        >
          {error}
        </p>
      )}

      <section aria-labelledby="demo-heading" className="mt-8">
        <h2 id="demo-heading" className="text-xl font-semibold">
          Try a demo page
        </h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {DEMO_PAGES.map((page) => (
            <li key={page.file}>
              <button
                type="button"
                disabled={scanning}
                onClick={() => scanDemo(page.file)}
                className="btn-secondary"
              >
                {page.label}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
