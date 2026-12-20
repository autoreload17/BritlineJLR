import { getStore } from "@netlify/blobs";
import { createPrivateKey, sign } from "node:crypto";

// Separate from orders and the administrator's credentials. The signing key
// stays on the server. Core pins only the public key for this one integration.
const name = "britline-site-signing";
const key = "notifications-v1";

export async function signNotification(body: string) {
  const store = getStore({ name, consistency: "strong" });
  const pem = await store.get(key, { type: "text" });
  if (!pem) throw new Error("Missing site signing key");
  return sign(null, Buffer.from(body), createPrivateKey(pem)).toString("base64");
}
