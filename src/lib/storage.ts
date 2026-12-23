import { randomUUID } from "node:crypto";
import {
  mkdir,
  readdir,
  readFile,
  unlink,
  writeFile,
} from "node:fs/promises";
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

/** All saved scans, newest first. Damaged files are skipped. */
export async function listScans(): Promise<Scan[]> {
  let files: string[];
  try {
    // The comment stops the build from bundling the whole project for this.
    files = await readdir(/*turbopackIgnore: true*/ scansDir());
  } catch (error) {
    // No folder yet means nothing has been saved.
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
  const scans = await Promise.all(
    files
      .filter((file) => file.endsWith(".json"))
      .map((file) => getScan(path.basename(file, ".json"))),
  );
  return scans
    .filter((scan): scan is Scan => scan !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Returns false if there was no such scan. */
export async function deleteScan(id: string): Promise<boolean> {
  if (!ID_PATTERN.test(id)) return false;
  try {
    await unlink(scanFile(id));
    return true;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return false;
    throw error;
  }
}
