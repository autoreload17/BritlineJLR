import type { Order } from "./order-store";
import { signNotification } from "./site-signing";

const endpoint = "https://wriihdvzxfofwmbsgzpz.supabase.co/functions/v1/britline-site-notifications";
const bot = "britline_core_bot";
type DeliveryResult =
  | { status: "sent"; messageId: number }
  | { status: "retry" | "uncertain" | "failed"; retryAfter?: number };

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

async function postToCore(body: string, signature: string) {
  return fetch(endpoint, {
    method: "POST", redirect: "error", signal: AbortSignal.timeout(16000),
    headers: { "content-type": "application/json", "x-britline-signature": signature },
    body,
  });
}

export async function checkNotificationRoute() {
  const body = JSON.stringify({source:"britline.netlify.app", action:"check", sentAt:Date.now()});
  const response = await postToCore(body, await signNotification(body));
  if (!response.ok) return "HTTP " + response.status;
  const result = await response.json();
  return result?.status === "ready" && result.bot === bot ? "ready" : "unavailable";
}

export async function sendTelegramNotification(order: Order): Promise<DeliveryResult> {
  const body = JSON.stringify({
    source: "britline.netlify.app", action: "order", sentAt: Date.now(),
    id: order.id, text: formatOrderMessage(order),
  });
  let attempted = false;
  try {
    const signature = await signNotification(body);
    attempted = true;
    const response = await postToCore(body, signature);
    if (!response.ok) {
      console.error("[Core] Notification HTTP status:", response.status);
      if ([401, 403, 404, 429, 503].includes(response.status)) return { status: "retry" };
      return { status: response.status >= 500 ? "uncertain" : "failed" };
    }
    const result = await response.json();
    if (result?.status === "sent" && result.bot === bot && result.id === order.id &&
        Number.isSafeInteger(result.messageId) && result.messageId > 0) {
      return { status: "sent", messageId: result.messageId };
    }
    if (result?.status === "retry" || result?.status === "failed") {
      console.error("[Core] Notification not sent:", result.status, result.reason);
      return { status: result.status, retryAfter: Number(result.retryAfter) || 0 };
    }
    return { status: "uncertain" };
  } catch {
    console.error("[Core] Could not confirm notification", attempted ? "after request" : "before request");
    return { status: attempted ? "uncertain" : "retry" };
  }
}

export function formatOrderMessage(order: Order): string {
  const { items, vehicle } = order;
  const visibleItems = items.slice(0, 15);
  const itemsList = visibleItems.length > 0
    ? visibleItems
        .map((item, index) => {
          const title = escapeHtml(Array.from(item.title || "Service").slice(0, 80).join(""));
          const price = escapeHtml(Array.from(item.price || "").slice(0, 25).join(""));
          return `${index + 1}. ${title} ${price}`;
        })
        .join('\n\n')
    : "";
  const remainingItems = items.length - visibleItems.length;

  const vehicleInfo = vehicle.brand && vehicle.model && vehicle.year
    ? `${vehicle.brand} ${vehicle.model} (${vehicle.year})`
    : order.vehicleModel || 'Не указано';

  const orderId = order.id ? order.id.replace('order-', '') : 'N/A';
  const date = new Date(order.createdAt || Date.now()).toLocaleString('ru-RU', {
    timeZone: 'Europe/Minsk',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const inquiry = items.length === 0;
  const lines = [
    inquiry ? "🆕 <b>Новая заявка</b>" : "🆕 <b>Новый заказ</b>",
    "#" + orderId.slice(-10).toUpperCase() + " · " + date + " (Минск)",
    "",
    "Имя: " + escapeHtml(order.customerName),
    "Контакт: " + escapeHtml(order.contact),
    (order.chassis ? "Кузов: " : "VIN: ") + escapeHtml(order.vehicleVIN),
  ];
  if (order.vehicleModel || vehicle.model) lines.push("Автомобиль: " + escapeHtml(vehicleInfo));
  if (order.comment) lines.push("", escapeHtml(order.comment));
  if (!inquiry) {
    lines.push("", "<b>Услуги (" + items.length + ")</b>", itemsList);
    if (remainingItems > 0) lines.push("Остальные позиции (" + remainingItems + ") в админке.");
    if (order.total) lines.push("", "<b>Итого: " + escapeHtml(order.total) + "</b>");
  }
  return lines.join("\n");
}
