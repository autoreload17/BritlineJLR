import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { createPublicKey, generateKeyPairSync, verify } from "node:crypto";
import ts from "typescript";

// Isolate each test from the production store, network and local customer data.
function fixture(settings = {}) {
  const values = new Map(), modules = new Map();
  const {privateKey} = generateKeyPairSync("ed25519");
  values.set("notifications-v1", { json:privateKey.export({type:"pkcs8",format:"pem"}) });
  let rev = 0;
  const store = {
    reads: 0,
    async getWithMetadata(key) {
      this.reads++;
      const item = values.get(key);
      return item ? { data: JSON.parse(item.json), etag: item.etag } : null;
    },
    async get(key, options) {
      if (options?.type === "text") return values.get(key)?.json ?? null;
      return (await this.getWithMetadata(key))?.data ?? null;
    },
    async list({ prefix }) {
      return { blobs: [...values].filter(([key]) => key.startsWith(prefix)).map(([key,v]) => ({ key, etag:v.etag })) };
    },
    async set(key, json, options = {}) {
      const current = values.get(key);
      if ((options.onlyIfNew && current) || (options.onlyIfMatch && options.onlyIfMatch !== current?.etag)) {
        return { modified: false };
      }
      values.set(key, { json, etag: String(++rev) });
      return { modified: true };
    },
    async delete(key) { values.delete(key); },
  };
  const bot = { status: 200, messages: [], username: "britline_core_bot", receiptId: null };
  const fakeFetch = async (url, init) => {
    assert.match(url, /^https:\/\/[a-z]+\.supabase\.co\/functions\/v1\/britline-site-notifications$/);
    const key = createPublicKey(await store.get("notifications-v1", { type:"text" }));
    assert.ok(verify(null, Buffer.from(init.body), key, Buffer.from(init.headers["x-britline-signature"], "base64")));
    const {id,text} = JSON.parse(init.body);
    bot.messages.push(text);
    if (bot.status === 0) throw new Error("Uncertain outcome");
    return Response.json({ status:"sent", bot:bot.username, id:bot.receiptId ?? id, messageId:bot.messages.length },
      {status:bot.status});
  };
  const require = createRequire(import.meta.url);
  function load(path, dir = process.cwd()) {
    if (path.startsWith("@/") && path.endsWith(".json")) return require(resolve("src", path.slice(2)));
    if (path === "@netlify/blobs") return { getStore: () => store };
    if (!path.startsWith("@/") && !path.startsWith(".")) return require(path);
    const file = (path.startsWith("@/") ? resolve("src", path.slice(2)) : resolve(dir,path)) + ".ts";
    if (modules.has(file)) return modules.get(file);
    const { outputText } = ts.transpileModule(readFileSync(file, "utf8"), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }
    });
    const exports = {};
    modules.set(file, exports);
    const env = { NETLIFY: "true", ...settings };
    new Function("exports","require","process","fetch",outputText)(
      exports, name => load(name, dirname(file)), { env, cwd: process.cwd }, fakeFetch,
    );
    return exports;
  }
  async function submit(key, fields = {}, native = false) {
    const headers = native ? {} : { Accept: "application/json" };
    const body = new URLSearchParams({
      name:"Test", contact:"qa@example.invalid", vin:"test 0000000000001", reason:"other",
      language:"ru", description:"Test", ...(key && {submissionId:key}), ...fields,
    });
    return load("@/app/consultation/route").POST(new Request("https://example.invalid/consultation", { method:"POST", headers, body }));
  }
  return {store,bot,load,submit};
}

test("admin login distinguishes disabled access from wrong credentials and issues a session only on success", async () => {
  const password = crypto.randomUUID();
  const login = async (configured, submitted) => {
    const {load} = fixture({ADMIN_PASSWORD:configured, NODE_ENV:"production"});
    return load("@/app/api/admin/login/route").POST(new Request("https://example.invalid/api/admin/login", {
      method:"POST", body:JSON.stringify({password:submitted}),
    }));
  };
  for (const configured of [undefined, " ", password.slice(0,11)]) {
    const response = await login(configured,configured);
    assert.equal(response.status,503);
    assert.equal(response.headers.has("set-cookie"),false);
  }
  const denied = await login(password,"incorrect");
  assert.equal(denied.status,401);
  assert.equal(denied.headers.has("set-cookie"),false);
  const accepted = await login(password,password);
  assert.equal(accepted.status,200);
  assert.deepEqual(await accepted.json(),{success:true});
  assert.match(accepted.headers.get("set-cookie"),/HttpOnly/i);
  assert.match(accepted.headers.get("set-cookie"),/Secure/i);
});

test("read failures and stale writers cannot replace any of the four catalogs", async () => {
  for (const key of ["works","car-projects","vehicles","services"]) {
    const {store,load} = fixture();
    const route = load("@/app/api/admin/" + key + "/route");
    const previous = key === "services" ? { original:{} } : [{id:"original",order:0}];
    await store.set(key, JSON.stringify(previous));
    const request = () => new Request("https://example.invalid", {method:"POST",
      body: JSON.stringify({brand:"test", model:"test",year:"2020",category:"test",service:{title:"test"},value:"test",images:[]})});
    const read = store.getWithMetadata;
    store.getWithMetadata = async () => { throw new Error("Read outage"); };
    assert.equal((await route.POST(request())).status,503);
    store.getWithMetadata = read;
    assert.deepEqual(await store.get(key),previous);
    const results = await Promise.all([route.POST(request()),route.POST(request())]);
    assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
    const history = await store.list({ prefix:"catalog-history/" + key + "/" });
    assert.deepEqual(await store.get(history.blobs[0].key),previous);
  }
});

