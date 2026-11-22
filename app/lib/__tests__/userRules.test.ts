import { describe, it, expect } from "vitest";
import { matchRule, applyUserRules, type UserRule } from "../userRules";
import type { ClassifiedEmail } from "../types";

function email(o: Partial<ClassifiedEmail>): ClassifiedEmail {
  return {
    id: "1",
    from: "deals@promo.shop.com",
    fromName: "Shop Deals",
    fromDomain: "promo.shop.com",
    to: "you@x.com",
    subject: "Big sale today",
    snippet: "",
    body: "",
    date: new Date().toISOString(),
    read: false,
    classification: { category: "promotion", confidence: 0.7, reason: "", engine: "rules" },
    ...o,
  };
}

describe("matchRule", () => {
  it("matches a domain substring", () => {
    const rule: UserRule = { id: "r", field: "domain", contains: "promo", action: "archive" };
    expect(matchRule(email({}), rule)).toBe(true);
  });

  it("matches sender name or address", () => {
    const rule: UserRule = { id: "r", field: "sender", contains: "shop deals", action: "archive" };
    expect(matchRule(email({}), rule)).toBe(true);
  });

  it("does not match the wrong field", () => {
    const rule: UserRule = { id: "r", field: "subject", contains: "invoice", action: "archive" };
    expect(matchRule(email({}), rule)).toBe(false);
  });

  it("ignores an empty needle", () => {
    const rule: UserRule = { id: "r", field: "domain", contains: "  ", action: "archive" };
    expect(matchRule(email({}), rule)).toBe(false);
  });
});

describe("applyUserRules", () => {
  it("applies the first matching rule per email", () => {
    const rules: UserRule[] = [
      { id: "a", field: "domain", contains: "promo", action: "archive" },
      { id: "b", field: "subject", contains: "sale", action: "delete" },
    ];
    const res = applyUserRules([email({})], rules);
    expect(res.get("1")?.action).toBe("archive");
    expect(res.get("1")?.ruleId).toBe("a");
  });

  it("labels when the action is label", () => {
    const rules: UserRule[] = [
      { id: "l", field: "domain", contains: "promo", action: "label", label: "important" },
    ];
    const res = applyUserRules([email({})], rules);
    expect(res.get("1")).toMatchObject({ action: "label", label: "important" });
  });

  it("returns nothing when no rules match", () => {
    const rules: UserRule[] = [
      { id: "x", field: "subject", contains: "nonmatch", action: "delete" },
    ];
    expect(applyUserRules([email({})], rules).size).toBe(0);
  });

  it("is a no-op with no rules", () => {
    expect(applyUserRules([email({})], []).size).toBe(0);
  });
});
