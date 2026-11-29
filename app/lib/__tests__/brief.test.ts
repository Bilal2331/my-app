import { describe, it, expect } from "vitest";
import { buildBrief, templateNarrative, greetingFor } from "../brief";
import type { ClassifiedEmail } from "../types";

function e(id: string, category: string, read = false, unsub = false): ClassifiedEmail {
  return {
    id, from: `${id}@x.com`, fromName: `From ${id}`, fromDomain: "x.com",
    to: "you@x.com", subject: `Subject ${id}`, snippet: "", body: "",
    date: new Date().toISOString(), read,
    listUnsubscribe: unsub ? "https://x/u" : undefined,
    classification: { category: category as never, confidence: 0.8, reason: "", engine: "rules" },
  };
}

describe("brief", () => {
  it("greets by time of day", () => {
    expect(greetingFor(new Date(2026, 0, 1, 9))).toBe("Good morning");
    expect(greetingFor(new Date(2026, 0, 1, 14))).toBe("Good afternoon");
    expect(greetingFor(new Date(2026, 0, 1, 20))).toBe("Good evening");
  });

  it("counts attention, invoices, scam and unsubscribe", () => {
    const b = buildBrief([
      e("1", "important"),
      e("2", "personal"),
      e("3", "invoice"),
      e("4", "scam"),
      e("5", "newsletter", true, true),
      e("6", "promotion", false, true),
    ]);
    expect(b.needsAttention).toHaveLength(2);
    expect(b.invoices).toHaveLength(1);
    expect(b.scamCount).toBe(1);
    expect(b.unsubscribeCount).toBe(2);
    expect(b.total).toBe(6);
  });

  it("templates a calm message for an empty-signal inbox", () => {
    expect(templateNarrative({ unread: 0, attention: 0, scamCount: 0, unsubscribeCount: 0, invoices: 0 }))
      .toMatch(/calm/);
  });

  it("joins multiple signals with commas and 'and'", () => {
    const n = templateNarrative({ unread: 3, attention: 2, scamCount: 1, unsubscribeCount: 4, invoices: 1 });
    expect(n).toMatch(/2 messages/);
    expect(n).toMatch(/and 4 newsletters/);
  });
});
