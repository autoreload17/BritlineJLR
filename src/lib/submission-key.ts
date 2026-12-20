// Retain only a fingerprint and a random ID, never the entered contact or VIN.
const inMemory = new Map<string, string>();

export async function submissionKey(scope: string, payload: unknown) {
  const name = "britline:pending:" + scope;
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  const fingerprint = Array.from(new Uint8Array(hash)).join("-");
  let raw = inMemory.get(name);
  try { raw ??= sessionStorage.getItem(name) ?? undefined; } catch { /* private browsing */ }
  const [previous, key] = raw?.split(":") ?? [];
  if (previous === fingerprint && key) return key;
  const next = crypto.randomUUID();
  const entry = fingerprint + ":" + next;
  inMemory.set(name, entry);
  try { sessionStorage.setItem(name, entry); } catch { /* use the in-memory copy */ }
  return next;
}

export function completeSubmission(scope: string) {
  const name = "britline:pending:" + scope;
  inMemory.delete(name);
  try { sessionStorage.removeItem(name); } catch { /* private browsing */ }
}
