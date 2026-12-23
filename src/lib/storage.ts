import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Scan, ScanResult } from "./types";

/** Only ids made by randomUUID are accepted, so a link cannot reach other files. */
const ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** One JSON file per scan. Tests set SCANS_DIR so they do not touch real data. */
function scansDir(): string {
  return process.env.SCANS_DIR ?? path.join(process.cwd(), "data", "scans");
}

function scanFile(id: string): string {
  return path.join(scansDir(), `${id}.json`);
}

export async function saveScan(result: ScanResult): Promise<Scan> {
  const scan: Scan = {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    ...result,
  };
  await mkdir(scansDir(), { recursive: true });
  await writeFile(scanFile(scan.id), JSON.stringify(scan, null, 2), "utf8");
  return scan;
}

/** Returns null when the id is wrong or the file is missing or damaged. */
export async function getScan(id: string): Promise<Scan | null> {
  if (!ID_PATTERN.test(id)) return null;
  try {
    return JSON.parse(await readFile(scanFile(id), "utf8")) as Scan;
  } catch {
    return null;
  }
}
