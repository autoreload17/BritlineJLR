// Read-only production check. Do not log request URLs, tokens, chat IDs or user details.
import { createHash } from "node:crypto";

async function checkRoute() {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) return { status: "missing configuration" };
  async function get(method, params) {
    const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: "POST", body: new URLSearchParams(params), redirect: "error",
      signal: AbortSignal.timeout(6000),
    });
    const data = await response.json();
    return data?.ok === true ? data.result : { error: response.status };
  }
  const bot = await get("getMe", {});
  const chat = await get("getChat", { chat_id: chatId });
  const tag = value => value ? createHash("sha256").update(value.toLowerCase()).digest("hex").slice(0, 12) : null;
  return {
    bot: /^[a-z0-9_]{5,32}$/i.test(bot.username ?? "") ? bot.username : bot.error ?? "unknown",
    chat: chat.type ?? chat.error ?? "unknown",
    chatIdMatches: String(chat.id) === chatId,
    handleTag: tag(chat.username), nameTag: tag(chat.first_name),
  };
}

if (process.env.CONTEXT === "production") {
  const result = await checkRoute().catch(() => ({ status: "Telegram unreachable" }));
  console.log("Telegram route check", JSON.stringify(result));
}
