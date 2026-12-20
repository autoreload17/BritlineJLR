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
  chassis?: boolean;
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

export type Delivery = {
  status: "pending" | "sending" | "failed" | "uncertain" | "sent";
  attempts: number;
  nextAttempt: number;
  claim?: string;
};
type ActiveOrder = { order: Order; fingerprint?: string; telegramMessageId?: number; delivery?: Delivery };
type Summary = { id: string; createdAt: string; status: OrderStatus };
type Index = Record<string, { etag: string; summary: Summary | null }>;
type StoredOrder = ActiveOrder | { deleted: true };
type VersionedOrder = { value: StoredOrder; version: string };
type OrderStorage = {
  readLegacy: () => Promise<Order[]>;
  listIds: () => Promise<{id: string; etag?: string}[]>;
  readIndex?: () => Promise<Index>;
  cacheIndex?: (index: Index) => Promise<void>;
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

function orderBlobs() {
  return getStore({
    name: "britline-jlr-data",
    consistency: "strong",
    async fetch(input, init) {
      const response = await fetch(input, init);
      // The SDK's conditional set result only distinguishes HTTP 412.
      if (init?.method?.toUpperCase() === "PUT" && !response.ok && response.status !== 412) {
        throw new Error(`Order store rejected the write (HTTP ${response.status})`);
      }
      return response;
    },
  });
}

function netlifyStorage(): OrderStorage {
  const store = orderBlobs();
  return {
    async readIndex() {
      return (await store.get("order-summaries-v1", { type: "json", consistency: "strong" })) ?? {};
    },
    async cacheIndex(index) {
      await store.set("order-summaries-v1", JSON.stringify(index));
    },
    async readLegacy() {
      const entry = await store.getWithMetadata("orders", { type: "json", consistency: "strong" });
      return entry ? parseLegacy(entry.data) : [];
    },
    async listIds() {
      const { blobs } = await store.list({ prefix });
      return blobs.map(({ key, etag }) => ({ id: key.slice(prefix.length), etag }));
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
          .map((file) => ({ id: Buffer.from(file.slice(0, -5), "base64url").toString("utf8") }));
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

function isNetlify() {
  return process.env.NETLIFY === "true" || process.env.NETLIFY_DEV
    || process.env.NETLIFY_SITE_ID || process.env.NETLIFY_FUNCTION_NAME || process.env.AWS_LAMBDA_FUNCTION_NAME;
}

function storage() {
  return isNetlify() ? netlifyStorage() : localStorage();
}

function summary(order: Order): Summary {
  return { id: order.id, createdAt: order.createdAt, status: order.status ?? "pending" };
}

export function deliveryStatus(data: ActiveOrder) {
  if (data.telegramMessageId) return "sent";
  const delivery = data.delivery;
  if (delivery?.status === "sending" && delivery.nextAttempt <= Date.now()) return "uncertain";
  return delivery?.status ?? "unknown";
}

export async function listOrders(page = 1, filter = "all") {
  const db = storage();
  const [legacy, ids, cache] = await Promise.all([
    db.readLegacy(), db.listIds(), db.readIndex?.().catch(() => undefined),
  ]);
  const legacyOrders = new Map(legacy.map(order => [order.id, order]));
  const rows = new Map(legacy.map(order => [order.id, summary(order)]));
  const loaded = new Map<string, StoredOrder>();
  // The cache only contains sorting/filtering fields, never client details.
  // Validate every entry against the current blob list, including after concurrent updates.
  const index: Index = {};
  let changed = Object.keys(cache ?? {}).length !== ids.length;
  for (let offset = 0; offset < ids.length; offset += 25) {
    await Promise.all(ids.slice(offset, offset + 25).map(async ({ id, etag }) => {
      const known = cache?.[id];
      let row: Summary | null;
      if (etag && known?.etag === etag) {
        row = known.summary;
      } else {
        changed = true;
        const entry = await db.read(id);
        if (!entry) throw new Error("Missing order in listing");
        loaded.set(id, entry.value);
        row = "order" in entry.value ? summary(entry.value.order) : null;
      }
      if (etag) index[id] = { etag, summary: row };
      if (row) rows.set(id, row);
      else rows.delete(id);
    }));
  }
  if (changed) await db.cacheIndex?.(index).catch(() => console.warn("Order index refresh failed"));
  const counts: Record<string, number> = { all: rows.size };
  const filtered = [...rows.values()].filter(row => {
    counts[row.status] = (counts[row.status] ?? 0) + 1;
    return filter === "all" || row.status === filter;
  }).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)) || b.id.localeCompare(a.id));
  const limit = 20;
  const pages = Math.max(1, Math.ceil(filtered.length / limit));
  const currentPage = Math.min(page, pages);
  const items = await Promise.all(filtered.slice((currentPage - 1) * limit, currentPage * limit).map(async ({id}) => {
    const data = loaded.get(id) ?? (index[id] ? (await db.read(id))?.value : undefined);
    if (!data) return legacyOrders.get(id);
    return "order" in data ? { ...data.order, telegram: deliveryStatus(data) } : undefined;
  }));
  return { orders: items.filter(Boolean), counts, pages, page: currentPage };
}

export async function readOrder(id: string) {
  const entry = await storage().read(id);
  return entry && "order" in entry.value ? entry.value : null;
}

const queue = "telegram-queue/";
export async function queueNotification(id: string) {
  if (isNetlify()) await orderBlobs().set(queue + id, "1");
}

export async function dequeueNotification(id: string) {
  if (isNetlify()) await orderBlobs().delete(queue + id);
}

export async function queuedNotifications() {
  const { blobs } = await orderBlobs().list({ prefix: queue });
  return blobs.map(({ key }) => key.slice(queue.length));
}

export async function createOrder(order: Order, fingerprint?: string) {
  const db = storage();
  const data: ActiveOrder = { order, fingerprint, delivery: { status: "pending", attempts: 0, nextAttempt: 0 } };

  if (await db.write(order.id, data)) return { created: true, data } as const;

  const entry = await db.read(order.id);
  return { created: false, data: entry?.value } as const;
}

export async function changeOrder(
  id: string,
  apply: (current: ActiveOrder) => StoredOrder | null,
  includeLegacy: boolean,
): Promise<boolean> {
  const db = storage();

  for (let attempt = 0; attempt < maxWriteAttempts; attempt++) {
    const current = await db.read(id);
    if (current) {
      if ("deleted" in current.value) return false;
      const update = apply(current.value);
      if (!update) return false;
      if (await db.write(id, update, current.version)) return true;
      continue;
    }
    if (!includeLegacy) return false;
    const legacy = (await db.readLegacy()).find((order) => order.id === id);
    if (!legacy) return false;
    const update = apply({ order: legacy });
    if (!update) return false;
    if (await db.write(id, update)) return true;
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
