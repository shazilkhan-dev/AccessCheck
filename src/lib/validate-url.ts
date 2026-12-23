export type UrlCheck =
  | { ok: true; url: string }
  | { ok: false; message: string };

/**
 * Accepts only http and https links. Localhost is allowed for the demo pages,
 * which is safe only because the app runs on our own laptop.
 */
export function validateUrl(input: string): UrlCheck {
  const text = input.trim();
  if (!text) {
    return { ok: false, message: "Enter a website link." };
  }

  let parsed: URL;
  try {
    parsed = new URL(text);
  } catch {
    return {
      ok: false,
      message: "This is not a valid link. Example: https://example.com",
    };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return {
      ok: false,
      message: "The link must start with http:// or https://",
    };
  }

  return { ok: true, url: parsed.href };
}
