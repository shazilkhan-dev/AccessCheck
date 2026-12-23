import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { deleteScan, getScan, listScans, saveScan } from "../src/lib/storage";

const result = {
  url: "http://localhost:3000/demo/fixed.html",
  score: 100,
  issues: [],
  manualChecks: [],
};

// Each test gets its own empty folder, so real saved scans are never touched.
let dir: string;

beforeEach(async () => {
  dir = await mkdtemp(path.join(tmpdir(), "accesscheck-"));
  vi.stubEnv("SCANS_DIR", path.join(dir, "scans"));
});

afterEach(async () => {
  vi.unstubAllEnvs();
  vi.useRealTimers();
  await rm(dir, { recursive: true, force: true });
});

describe("storage", () => {
  it("saves a scan and reads it back", async () => {
    const saved = await saveScan(result);

    expect(saved).toMatchObject(result);
    expect(await getScan(saved.id)).toEqual(saved);
  });

  it("lists no scans before anything is saved", async () => {
    expect(await listScans()).toEqual([]);
  });

  it("lists scans with the newest first", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-01-01T10:00:00Z"));
    const older = await saveScan(result);
    vi.setSystemTime(new Date("2026-01-02T10:00:00Z"));
    const newer = await saveScan(result);

    expect((await listScans()).map((scan) => scan.id)).toEqual([
      newer.id,
      older.id,
    ]);
  });

  it("deletes a scan once", async () => {
    const saved = await saveScan(result);

    expect(await deleteScan(saved.id)).toBe(true);
    expect(await getScan(saved.id)).toBeNull();
    expect(await deleteScan(saved.id)).toBe(false);
  });

  it("skips a damaged file", async () => {
    const saved = await saveScan(result);
    const broken = "00000000-0000-0000-0000-000000000000";
    await writeFile(path.join(dir, "scans", `${broken}.json`), "{ broken");

    expect((await listScans()).map((scan) => scan.id)).toEqual([saved.id]);
    expect(await getScan(broken)).toBeNull();
  });

  it("does not accept ids that could reach other files", async () => {
    await writeFile(path.join(dir, "secret.json"), "{}");

    expect(await getScan("../secret")).toBeNull();
    expect(await deleteScan("../secret")).toBe(false);
  });
});
