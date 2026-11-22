import { describe, it, expect } from "vitest";
import { classifyWithRules } from "../rules";
import type { RawEmail } from "../types";

function email(overrides: Partial<RawEmail>): RawEmail {
  return {
    id: "t",
    from: "someone@example.com",
    fromName: "Someone",
    fromDomain: "example.com",
    to: "you@example.com",
    subject: "",
    snippet: "",
    body: "",
    date: new Date().toISOString(),
    read: false,
    ...overrides,
  };
}

describe("classifyWithRules", () => {
  it("flags phishing wording from a suspicious domain as scam", () => {
    const c = classifyWithRules(
      email({
        fromDomain: "paypa1-secure-login.com",
        subject: "Urgent action required: verify your account",
        body: "confirm your password within 24 hours",
      })
    );
    expect(c.category).toBe("scam");
    expect(c.confidence).toBeGreaterThan(0.7);
  });

  it("classifies a lottery/prize scam", () => {
    const c = classifyWithRules(
      email({
        fromDomain: "mega-lottery-intl.net",
        subject: "Congratulations! You have won $1,000,000",
        body: "claim your prize, send a wire transfer",
      })
    );
    expect(c.category).toBe("scam");
  });

  it("detects invoices/receipts", () => {
    const c = classifyWithRules(
      email({
        fromDomain: "stripe.com",
        subject: "Your invoice from Acme — $49.00 paid",
        body: "Payment received. Amount due: $0.00",
      })
    );
    expect(c.category).toBe("invoice");
  });

  it("treats shipping notices as updates, not invoices", () => {
    const c = classifyWithRules(
      email({
        fromDomain: "dhl.com",
        subject: "Your package has shipped — tracking inside",
        body: "Your order is on its way. Tracking number: DH839201",
      })
    );
    expect(c.category).toBe("updates");
  });

  it("detects newsletters via the unsubscribe header", () => {
    const c = classifyWithRules(
      email({
        fromDomain: "techdigest.com",
        subject: "This week in tech",
        body: "weekly roundup",
        listUnsubscribe: "https://techdigest.com/unsub",
      })
    );
    expect(c.category).toBe("newsletter");
  });

  it("detects promotions (marketing + unsubscribe)", () => {
    const c = classifyWithRules(
      email({
        fromDomain: "shopmega.com",
        subject: "50% off everything — limited time only!",
        body: "free shipping, shop now before the offer ends",
        listUnsubscribe: "https://shopmega.com/unsub",
      })
    );
    expect(c.category).toBe("promotion");
  });

  it("routes social-network senders to social even with an unsubscribe header", () => {
    const c = classifyWithRules(
      email({
        fromDomain: "linkedin.com",
        subject: "You have 3 new connection requests",
        body: "people are trying to connect",
        listUnsubscribe: "https://linkedin.com/unsub",
      })
    );
    expect(c.category).toBe("social");
  });

  it("classifies a direct message from a personal mailbox as personal", () => {
    const c = classifyWithRules(
      email({
        fromDomain: "gmail.com",
        subject: "Lunch on Friday?",
        body: "Are you free Friday around 1pm?",
      })
    );
    expect(c.category).toBe("personal");
  });

  it("every classification carries a confidence in [0,1] and a reason", () => {
    const c = classifyWithRules(email({ subject: "hello", body: "world" }));
    expect(c.confidence).toBeGreaterThanOrEqual(0);
    expect(c.confidence).toBeLessThanOrEqual(1);
    expect(c.reason.length).toBeGreaterThan(0);
    expect(c.engine).toBe("rules");
  });
});
