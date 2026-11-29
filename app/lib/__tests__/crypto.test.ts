import { describe, it, expect, beforeAll } from "vitest";
import crypto from "crypto";
import { encryptSecret, decryptSecret, isEncryptionConfigured } from "../crypto";

beforeAll(() => {
  // A deterministic 32-byte key for the test run.
  process.env.MAIL_SECRET_KEY = crypto.randomBytes(32).toString("base64");
});

describe("credential encryption", () => {
  it("reports configured when a key is present", () => {
    expect(isEncryptionConfigured()).toBe(true);
  });

  it("round-trips a secret", () => {
    const secret = "app-password-123!@#";
    const enc = encryptSecret(secret);
    expect(enc).not.toContain(secret);
    expect(decryptSecret(enc)).toBe(secret);
  });

  it("produces different ciphertext each time (random IV)", () => {
    const a = encryptSecret("same");
    const b = encryptSecret("same");
    expect(a).not.toBe(b);
    expect(decryptSecret(a)).toBe("same");
    expect(decryptSecret(b)).toBe("same");
  });

  it("fails to decrypt tampered data", () => {
    const enc = encryptSecret("secret");
    const buf = Buffer.from(enc, "base64");
    buf[buf.length - 1] ^= 0xff; // flip a bit in the ciphertext
    expect(() => decryptSecret(buf.toString("base64"))).toThrow();
  });
});
