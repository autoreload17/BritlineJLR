const encoder = new TextEncoder();

export const ADMIN_COOKIE_NAME = "britline-admin-session";
export const ADMIN_SESSION_TTL_SECONDS = 60 * 60 * 12;

function getAdminPassword() {
  return process.env.ADMIN_PASSWORD?.trim() || "";
}

function getSessionSecret() {
  return process.env.ADMIN_SESSION_SECRET?.trim() || getAdminPassword();
}

function toHex(value: ArrayBuffer) {
  return Array.from(new Uint8Array(value), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function constantTimeEqual(left: string, right: string) {
  if (left.length !== right.length) return false;

  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return difference === 0;
}

async function sha256(value: string) {
  return toHex(await crypto.subtle.digest("SHA-256", encoder.encode(value)));
}

async function sign(value: string) {
  const secret = getSessionSecret();
  if (!secret) return "";

  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return toHex(await crypto.subtle.sign("HMAC", key, encoder.encode(value)));
}

export function isAdminAuthConfigured() {
  return getAdminPassword().length >= 12;
}

export async function verifyAdminPassword(password: unknown) {
  const configuredPassword = getAdminPassword();
  if (!isAdminAuthConfigured() || typeof password !== "string") return false;

  const [providedHash, configuredHash] = await Promise.all([
    sha256(password),
    sha256(configuredPassword),
  ]);
  return constantTimeEqual(providedHash, configuredHash);
}

export async function createAdminSessionToken() {
  if (!isAdminAuthConfigured()) return null;

  const expiresAt = Math.floor(Date.now() / 1000) + ADMIN_SESSION_TTL_SECONDS;
  const payload = String(expiresAt);
  const signature = await sign(payload);
  return signature ? `${payload}.${signature}` : null;
}

export async function verifyAdminSessionToken(token: string | undefined) {
  if (!isAdminAuthConfigured() || !token) return false;

  const [payload, suppliedSignature, ...extra] = token.split(".");
  if (!payload || !suppliedSignature || extra.length > 0) return false;

  const expiresAt = Number(payload);
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= Math.floor(Date.now() / 1000)) {
    return false;
  }

  const expectedSignature = await sign(payload);
  return constantTimeEqual(suppliedSignature, expectedSignature);
}
