import { describe, it, expect } from "vitest";
import { rateLimit } from "../rateLimit";

describe("rateLimit", () => {
  it("allows up to the limit then blocks", () => {
    const now = Date.now();
    const key = "k1";
    for (let i = 0; i < 5; i++) {
      expect(rateLimit(key, 5, 1000, now).ok).toBe(true);
    }
    const blocked = rateLimit(key, 5, 1000, now);
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfterMs).toBeGreaterThan(0);
  });

  it("recovers after the window passes", () => {
    const start = Date.now();
    const key = "k2";
    for (let i = 0; i < 5; i++) rateLimit(key, 5, 1000, start);
    expect(rateLimit(key, 5, 1000, start).ok).toBe(false);
    expect(rateLimit(key, 5, 1000, start + 1100).ok).toBe(true);
  });
});
