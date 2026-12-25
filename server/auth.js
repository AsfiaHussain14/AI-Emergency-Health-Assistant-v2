import { randomBytes, scrypt, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";

const derive = promisify(scrypt);

export function validUsername(value) {
  return typeof value === "string" && /^[a-zA-Z0-9_.-]{3,32}$/.test(value);
}

export function validPassword(value) {
  return typeof value === "string" && value.length >= 12 && value.length <= 128;
}

export async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = await derive(password, salt, 64);
  return salt + ":" + hash.toString("hex");
}

export async function verifyPassword(password, stored) {
  if (!validPassword(password) || typeof stored !== "string") return false;
  const [salt, digest] = stored.split(":");
  if (!/^[0-9a-f]{32}$/.test(salt || "") || !/^[0-9a-f]{128}$/.test(digest || "")) return false;
  const computed = await derive(password, salt, 64);
  return timingSafeEqual(Buffer.from(digest, "hex"), computed);
}

export function newToken() { return randomBytes(32).toString("hex"); }
export function hashToken(token) { return createHash("sha256").update(token).digest("hex"); }
