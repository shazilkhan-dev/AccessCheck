import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { scanPage, toScanError } from "../src/lib/scanner";

// These tests open a real browser, so they need more time than normal tests.
const SLOW = 60_000;

function demo(name: string): string {
  return pathToFileURL(path.resolve("public/demo", name)).href;
}

describe("scanPage on the demo pages", () => {
  it(
    "finds exactly the 10 planted mistakes in bad.html",
    async () => {
      const result = await scanPage(demo("bad.html"));
      const found = Object.fromEntries(
        result.issues.map((issue) => [issue.ruleId, issue.severity]),
      );

      expect(found).toEqual({
        "image-alt": "critical",
        label: "critical",
        "select-name": "critical",
        "button-name": "critical",
        "link-name": "serious",
        "color-contrast": "serious",
        "document-title": "serious",
        "html-has-lang": "serious",
        "heading-order": "moderate",
        "meta-viewport": "moderate",
      });
      expect(result.issues).toHaveLength(10);
      expect(result.issues.every((issue) => issue.elements.length === 1)).toBe(
        true,
      );
      expect(result.score).toBe(30);
      expect(
        result.issues.find((issue) => issue.ruleId === "heading-order")?.type,
      ).toBe("best-practice");
    },
    SLOW,
  );

  it.each(["fixed.html", "limits.html"])(
    "finds no issues in %s",
    async (name) => {
      const result = await scanPage(demo(name));

      expect(result.issues).toEqual([]);
      expect(result.score).toBe(100);
    },
    SLOW,
  );
});

describe("scanPage errors", () => {
  // A small local server with one problem per path. /slow never answers.
  let server: Server;
  let base: string;

  beforeAll(async () => {
    server = createServer((request, response) => {
      const send = (status: number, type: string, body: string) =>
        response.writeHead(status, { "content-type": type }).end(body);

      if (request.url === "/missing") send(404, "text/html", "no page");
      if (request.url === "/data") send(200, "application/json", '{"a":1}');
      if (request.url === "/file") send(200, "application/zip", "zip");
      if (request.url === "/hanging-image") {
        send(
          200,
          "text/html",
          `<!DOCTYPE html><html lang="en"><head><title>Test</title></head>
          <body><main><h1>Test</h1><img src="/slow" alt="Map"></main></body></html>`,
        );
      }
    });
    await new Promise<void>((resolve) =>
      server.listen(0, "127.0.0.1", resolve),
    );
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });

  afterAll(() => {
    server.closeAllConnections();
    server.close();
  });

  it(
    "explains a link to a site that does not exist",
    async () => {
      // The correct message depends on whether this computer has internet.
      await expect(scanPage("http://no-such-site.invalid/")).rejects.toThrow(
        /Site not found|No internet connection/,
      );
    },
    SLOW,
  );

  it(
    "explains a timeout",
    async () => {
      await expect(scanPage(`${base}/slow`, 1000)).rejects.toThrow(
        "took too long",
      );
    },
    SLOW,
  );

  it(
    "explains an error page",
    async () => {
      await expect(scanPage(`${base}/missing`)).rejects.toThrow("error 404");
    },
    SLOW,
  );

  it.each(["/data", "/file"])(
    "does not give a score to %s, which is not a web page",
    async (link) => {
      await expect(scanPage(`${base}${link}`)).rejects.toThrow(
        "not a web page",
      );
    },
    SLOW,
  );

  it(
    "still scans a page when one image never finishes loading",
    async () => {
      const result = await scanPage(`${base}/hanging-image`, 3000);

      expect(result.issues).toEqual([]);
    },
    SLOW,
  );
});

describe("toScanError", () => {
  it.each([
    ["net::ERR_NAME_NOT_RESOLVED", "Site not found"],
    ["net::ERR_INTERNET_DISCONNECTED", "No internet connection"],
  ])("explains %s", (browserError, message) => {
    expect(toScanError(new Error(browserError)).message).toContain(message);
  });
});
