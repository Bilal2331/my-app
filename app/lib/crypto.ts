import crypto from "crypto";

// AES-256-GCM encryption for mailbox credentials (IMAP passwords, OAuth tokens)
// stored at rest. The key is MAIL_SECRET_KEY: 32 bytes, base64-encoded.
// Generate one with:  openssl rand -base64 32

const ALGO = "aes-256-gcm";

function getKey(): Buffer | null {
  const raw = process.env.MAIL_SECRET_KEY;
  if (!raw) return null;
  const key = Buffer.from(raw, "base64");
  if (key.length !== 32) {
    throw new Error("MAIL_SECRET_KEY must be 32 bytes (base64 of 32 bytes).");
  }
  return key;
}

export function isEncryptionConfigured(): boolean {
  return Boolean(process.env.MAIL_SECRET_KEY);
}

/**
 * Encrypt a secret → base64 string of iv(12) | authTag(16) | ciphertext.
 * Throws if no key is configured (never store a plaintext secret silently).
 */
export function encryptSecret(plaintext: string): string {
  const key = getKey();
  if (!key) throw new Error("MAIL_SECRET_KEY not configured — cannot store credentials.");
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGO, key, iv);
  const enc = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, enc]).toString("base64");
}

/** Decrypt a value produced by encryptSecret. */
export function decryptSecret(encoded: string): string {
  const key = getKey();
  if (!key) throw new Error("MAIL_SECRET_KEY not configured — cannot read credentials.");
  const buf = Buffer.from(encoded, "base64");
  const iv = buf.subarray(0, 12);
  const tag = buf.subarray(12, 28);
  const data = buf.subarray(28);
  const decipher = crypto.createDecipheriv(ALGO, key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
}
