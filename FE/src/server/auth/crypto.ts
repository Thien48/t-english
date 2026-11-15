import "server-only";
import { createCipheriv, createDecipheriv, createHmac, hkdfSync, randomBytes, timingSafeEqual } from "node:crypto";

const VERSION = 1;
const NONCE_BYTES = 12;
const TAG_BYTES = 16;

/** Domain-separated subkey so encryption, nonce and CSRF HMACs never share key material. */
export function deriveKey(master: Buffer, label: string): Buffer {
  return Buffer.from(hkdfSync("sha256", master, Buffer.alloc(0), `tenglish-next:${label}`, 32));
}

export function parseKey(value: string | undefined, name: string): Buffer {
  const key = Buffer.from(value?.trim() ?? "", "base64");
  if (key.length !== 32) throw new Error(`${name} must be 32 bytes encoded as base64.`);
  return key;
}

/** AES-256-GCM payload: version | nonce | ciphertext | tag. `aad` binds the ciphertext to its row. */
export function encrypt(key: Buffer, plaintext: string, aad: string): Buffer {
  const nonce = randomBytes(NONCE_BYTES);
  const cipher = createCipheriv("aes-256-gcm", key, nonce);
  cipher.setAAD(Buffer.from(aad, "utf8"));
  const body = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  return Buffer.concat([Buffer.from([VERSION]), nonce, body, cipher.getAuthTag()]);
}

export function decrypt(key: Buffer, payload: Buffer, aad: string): string {
  if (payload.length < 1 + NONCE_BYTES + TAG_BYTES || payload[0] !== VERSION) throw new Error("Invalid ciphertext");
  const nonce = payload.subarray(1, 1 + NONCE_BYTES);
  const tag = payload.subarray(payload.length - TAG_BYTES);
  const body = payload.subarray(1 + NONCE_BYTES, payload.length - TAG_BYTES);
  const decipher = createDecipheriv("aes-256-gcm", key, nonce);
  decipher.setAAD(Buffer.from(aad, "utf8"));
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(body), decipher.final()]).toString("utf8");
}

export function hmacBase64Url(key: Buffer, purpose: string, value: string): string {
  return createHmac("sha256", key).update(`${purpose}\0${value}`).digest("base64url");
}

/** Lowercase 64-character hex HMAC-SHA-256, the shape of the CHAR(64) digest columns. */
export function hmacHex(key: Buffer, purpose: string, value: string): string {
  return createHmac("sha256", key).update(`${purpose}\0${value}`).digest("hex");
}

export function constantTimeEquals(a: string, b: string): boolean {
  const left = Buffer.from(a), right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}
