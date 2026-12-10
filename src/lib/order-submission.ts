import { createHash, randomUUID } from "node:crypto";
import { createOrder, setTelegramMessageId, type Order } from "@/lib/order-store";
import { formatOrderMessage, sendTelegramNotification } from "@/lib/telegram";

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
  const vehicleVIN = typeof order.vehicleVIN === "string" ? order.vehicleVIN.trim().toUpperCase() : "";
  if (!customerName || !contact || !Array.isArray(order.items)) {
    return { status: 400, body: { error: "Name, contact and items are required" } };
  }
  if (!/^[A-Z0-9-]{3,40}$/.test(vehicleVIN)) {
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

  const fingerprint = idempotencyKey
    ? createHash("sha256").update(JSON.stringify(payload)).digest("hex")
    : undefined;
  const reference = idempotencyKey
    ? createHash("sha256").update(idempotencyKey.toLowerCase()).digest("hex").slice(0, 32)
    : randomUUID();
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

  let telegramMessageId: number | undefined;
  try {
    telegramMessageId = await sendTelegramNotification(formatOrderMessage(newOrder));
    if (telegramMessageId !== undefined) {
      console.info(JSON.stringify({ event: "order_telegram_accepted", orderId: newOrder.id, telegramMessageId }));
      await setTelegramMessageId(newOrder.id, telegramMessageId);
    }
  } catch {
    console.error("[orders] Failed to confirm Telegram delivery in storage", newOrder.id);
  }

  return accepted(newOrder.id, telegramMessageId);
}
