import postgres from "npm:postgres@3.4.7";
import { createPublicKey, verify } from "node:crypto";
import { Buffer } from "node:buffer";

// Only a verification key is deployed here. This endpoint has no access to the
// site's signing key and never accepts a bot token or destination from a caller.
const publicKey = createPublicKey({
  key: Buffer.from("MCowBQYDK2VwAyEAOBfCuXRwesBPtC9Vv62hiYLpfe+MuhShQ9HFzQr04dk=", "base64"), type: "spki", format: "der",
});
const username = "britline_core_bot";
const connection = Deno.env.get("SUPABASE_DB_URL");
const db = connection ? postgres(connection, { max: 1, prepare: false, connect_timeout: 4, idle_timeout: 10 }) : null;

function json(data: object, status = 200) {
  return Response.json(data, { status, headers: { "cache-control": "no-store" } });
}

async function route() {
  if (!db) return;
  // Resolve only the active bot's own private owner chat, on every request.
  const routes = await db`
    select b.telegram_bot_id::text as bot_id, m.chat_id::text as chat_id,
           (v.decrypted_secret::jsonb ->> 'token') as token
      from private.telegram_bots b
      join private.telegram_members m on m.bot_id=b.id and m.member_user_id=b.owner_user_id
      join vault.decrypted_secrets v on v.id=b.vault_secret_id
     where b.active and lower(b.username)=${username} and m.active and m.role='owner'
       and m.chat_id=m.telegram_user_id and m.chat_id::bigint>0
     limit 2`;
  if (routes.length !== 1) return;
  const { bot_id, chat_id, token } = routes[0];
  if (!token || token.split(":")[0] !== bot_id) return;
  const telegram = async (method: string, input: object) => {
    const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: "POST", redirect: "error", signal: AbortSignal.timeout(4500),
      headers: { "content-type": "application/json" }, body: JSON.stringify(input),
    });
    const data = await response.json();
    if (response.ok && data?.ok === true) return data.result;
    if (data?.ok === false) return { error: response.status, delay: Number(data.parameters?.retry_after) || 0 };
    throw new Error("Unconfirmed Telegram response");
  };
  const [me, chat] = await Promise.all([
    telegram("getMe", {}), telegram("getChat", { chat_id }),
  ]);
  if (me?.is_bot !== true || String(me.id) !== bot_id || me.username?.toLowerCase() !== username ||
      chat?.type !== "private" || String(chat.id) !== chat_id) return;
  return { bot_id, chat_id, telegram };
}

Deno.serve(async request => {
  if (request.method !== "POST") return json({}, 405);
  const signature = request.headers.get("x-britline-signature") ?? "";
  if (!/^[a-zA-Z0-9+/]{86}==$/.test(signature)) return json({}, 401);
  if (!request.body || Number(request.headers.get("content-length")) > 32768) return json({}, 413);
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  for await (const chunk of request.body) {
    bytes += chunk.length;
    if (bytes > 32768) return json({}, 413);
    chunks.push(chunk);
  }
  const body = Buffer.concat(chunks);
  if (!verify(null, body, publicKey, Buffer.from(signature, "base64"))) return json({}, 401);
  let input;
  try { input = JSON.parse(body.toString("utf8")); } catch { return json({}, 400); }
  if (input?.source !== "britline.netlify.app" || !Number.isSafeInteger(input.sentAt) ||
      Math.abs(Date.now() - input.sentAt) > 60000) return json({}, 401);
  const { action, id, text } = input;
  if (action !== "check" && (action !== "order" || typeof id !== "string" ||
      !/^order-[a-f0-9]{32}$/.test(id) || typeof text !== "string" ||
      !/^🆕 <b>(Новая заявка|Новый заказ)<\/b>\n#/.test(text) ||
      !text.split("\n")[1]?.startsWith("#" + id.slice(-10).toUpperCase() + " · "))) return json({}, 400);

  let sending = false;
  try {
    const target = await route();
    if (!target) return json({ status: "retry", reason: "route" });
    if (action === "check") return json({ status: "ready", bot: username });
    sending = true;
    const message = await target.telegram("sendMessage", {
      chat_id: target.chat_id, text, parse_mode: "HTML", link_preview_options: { is_disabled: true },
    });
    if (message?.error) {
      const status = message.error === 429 || message.error >= 500 ? "retry" : "failed";
      return json({ status, reason: "telegram_" + message.error, retryAfter: message.delay });
    }
    if (!Number.isSafeInteger(message?.message_id) || message.message_id <= 0 ||
        String(message.from?.id) !== target.bot_id || message.from.username?.toLowerCase() !== username ||
        message.chat?.type !== "private" || String(message.chat.id) !== target.chat_id) {
      return json({ status: "uncertain", reason: "receipt" });
    }
    const receipt = { status: "sent", id, bot: username, messageId: message.message_id };
    console.info(JSON.stringify({ event: "site_order_delivered", ...receipt }));
    return json(receipt);
  } catch {
    // A lost response after sendMessage must not trigger an automatic duplicate.
    return json({ status: sending ? "uncertain" : "retry", reason: sending ? "send" : "preflight" });
  }
});
