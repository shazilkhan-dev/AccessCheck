import { ScanError, scanPage } from "@/lib/scanner";
import { saveScan } from "@/lib/storage";
import { validateUrl } from "@/lib/validate-url";

function fail(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

/** POST { "url": "..." } scans the page, saves the result and returns its id. */
export async function POST(request: Request) {
  // Asking for JSON stops other websites from silently starting scans on this
  // laptop: the browser will not let them send this content type.
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return fail("The request must be JSON.", 415);
  }

  const body: unknown = await request.json().catch(() => null);
  const input =
    typeof body === "object" && body !== null && "url" in body
      ? String(body.url)
      : "";
  const check = validateUrl(input);
  if (!check.ok) return fail(check.message, 400);

  try {
    const scan = await saveScan(await scanPage(check.url));
    return Response.json({ id: scan.id }, { status: 201 });
  } catch (error) {
    if (error instanceof ScanError) return fail(error.message, 422);
    console.error(error);
    return fail("Something went wrong while scanning. Please try again.", 500);
  }
}
