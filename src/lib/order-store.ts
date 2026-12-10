import { createHash, randomUUID } from "node:crypto";
import { mkdir, open, readFile, readdir, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout } from "node:timers/promises";
import { getStore } from "@netlify/blobs";

export const orderStatuses = ["pending", "reviewed", "contacted", "completed", "cancelled"] as const;
export type OrderStatus = (typeof orderStatuses)[number];

type Vehicle = { brand: string; model: string; year: string };
type OrderItem = Vehicle & { id: string; title: string; price: string; image: string };

export type Order = {
  id: string;
  customerName: string;
  contact: string;
  vehicleVIN: string;
  vehicleModel?: string;
  comment?: string;
  vehicle: Vehicle;
  items: OrderItem[];
  total: string;
  status?: OrderStatus;
  type?: string;
  createdAt: string;
  updatedAt?: string;
};

type ActiveOrder = { order: Order; fingerprint?: string; telegramMessageId?: number };
type StoredOrder = ActiveOrder | { deleted: true };
type VersionedOrder = { value: StoredOrder; version: string };
type OrderStorage = {
  readLegacy: () => Promise<Order[]>;
  listIds: () => Promise<string[]>;
  read: (id: string) => Promise<VersionedOrder | null>;
  write: (id: string, data: StoredOrder, expectedVersion?: string) => Promise<boolean>;
};

const prefix = "orders-v2/";
const maxWriteAttempts = 5;

function parseLegacy(data: unknown): Order[] {
  if (!Array.isArray(data) || data.some((entry) => !entry || typeof entry.id !== "string")) {
    throw new Error("Invalid legacy orders data");
  }
  return data;
}

function netlifyStorage(): OrderStorage {
  const store = getStore({
    name: "britline-jlr-data",
    consistency: "strong",
    async fetch(input, init) {
      const response = await fetch(input, init);
      // The SDK's conditional set result only distinguishes HTTP 412.
      if (init?.method === "put" && !response.ok && response.status !== 412) {
        throw new Error(`Order store rejected the write (HTTP ${response.status})`);
      }
      return response;
    },
  });

  return {
    async readLegacy() {
      const entry = await store.getWithMetadata("orders", { type: "json", consistency: "strong" });
      return entry ? parseLegacy(entry.data) : [];
    },
    async listIds() {
      const { blobs } = await store.list({ prefix });
      return blobs.map(({ key }) => key.slice(prefix.length));
    },
    async read(id) {
      const entry = await store.getWithMetadata(prefix + id, { type: "json", consistency: "strong" });
      if (!entry) return null;
      if (!entry.etag) throw new Error("Missing order blob ETag");
      return { value: entry.data, version: entry.etag };
    },
    async write(id, data, expectedVersion) {
      const options = expectedVersion ? { onlyIfMatch: expectedVersion } : { onlyIfNew: true };
      // setJSON in @netlify/blobs 10.4.1 does not forward the conditional headers.
      const { modified } = await store.set(prefix + id, JSON.stringify(data), options);
      return modified;
    },
  };
}

function isMissingFile(error: unknown) {
  return (error as NodeJS.ErrnoException).code === "ENOENT";
}

async function readOptionalFile(path: string) {
  try {
    return await readFile(path, "utf8");
  } catch (error) {
    if (isMissingFile(error)) return null;
    throw error;
  }
}

