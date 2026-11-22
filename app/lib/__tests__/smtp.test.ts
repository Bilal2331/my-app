import { describe, it, expect } from "vitest";
import { parseUnsubscribe } from "../smtp";

describe("parseUnsubscribe", () => {
  it("returns empty targets for no header", () => {
    expect(parseUnsubscribe(undefined)).toEqual({});
  });

  it("parses an HTTPS one-click endpoint", () => {
    const t = parseUnsubscribe("<https://example.com/unsub?u=123>");
    expect(t.http).toBe("https://example.com/unsub?u=123");
  });

  it("parses a mailto unsubscribe with subject", () => {
    const t = parseUnsubscribe("<mailto:unsub@example.com?subject=unsubscribe>");
    expect(t.mailto?.address).toBe("unsub@example.com");
    expect(t.mailto?.subject).toBe("unsubscribe");
  });

  it("parses both HTTP and mailto when present", () => {
    const t = parseUnsubscribe(
      "<https://x.com/u>, <mailto:u@x.com?subject=stop>"
    );
    expect(t.http).toBe("https://x.com/u");
    expect(t.mailto?.address).toBe("u@x.com");
  });
});
