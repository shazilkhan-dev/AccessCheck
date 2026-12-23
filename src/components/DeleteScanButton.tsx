"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface Props {
  id: string;
  /** Says which scan this is, for the question and for screen readers. */
  label: string;
}

export default function DeleteScanButton({ id, label }: Props) {
  const router = useRouter();
  const [error, setError] = useState("");

  async function remove() {
    if (!window.confirm(`Delete this scan?\n\n${label}`)) return;
    setError("");
    try {
      const response = await fetch(`/api/scans/${id}`, { method: "DELETE" });
      // 404 means it is already gone, so the list only needs a refresh.
      if (!response.ok && response.status !== 404) {
        setError("Could not delete the scan. Please try again.");
        return;
      }
      // The button is about to disappear, so keep the keyboard on the page.
      document.getElementById("main")?.focus();
      router.refresh();
    } catch {
      setError(
        "Could not reach the AccessCheck server. Check that it is running.",
      );
    }
  }

  return (
    <div>
      <button type="button" onClick={remove} className="btn-secondary">
        Delete<span className="sr-only"> {label}</span>
      </button>
      {error && (
        <p role="alert" className="mt-1 text-red-900">
          {error}
        </p>
      )}
    </div>
  );
}
