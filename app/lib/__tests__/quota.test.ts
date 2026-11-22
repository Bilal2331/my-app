import { describe, it, expect } from "vitest";
import { checkQuota, recordSend } from "../quota";

const limits = { includedMonthly: 100, dailyCap: 3000, perMinute: 30 };

describe("quota", () => {
  it("allows sends under all limits", () => {
    const r = checkQuota("user-a@x.com", limits);
    expect(r.ok).toBe(true);
    expect(r.remainingMonth).toBe(100);
  });

  it("blocks after the monthly included limit", () => {
    const key = "user-b@x.com";
    const base = Date.now();
    // Space sends 3s apart so the per-minute burst guard isn't what trips.
    for (let i = 0; i < 100; i++) recordSend(key, base + i * 3000);
    const checkAt = base + 100 * 3000;
    const r = checkQuota(key, limits, checkAt);
    expect(r.ok).toBe(false);
    expect(r.reason).toMatch(/Monthly/);
    expect(r.remainingMonth).toBe(0);
  });

  it("enforces the per-minute burst guard", () => {
    const key = "user-c@x.com";
    const now = Date.now();
    for (let i = 0; i < 30; i++) recordSend(key, now);
    const r = checkQuota(key, limits, now);
    expect(r.ok).toBe(false);
    expect(r.reason).toMatch(/short time/);
  });

  it("resets the daily window after 24h", () => {
    const key = "user-d@x.com";
    const start = Date.now();
    // Use up the per-minute and some daily budget
    for (let i = 0; i < 10; i++) recordSend(key, start);
    // 25 hours later: day resets, minute window clear
    const later = start + 25 * 60 * 60 * 1000;
    const r = checkQuota(key, limits, later);
    expect(r.ok).toBe(true);
    expect(r.remainingToday).toBe(3000);
  });
});
