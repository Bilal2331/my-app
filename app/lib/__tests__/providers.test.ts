import { describe, it, expect } from "vitest";
import {
  detectProvider,
  customProviderTemplate,
  PROVIDERS,
} from "../providers";

describe("detectProvider", () => {
  it("detects Gmail as an OAuth provider", () => {
    const d = detectProvider("someone@gmail.com");
    expect(d.provider?.id).toBe("gmail");
    expect(d.provider?.auth).toBe("oauth");
    expect(d.isCustom).toBe(false);
  });

  it("detects ISP providers (Orange) as IMAP/password", () => {
    const d = detectProvider("user@orange.fr");
    expect(d.provider?.id).toBe("orange");
    expect(d.provider?.auth).toBe("password");
    expect(d.provider?.imap.host).toBe("imap.orange.fr");
  });

  it("detects GMX across its domains", () => {
    expect(detectProvider("a@gmx.com").provider?.id).toBe("gmx");
    expect(detectProvider("a@gmx.net").provider?.id).toBe("gmx");
  });

  it("marks unknown domains as custom", () => {
    const d = detectProvider("user@menara.ma");
    expect(d.provider).toBeNull();
    expect(d.isCustom).toBe(true);
    expect(d.domain).toBe("menara.ma");
  });

  it("handles empty / malformed input safely", () => {
    const d = detectProvider("not-an-email");
    expect(d.domain).toBe("");
    expect(d.isCustom).toBe(true);
  });

  it("builds a sensible custom template from the domain", () => {
    const t = customProviderTemplate("menara.ma");
    expect(t.imap.host).toBe("imap.menara.ma");
    expect(t.smtp.host).toBe("smtp.menara.ma");
    expect(t.imap.secure).toBe(true);
  });
});

describe("PROVIDERS registry", () => {
  it("has valid IMAP/SMTP config for every provider", () => {
    for (const p of PROVIDERS) {
      expect(p.imap.host).toMatch(/\./);
      expect(p.imap.port).toBeGreaterThan(0);
      expect(p.smtp.host).toMatch(/\./);
      expect(p.smtp.port).toBeGreaterThan(0);
      expect(p.domains.length).toBeGreaterThan(0);
    }
  });

  it("has no duplicate domain across providers", () => {
    const seen = new Set<string>();
    for (const p of PROVIDERS) {
      for (const d of p.domains) {
        expect(seen.has(d)).toBe(false);
        seen.add(d);
      }
    }
  });
});
