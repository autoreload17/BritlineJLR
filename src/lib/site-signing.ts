import { getStore } from "@netlify/blobs";
import { createPrivateKey, createPublicKey, generateKeyPairSync, sign } from "node:crypto";

// Separate from orders and the administrator's credentials. The signing key
// stays on the server. Core pins only the public key for this one integration.
const name = "britline-site-signing";
const key = "notifications-v1";

async function privateKey() {
  const store = getStore({ name, consistency: "strong" });
  let pem = await store.get(key, { type: "text" });
  if (!pem) {
    const pair = generateKeyPairSync("ed25519");
    await store.set(key, pair.privateKey.export({ type: "pkcs8", format: "pem" }).toString(), { onlyIfNew: true });
    pem = await store.get(key, { type: "text" });
  }
  if (!pem) throw new Error("Missing site signing key");
  return createPrivateKey(pem);
}

export async function notificationPublicKey() {
  return createPublicKey(await privateKey()).export({ type: "spki", format: "der" }).toString("base64");
}

export async function signNotification(body: string) {
  return sign(null, Buffer.from(body), await privateKey()).toString("base64");
}