test("validation and concurrent replays, including native HTML", async () => {
  const {submit,bot,load} = fixture();
  for (const vin of ["ABC","TEST000000000000I","1234567890123456"]) {
    assert.equal((await submit(crypto.randomUUID(),{vin})).status,400);
  }
  const key = crypto.randomUUID();
  const results = await Promise.all(Array.from({length:6},()=>submit(key).then(r=>r.json())));
  assert.equal(new Set(results.map(r=>r.orderId)).size,1);
  assert.equal((await submit(key,{name:"Different"})).status,409);
  assert.equal((await submit(key,{},true)).status,303);
  assert.equal(bot.messages.length,1);
  assert.match(bot.messages[0],/TEST0000000000001/);
  assert.doesNotMatch(bot.messages[0],/Итого|Нет услуг|£0/);
  assert.equal((await load("@/lib/order-store").listOrders()).orders[0].telegram,"sent");
  assert.equal((await submit(crypto.randomUUID(),{vin:"E-50550",chassis:"on"})).status,200);
  await submit(null,{},true);
  await submit(null,{},true);
  assert.equal(bot.messages.length,3);
});

test("a receipt for another bot or another order cannot confirm delivery", async () => {
  const {bot,submit,load} = fixture();
  bot.username = "other_bot";
  const withheld = await (await submit(crypto.randomUUID())).json();
  assert.equal(withheld.telegramDelivered,false);
  assert.equal((await load("@/lib/order-store").readOrder(withheld.orderId)).delivery.status,"uncertain");
  bot.username = "britline_core_bot";
  bot.receiptId = withheld.orderId;
  const mismatch = await (await submit(crypto.randomUUID())).json();
  assert.equal(mismatch.telegramDelivered,false);
  assert.equal((await load("@/lib/order-store").readOrder(mismatch.orderId)).delivery.status,"uncertain");
});

test("a missing signing key preserves the order and never contacts the relay", async () => {
  const {store,submit,load,bot} = fixture();
  await store.delete("notifications-v1");
  const result = await (await submit(crypto.randomUUID())).json();
  assert.equal(result.telegramDelivered,false);
  assert.equal(bot.messages.length,0);
  assert.equal((await load("@/lib/order-store").readOrder(result.orderId)).delivery.status,"pending");
});

test("a failed order write never notifies Telegram", async () => {
  const {store,bot,submit} = fixture();
  store.set = async () => { throw new Error("Unavailable"); };
  assert.equal((await submit(crypto.randomUUID())).status,500);
  assert.equal(bot.messages.length,0);
});

test("503 is retried once due, without duplicating a confirmed delivery", async () => {
  const {bot,submit,load,store} = fixture();
  bot.status = 503;
  const {orderId,telegramDelivered} = await (await submit(crypto.randomUUID())).json();
  assert.equal(telegramDelivered,false);
  const retry = load("./netlify/functions/retry-telegram").default;
  const path = "orders-v2/" + orderId;
  const data = await store.get(path);
  assert.equal(data.delivery.status,"pending");
  bot.status=200;
  await retry();
  assert.equal(bot.messages.length,1);
  data.delivery.nextAttempt=0;
  await store.set(path,JSON.stringify(data));
  await Promise.all([retry(),retry()]);
  assert.equal((await store.get(path)).telegramMessageId,2);
  assert.equal((await load("@/lib/order-store").queuedNotifications()).length,0);
  assert.equal(bot.messages.length,2);
});

test("an uncertain delivery requires explicit retry, then cannot be resent", async () => {
  const {bot,submit,load} = fixture();
  bot.status = 0;
  const {orderId} = await (await submit(crypto.randomUUID())).json();
  const {notifyOrder} = load("@/lib/delivery");
  bot.status=200;
  assert.equal((await notifyOrder(orderId)).delivery.status,"uncertain");
  assert.equal(bot.messages.length,1);
  await notifyOrder(orderId,true);
  await notifyOrder(orderId,true);
  assert.equal(bot.messages.length,2);
});

test("listing uses a page of records, newest first, with status changes and deletions", async () => {
  const {store,load} = fixture();
  const db = load("@/lib/order-store");
  for (let i=1;i<=42;i++) await db.createOrder({id:"order-"+i,createdAt:new Date(i*1000).toISOString(),status:"pending"});
  const first = await db.listOrders();
  assert.equal(first.pages,3);
  assert.equal(first.orders[0].id,"order-42");
  store.reads=0;
  assert.equal((await db.listOrders(2)).orders[0].id,"order-22");
  assert.ok(store.reads<=22);
  await db.changeOrderStatus("order-42","reviewed");
  await db.deleteOrder("order-41");
  assert.equal((await db.listOrders(1,"reviewed")).orders[0].id,"order-42");
  assert.equal((await db.listOrders()).counts.all,41);
});

test("bundled works are used only for a missing blob, never for a saved empty gallery", async () => {
  const {store,load} = fixture();
  const works = load("@/app/api/admin/works/route");
  const metadata = load("@/lib/workMetadata");
  const original = await (await works.GET()).json();
  assert.ok(original.length > 0);
  assert.equal((await metadata.getWorkMetadataRecords())[0].id, original[0].id);
  await store.set("works", "[]");
  assert.deepEqual(await (await works.GET()).json(), []);
  assert.deepEqual(await metadata.getWorkMetadataRecords(), []);
});
