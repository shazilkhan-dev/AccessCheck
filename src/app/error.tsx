"use client";

/** Shown if a page crashes, so the user never sees a stack trace. */
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <>
      <h1 className="text-3xl font-bold">Something went wrong</h1>
      <p className="mt-2">The page could not be shown. Please try again.</p>
      <button type="button" onClick={reset} className="btn-primary mt-4">
        Try again
      </button>
    </>
  );
}
