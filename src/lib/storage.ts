import { createHash, randomUUID } from "node:crypto";
import { readFile, open, rename, rm, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { getStore } from "@netlify/blobs";
import bundledWorks from "@/data/works.json";
import bundledVehicles from "@/data/vehicles.json";

export class CatalogConflict extends Error {
  constructor() { super("Каталог изменился. Обновите список перед сохранением."); }
}

function digest(text: string) {
  return createHash("sha256").update(text).digest("hex");
}

function netlify() {
  return process.env.NETLIFY || process.env.NETLIFY_DEV || process.env.NETLIFY_SITE_ID ||
    process.env.NETLIFY_FUNCTION_NAME || process.env.AWS_LAMBDA_FUNCTION_NAME;
}

function catalogStore() {
  return getStore({
    name: "britline-jlr-data", consistency: "strong",
    async fetch(input, init) {
      const result = await fetch(input, init);
      if (init?.method?.toUpperCase() === "PUT" && !result.ok && result.status !== 412) {
        throw new Error(`Catalog write failed (${result.status})`);
      }
      return result;
    },
  });
}

async function readFileVersion(path: string) {
  try {
    const raw = await readFile(path, "utf8");
    return { data: JSON.parse(raw) as unknown, version: digest(raw) };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

// Only confirmed absence permits initialisation. Never substitute an empty catalog on errors.
async function readVersion(key: string, path: string) {
  if (!netlify()) return readFileVersion(path);
  const entry = await catalogStore().getWithMetadata(key, { type: "json", consistency: "strong" });
  if (!entry) return null;
  if (!entry.etag) throw new Error("Missing catalog version");
  return { data: entry.data as unknown, version: entry.etag };
}

// These two catalogs predate Blobs. Their checked-in records are the initial
// version only until an administrator writes a blob (including an empty array).
function initialData(key: string) {
  if (key === "works") return structuredClone(bundledWorks);
  if (key === "vehicles") return structuredClone(bundledVehicles);
  return null;
}

export async function getStorageData<T = unknown>(key: string, fallbackPath: string) {
  const snapshot = await readVersion(key, join(process.cwd(), "src/data", basename(fallbackPath)));
  return (snapshot ? snapshot.data : initialData(key)) as T | null;
}

export async function readCatalog<T>(
  key: string, fallbackPath: string, initial: () => T, request?: Request,
) {
  const path = join(process.cwd(), "src/data", basename(fallbackPath));
  const snapshot = await readVersion(key, path);
  const data = snapshot ? snapshot.data : initialData(key) ?? initial();
  if (key === "services" ? (!data || typeof data !== "object" || Array.isArray(data)) : !Array.isArray(data)) {
    throw new Error("Invalid catalog structure");
  }
  const revision = snapshot ? digest(snapshot.version) : digest("initial:" + JSON.stringify(data));
  const expected = request?.headers.get("X-Catalog-Revision");
  if (expected && revision !== expected) throw new CatalogConflict();
  const headers = { "X-Catalog-Revision": revision, "Cache-Control": "private, no-store" };
  const backup = snapshot && netlify() ? JSON.stringify(snapshot.data) : null;

  async function save(updated: T) {
    const json = JSON.stringify(updated, null, 2);
    if (netlify()) {
      const store = catalogStore();
      if (backup) {
        await store.set(`catalog-history/${key}/${revision}`, backup, { onlyIfNew: true });
      }
      const result = await store.set(key, json, snapshot
        ? { onlyIfMatch: snapshot.version } : { onlyIfNew: true });
      if (!result.modified) throw new CatalogConflict();
      return;
    }
    const lockPath = path + ".lock";
    const lock = await open(lockPath, "wx").catch((error) => {
      if (error.code === "EEXIST") throw new CatalogConflict();
      throw error;
    });
    const temp = path + "." + randomUUID() + ".tmp";
    try {
      if ((await readFileVersion(path))?.version !== snapshot?.version) throw new CatalogConflict();
      await writeFile(temp, json);
      await rename(temp, path);
    } finally {
      await lock.close();
      await Promise.all([rm(temp, { force: true }), rm(lockPath, { force: true })]);
    }
  }

  return { data: data as T, headers, save };
}

export function catalogError(error: unknown) {
  const conflict = error instanceof CatalogConflict;
  if (!conflict) console.error("Catalog operation failed", error instanceof Error ? error.name : "Unknown");
  return Response.json({ error: conflict ? error.message : "Не удалось прочитать или сохранить каталог. Повторите позже." },
    { status: conflict ? 409 : 503, headers: { "Cache-Control": "no-store" } });
}
