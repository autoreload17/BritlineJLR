import { randomUUID } from "node:crypto";
import { changeOrder, dequeueNotification, deliveryStatus, queueNotification, readOrder, type Delivery } from "./order-store";
import { formatOrderMessage, sendTelegramNotification } from "./telegram";

const backoff = [300, 900, 3600];

export async function notifyOrder(id: string, manual = false) {
  const before = await readOrder(id);
  if (!before || before.telegramMessageId || !before.delivery) {
    await dequeueNotification(id);
    return before;
  }
  const status = deliveryStatus(before);
  if (manual ? status !== "failed" && status !== "uncertain" : status !== "pending") {
    if (status !== "sending") await dequeueNotification(id);
    return before;
  }
  if (!manual && before.delivery.nextAttempt > Date.now()) return before;

  // Claim the attempt with the order ETag. A timeout may already have delivered
  // a message, so only a human can restart an uncertain attempt.
  const claim = randomUUID();
  const attempts = manual ? 1 : before.delivery.attempts + 1;
  const claimed = await changeOrder(id, current => {
    if (current.telegramMessageId || !current.delivery || deliveryStatus(current) !== status ||
        (!manual && current.delivery.nextAttempt > Date.now())) return null;
    return { ...current, delivery: { status: "sending", attempts, claim, nextAttempt: Date.now() + 60000 } };
  }, false);
  if (!claimed) return readOrder(id);

  const result = await sendTelegramNotification(formatOrderMessage(before.order));
  const delay = backoff[attempts - 1];
  const retry = result.status === "retry" && delay !== undefined;
  const delivery: Delivery = {
    attempts,
    status: result.status === "retry" ? (retry ? "pending" : "failed") : result.status,
    nextAttempt: result.status === "retry" && retry ? Date.now() + 1000 * Math.max(delay, result.retryAfter ?? 0) : 0,
  };
  await changeOrder(id, current => current.delivery?.claim !== claim ? null : ({
    ...current, delivery, telegramMessageId: result.status === "sent" ? result.messageId : undefined,
  }), false);
  if (retry) await queueNotification(id);
  else await dequeueNotification(id);
  const stored = await readOrder(id);
  console.info(JSON.stringify({ event: "order_notification", id, status: stored && deliveryStatus(stored), messageId: stored?.telegramMessageId }));
  return stored;
}
