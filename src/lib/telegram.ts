import type { Order } from "@/lib/order-store";

interface TelegramMessage {
  chat_id: string;
  text: string;
  parse_mode?: 'HTML' | 'Markdown';
}

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export async function sendTelegramNotification(message: string): Promise<number | undefined> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    console.warn('[Telegram] Bot token or chat ID not configured');
    return undefined;
  }

  try {
    const url = `https://api.telegram.org/bot${botToken}/sendMessage`;
    
    const payload: TelegramMessage = {
      chat_id: chatId,
      text: message,
      parse_mode: 'HTML',
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      console.error("[Telegram] Failed to send message. HTTP status:", response.status);
      return undefined;
    }

    const result = await response.json();
    const messageId = result?.result?.message_id;
    if (result?.ok === true && typeof messageId === "number" && Number.isSafeInteger(messageId) && messageId > 0) {
      return messageId;
    }
    console.error("[Telegram] Response did not confirm the message");
  } catch (error) {
    const errorType = error instanceof Error ? error.name : "unknown";
    console.error("[Telegram] Error sending notification:", errorType);
  }
  return undefined;
}

export function formatOrderMessage(order: Order): string {
  const { items, vehicle } = order;
  const visibleItems = items.slice(0, 15);
  const itemsList = visibleItems.length > 0
    ? visibleItems
        .map((item, index) => {
          const title = escapeHtml(Array.from(item.title || "Service").slice(0, 80).join(""));
          const price = escapeHtml(Array.from(item.price || "£0").slice(0, 25).join(""));
          return `${index + 1}. ${title}\n   💷 ${price}`;
        })
        .join('\n\n')
    : 'Нет услуг';
  const remainingItems = items.length - visibleItems.length;

  const vehicleInfo = vehicle.brand && vehicle.model && vehicle.year
    ? `${vehicle.brand} ${vehicle.model} (${vehicle.year})`
    : order.vehicleModel || 'Не указано';

  const orderId = order.id ? order.id.replace('order-', '') : 'N/A';
  const date = new Date(order.createdAt || Date.now()).toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return `🆕 <b>Новый заказ!</b>

📋 <b>Заказ #${orderId}</b>
📅 ${date}

👤 <b>Клиент:</b>
   Имя: ${escapeHtml(order.customerName || 'Не указано')}
   Контакт: ${escapeHtml(order.contact || 'Не указано')}
   VIN: ${escapeHtml(order.vehicleVIN || 'Не указано')}

🚗 <b>Автомобиль:</b>
   ${escapeHtml(vehicleInfo)}${order.comment ? `\n💬 ${escapeHtml(order.comment)}` : ''}

📦 <b>Услуги (${items.length}):</b>
${itemsList}${remainingItems > 0 ? `\nОстальные позиции (${remainingItems}) в админке.` : ""}

💰 <b>Итого: ${escapeHtml(order.total || '£0')}</b>

📊 Статус: ${order.status || 'pending'}`.trim();
}