function localStorage(): OrderStorage {
  const directory = join(process.cwd(), ".local-orders");
  const legacyPath = join(process.cwd(), "src/data/orders.json");
  const filename = (id: string) => join(directory, `${Buffer.from(id).toString("base64url")}.json`);

  async function read(id: string): Promise<VersionedOrder | null> {
    const content = await readOptionalFile(filename(id));
    return content === null ? null : {
      value: JSON.parse(content),
      version: createHash("sha256").update(content).digest("hex"),
    };
  }

  return {
    async readLegacy() {
      const data = await readOptionalFile(legacyPath);
      return data === null ? [] : parseLegacy(JSON.parse(data));
    },
    async listIds() {
      try {
        const files = await readdir(directory);
        return files.filter((file) => file.endsWith(".json"))
          .map((file) => Buffer.from(file.slice(0, -5), "base64url").toString("utf8"));
      } catch (error) {
        if (isMissingFile(error)) return [];
        throw error;
      }
    },
    read,
    async write(id, data, expectedVersion) {
      await mkdir(directory, { recursive: true, mode: 0o700 });
      const path = filename(id);
      const lockPath = `${path}.lock`;
      const temporaryPath = `${path}.${randomUUID()}.tmp`;
      const deadline = Date.now() + 2000;

      // Serialize local writes to a single order even across development server processes.
      for (;;) {
        try {
          const lock = await open(lockPath, "wx", 0o600);
          await lock.close();
          break;
        } catch (error) {
          if ((error as NodeJS.ErrnoException).code !== "EEXIST" || Date.now() >= deadline) throw error;
          await setTimeout(20);
        }
      }

      try {
        const existing = await read(id);
        if (existing?.version !== expectedVersion) return false;

        await writeFile(temporaryPath, JSON.stringify(data), { mode: 0o600 });
        await rename(temporaryPath, path);
        return true;
      } finally {
        await Promise.all([rm(temporaryPath, { force: true }), rm(lockPath, { force: true })]);
      }
    },
  };
}

function storage() {
  const netlifyRuntime = process.env.NETLIFY === "true" || process.env.NETLIFY_DEV
    || process.env.NETLIFY_SITE_ID || process.env.NETLIFY_FUNCTION_NAME || process.env.AWS_LAMBDA_FUNCTION_NAME;
  return netlifyRuntime ? netlifyStorage() : localStorage();
}

export async function listOrders(): Promise<Order[]> {
  const db = storage();
  const [legacy, ids] = await Promise.all([db.readLegacy(), db.listIds()]);
  const orders = new Map(legacy.map((order) => [order.id, order]));

  // Avoid issuing an unbounded number of reads as the number of orders grows.
  for (let offset = 0; offset < ids.length; offset += 25) {
    const batch = ids.slice(offset, offset + 25);
    const entries = await Promise.all(batch.map((id) => db.read(id)));
    for (const [index, entry] of entries.entries()) {
      if (!entry) continue;
      if ("deleted" in entry.value) orders.delete(batch[index]);
      else orders.set(batch[index], entry.value.order);
    }
  }

  return [...orders.values()].sort((left, right) =>
    String(left.createdAt ?? "").localeCompare(String(right.createdAt ?? ""))
  );
}

export async function createOrder(order: Order, fingerprint?: string) {
  const db = storage();
  const data = { order, fingerprint };

  if (await db.write(order.id, data)) return { created: true, data } as const;

  const entry = await db.read(order.id);
  return { created: false, data: entry?.value } as const;
}

async function changeOrder(
  id: string,
  apply: (current: ActiveOrder) => StoredOrder,
  includeLegacy: boolean,
): Promise<boolean> {
  const db = storage();

  for (let attempt = 0; attempt < maxWriteAttempts; attempt++) {
    const current = await db.read(id);
    if (current) {
      if ("deleted" in current.value) return false;
      if (await db.write(id, apply(current.value), current.version)) return true;
      continue;
    }
    if (!includeLegacy) return false;
    const legacy = (await db.readLegacy()).find((order) => order.id === id);
    if (!legacy) return false;
    if (await db.write(id, apply({ order: legacy }))) return true;
  }

  throw new Error("Order changed during update");
}

export function changeOrderStatus(id: string, status: OrderStatus) {
  return changeOrder(id, (current) => ({
    ...current,
    order: { ...current.order, status, updatedAt: new Date().toISOString() },
  }), true);
}

export function deleteOrder(id: string) {
  // A tombstone prevents a deleted legacy order from reappearing and contains no customer details.
  return changeOrder(id, () => ({ deleted: true }), true);
}

export function setTelegramMessageId(orderId: string, telegramMessageId: number) {
  return changeOrder(orderId, (current) => ({ ...current, telegramMessageId }), false);
}
