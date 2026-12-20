import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { generateKeyPairSync, sign } from "node:crypto";
import ts from "typescript";

// Exercise the deployed handler source with an ephemeral signer, fake DB and
// Telegram transport. No test sends data outside this process.
function fixture() {
  const { publicKey, privateKey } = generateKeyPairSync("ed25519");
  const source = readFileSync("supabase/functions/britline-site-notifications/index.ts", "utf8")
    .replace(/Buffer.from\("[^"]+", "base64"\)/,
      `Buffer.from("${publicKey.export({ type:"spki", format:"der" }).toString("base64")}", "base64")`);
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  });
  const state = {
    reads:0, routes:[{bot_id:"100", chat_id:"42", token:"100:mock"}],
    me:{id:100, username:"britline_core_bot", is_bot:true}, chat:{type:"private", id:42},
    calls:[], receiptChatId:42, status:200,
  };
  const require = createRequire(import.meta.url);
  const fakeDB = () => async () => { state.reads++; return state.routes; };
  const fakeFetch = async (url, init) => {
    const method = url.split("/").at(-1);
    state.calls.push({method, body:JSON.parse(init.body)});
    if (method === "getMe") return Response.json({ok:true,result:state.me});
    if (method === "getChat") return Response.json({ok:true,result:state.chat});
    if (state.status === 0) throw new Error("Missing receipt");
    if (state.status !== 200) return Response.json({ok:false,parameters:{retry_after:80}}, {status:state.status});
    return Response.json({ok:true,result:{message_id:123,from:state.me,chat:{type:"private",id:state.receiptChatId}}});
  };
  let handle;
  new Function("exports","require","Deno","fetch",outputText)(
    {}, name=>name.startsWith("npm:postgres@")?fakeDB:require(name),
    {env:{get:()=>"test"},serve:fn=>{ handle=fn; }}, fakeFetch);
  const input = {
    source:"britline.netlify.app", action:"order", id:"order-"+"1".repeat(32),
    text:"🆕 <b>Новая заявка</b>\n#1111111111 · Минск\nИмя: Test",
  };
  async function send(changes={}, tamper=false) {
    const body = JSON.stringify({...input,sentAt:Date.now(),...changes});
    const signature = sign(null,Buffer.from(body),privateKey).toString("base64");
    return handle(new Request("https://example.invalid",{
      method:"POST", headers:{"x-britline-signature":signature}, body:tamper ? body+" " : body,
    }));
  }
  return {state,send,input};
}

test("Core rejects modified, expired and mismatched orders before accessing credentials", async () => {
  const {state,send} = fixture();
  assert.equal((await send({},true)).status,401);
  assert.equal((await send({sentAt:Date.now()-120000})).status,401);
  assert.equal((await send({source:"other"})).status,401);
  assert.equal((await send({id:"order-"+"2".repeat(32)})).status,400);
  assert.equal(state.reads,0);
  assert.equal(state.calls.length,0);
});

test("wrong bot, group, inactive or ambiguous owner withhold the message",async () => {
  for (const change of [s=>s.me.username="other", s=>s.me.id=202, s=>s.chat.type="group",
    s=>s.chat.id=21, s=>s.routes=[], s=>s.routes.push(s.routes[0])]) {
    const {state,send} = fixture();
    change(state);
    assert.equal((await (await send()).json()).status,"retry");
    assert.ok(!state.calls.some(call=>call.method==="sendMessage"));
  }
});

test("a check sends nothing, and an order can go only to the owner's chat",async () => {
  const {state,send,input} = fixture();
  assert.equal((await (await send({action:"check"})).json()).status,"ready");
  assert.deepEqual(state.calls.map(call=>call.method),["getMe","getChat"]);
  const receipt = await (await send({chat_id:"21"})).json();
  assert.deepEqual(receipt,{status:"sent",id:input.id,bot:"britline_core_bot",messageId:123});
  assert.equal(state.calls.at(-1).method,"sendMessage");
  assert.equal(state.calls.at(-1).body.chat_id,"42");
});

test("Telegram throttling permits retry, lost or inconsistent receipts do not",async () => {
  const {state,send} = fixture();
  state.status=429;
  assert.deepEqual(await (await send()).json(),{status:"retry",reason:"telegram_429",retryAfter:80});
  state.status=0;
  assert.equal((await (await send()).json()).status,"uncertain");
  state.status=200;
  state.receiptChatId=21;
  assert.equal((await (await send()).json()).status,"uncertain");
});
