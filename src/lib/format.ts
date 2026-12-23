/** Example: "23 Dec 2026, 14:05" (the laptop's own time). */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}
