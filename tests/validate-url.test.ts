import { describe, expect, it } from "vitest";
import { validateUrl } from "../src/lib/validate-url";

describe("validateUrl", () => {
  it.each([
    "https://example.com",
    "http://localhost:3000/demo/bad.html",
    "  https://example.com/page  ",
  ])("accepts %j", (input) => {
    expect(validateUrl(input).ok).toBe(true);
  });

  it.each([
    ["", "Enter a website link."],
    ["   ", "Enter a website link."],
    ["not a link", "This is not a valid link. Example: https://example.com"],
    ["example.com", "This is not a valid link. Example: https://example.com"],
    ["ftp://example.com", "The link must start with http:// or https://"],
    ["file:///etc/passwd", "The link must start with http:// or https://"],
    ["javascript:alert(1)", "The link must start with http:// or https://"],
  ])("rejects %j", (input, message) => {
    expect(validateUrl(input)).toEqual({ ok: false, message });
  });
});
