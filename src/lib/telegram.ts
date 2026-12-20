import type { Order } from "./order-store";

interface TelegramMessage {
  chat_id: string;
  text: string;
  parse_mode?: 'HTML' | 'Markdown';
}

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export async function sendTelegramNotification(message: string): Promise<
  { status: "sent"; messageId: number } | { status: "retry" | "uncertain" | "failed"; retryAfter?: number }
> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

  if (!botToken || !chatId || !/^[1-9]\d+$/.test(chatId)) {
    console.warn('[Telegram] Bot token or chat ID not configured');
    return { status: "failed" };
  }

  const base = `https://api.telegram.org/bot${botToken}`;
  let botId: number;
  // Fail closed before transmitting any customer data, even if a different bot works.
  try {
    const identity = await fetch(base + "/getMe", {
      method: "POST", redirect: "error", signal: AbortSignal.timeout(3500),
    });
    const info = await identity.json();
    if (!identity.ok || info?.ok !== true || info.result?.is_bot !== true ||
        info.result.username?.toLowerCase() !== "britline_core_bot" || !Number.isSafeInteger(info.result.id)) {
      console.error("[Telegram] Could not verify Britline Core. Notification withheld.");
      return { status: "retry" };
    }
    botId = info.result.id;
  } catch {
    return { status: "retry" };
  }
  try {
    const url = base + "/sendMessage";
    
    const payload: TelegramMessage = {
      chat_id: chatId,
      text: message,
      parse_mode: 'HTML',
    };

    const response = await fetch(url, {
      method: 'POST',
      redirect: "error",
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      console.error("[Telegram] Failed to send message. HTTP status:", response.status);
      if (response.status === 429 || response.status >= 500) {
        const body = await response.json().catch(() => null);
        return { status: "retry", retryAfter: Number(body?.parameters?.retry_after) || 0 };
      }
      return { status: "failed" };
    }

    const result = await response.json();
    const messageId = result?.result?.message_id;
    if (result?.ok === true && result.result?.from?.id === botId &&
        result.result.chat?.type === "private" && String(result.result.chat.id) === chatId &&
        typeof messageId === "number" && Number.isSafeInteger(messageId) && messageId > 0) {
      return { status: "sent", messageId };
    }
    console.error("[Telegram] Response did not confirm the message");
  } catch (error) {
    const errorType = error instanceof Error ? error.name : "unknown";
    console.error("[Telegram] Error sending notification:", errorType);
  }
  return { status: "uncertain" };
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
