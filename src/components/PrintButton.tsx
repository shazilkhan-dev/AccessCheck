"use client";

/** Opens the browser's print window, where the user can choose "Save as PDF". */
export default function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="btn-secondary mt-4 print:hidden"
    >
      Download report
    </button>
  );
}
