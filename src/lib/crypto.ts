import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
  scryptSync,
} from "node:crypto";

// AES-256-GCM with a scrypt-derived 32-byte key from ENCRYPTION_KEY.
// Ciphertext, IV, and auth tag are stored separately (all base64).

const ALGO = "aes-256-gcm";
const SALT = "fiverr-optimizer-salt";
const KEY_LEN = 32;
const IV_LEN = 12;

let cachedKey: Buffer | null = null;

function getKey(): Buffer {
  if (cachedKey) return cachedKey;
  const secret = process.env.ENCRYPTION_KEY;
  if (!secret || secret.length < 16) {
    throw new Error(
      "ENCRYPTION_KEY env var must be set to a string of at least 16 characters."
    );
  }
  cachedKey = scryptSync(secret, SALT, KEY_LEN);
  return cachedKey;
}

export interface EncryptedParts {
  ciphertext: string;
  iv: string;
  tag: string;
}

export function encrypt(plain: string): EncryptedParts {
  const key = getKey();
  const iv = randomBytes(IV_LEN);
  const cipher = createCipheriv(ALGO, key, iv);
  const enc = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return {
    ciphertext: enc.toString("base64"),
    iv: iv.toString("base64"),
    tag: tag.toString("base64"),
  };
}

export function decrypt(parts: EncryptedParts): string {
  const key = getKey();
  const iv = Buffer.from(parts.iv, "base64");
  const ct = Buffer.from(parts.ciphertext, "base64");
  const tag = Buffer.from(parts.tag, "base64");
  const decipher = createDecipheriv(ALGO, key, iv);
  decipher.setAuthTag(tag);
  const dec = Buffer.concat([decipher.update(ct), decipher.final()]);
  return dec.toString("utf8");
}
