import { createHash } from "node:crypto";
import { createOrder, queueNotification, type Order } from "@/lib/order-store";
import { notifyOrder } from "./delivery";
import { normalizeVin, validVehicleId } from "./consultation";

type OrderSubmission =
  | { status: 200; body: { success: true; orderId: string; telegramDelivered: boolean; telegramMessageId?: number } }
  | { status: 400 | 409 | 500; body: { error: string } };

function object(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object" ? value as Record<string, unknown> : {};
}

function limitText(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function accepted(orderId: string, telegramMessageId?: number): OrderSubmission {
  return {
    status: 200,
    body: { success: true, orderId, telegramDelivered: telegramMessageId !== undefined, telegramMessageId },
  };
}

export async function submitOrder(input: unknown, idempotencyKey?: string): Promise<OrderSubmission> {
  const order = object(input);
  const customerName = limitText(order.customerName, 120);
  const contact = limitText(order.contact, 160);
  const vehicleVIN = typeof order.vehicleVIN === "string" ? normalizeVin(order.vehicleVIN) : "";
  if (!customerName || !contact || !Array.isArray(order.items)) {
    return { status: 400, body: { error: "Name, contact and items are required" } };
  }
  if (!validVehicleId(vehicleVIN, order.chassis === true)) {
    return { status: 400, body: { error: "A valid VIN or chassis number is required" } };
  }
  if (order.items.length > 100) {
    return { status: 400, body: { error: "Too many order items" } };
  }
  if (idempotencyKey !== undefined && !uuidPattern.test(idempotencyKey)) {
    return { status: 400, body: { error: "Invalid submission ID" } };
  }

  const items = order.items.map((entry: unknown) => {
    const item = object(entry);
    const image = limitText(item.image, 600);
    return {
      id: limitText(item.id, 400),
      title: limitText(item.title, 250),
      price: limitText(item.price, 60),
      brand: limitText(item.brand, 80),
      model: limitText(item.model, 120),
      year: limitText(item.year, 40),
      image: /^\/(?![\/\\])/.test(image) ? image : "",
    };
  });
  const vehicle = object(order.vehicle);
  const payload = {
    customerName,
    contact,
    vehicleVIN,
    chassis: order.chassis === true || undefined,
    vehicleModel: limitText(order.vehicleModel, 160),
    comment: limitText(order.comment, 1000),
    vehicle: {
      brand: limitText(vehicle.brand, 80),
      model: limitText(vehicle.model, 120),
      year: limitText(vehicle.year, 40),
    },
    items,
    total: limitText(order.total, 60),
    type: items.length === 0 ? "general-inquiry" : undefined,
  };

  const fingerprint = createHash("sha256").update(JSON.stringify(payload)).digest("hex");
  // Older clients have no key. Coalesce identical requests within a short time window.
  const key = idempotencyKey?.toLowerCase() ?? fingerprint + ":" + Math.floor(Date.now() / 600000);
  const reference = createHash("sha256").update(key).digest("hex").slice(0, 32);
  const newOrder: Order = {
    ...payload,
    id: `order-${reference}`,
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  try {
    const result = await createOrder(newOrder, fingerprint);
    if (!result.created) {
      if (fingerprint && result.data && "order" in result.data && result.data.fingerprint === fingerprint) {
        return accepted(result.data.order.id, result.data.telegramMessageId);
      }
      return { status: 409, body: { error: "Submission ID already used" } };
    }
    console.info(JSON.stringify({ event: "order_saved", orderId: newOrder.id }));
  } catch {
    console.error("[orders] Failed to save order", newOrder.id);
    return { status: 500, body: { error: "Failed to save order" } };
  }

  try {
    await queueNotification(newOrder.id);
  } catch {
    console.error("[orders] Could not queue Telegram notification", newOrder.id);
  }
  try {
    const stored = await notifyOrder(newOrder.id);
    return accepted(newOrder.id, stored?.telegramMessageId);
  } catch {
    console.error("[orders] Could not confirm Telegram delivery", newOrder.id);
    return accepted(newOrder.id);
  }
}
