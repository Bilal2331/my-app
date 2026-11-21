import type { CategoryId, Classification, RawEmail } from "./types";

// A fast, deterministic classifier. It runs instantly with no API key and is
// also used as a fallback when the AI engine is unavailable.

const SCAM_PHRASES = [
  "verify your account",
  "suspended",
  "unusual activity",
  "confirm your password",
  "click here to secure",
  "you have won",
  "congratulations you",
  "claim your prize",
  "gift card",
  "wire transfer",
  "bitcoin",
  "crypto wallet",
  "urgent action required",
  "your payment is on hold",
  "update your billing",
  "tax refund",
  "social security",
  "inheritance",
];

const INVOICE_PHRASES = [
  "invoice",
  "receipt",
  "your order",
  "payment received",
  "payment confirmation",
  "amount due",
  "subscription renewed",
  "billed",
  "statement",
  "paid",
];

const PROMO_PHRASES = [
  "% off",
  "sale",
  "deal",
  "discount",
  "limited time",
  "black friday",
  "coupon",
  "save now",
  "shop now",
  "free shipping",
  "offer ends",
];

const SOCIAL_DOMAINS = [
  "facebook.com",
  "instagram.com",
  "twitter.com",
  "x.com",
  "linkedin.com",
  "tiktok.com",
  "reddit.com",
  "discord.com",
  "youtube.com",
];

const UPDATE_PHRASES = [
  "shipped",
  "out for delivery",
  "tracking",
  "security alert",
  "new sign-in",
  "password changed",
  "verify it was you",
  "your account",
];

// Free mailbox providers → a message from one is more likely a real person.
const PERSONAL_PROVIDERS = [
  "gmail.com",
  "outlook.com",
  "hotmail.com",
  "yahoo.com",
  "icloud.com",
  "proton.me",
];

function includesAny(haystack: string, needles: string[]): string | null {
  for (const n of needles) {
    if (haystack.includes(n)) return n;
  }
  return null;
}

export function classifyWithRules(email: RawEmail): Classification {
  const subject = email.subject.toLowerCase();
  const body = (email.snippet + " " + email.body).toLowerCase();
  const text = subject + " " + body;
  const domain = email.fromDomain.toLowerCase();

  const make = (
    category: CategoryId,
    confidence: number,
    reason: string
  ): Classification => ({ category, confidence, reason, engine: "rules" });

  // 1) Scam / phishing — highest priority for safety.
  const scamHit = includesAny(text, SCAM_PHRASES);
  const suspiciousDomain =
    /\d{4,}/.test(domain) || // long digit runs in domain
    /-(secure|login|verify|account|support)\./.test("-" + domain) ||
    domain.split(".").length > 3; // deep subdomains
  if (scamHit && (suspiciousDomain || !PERSONAL_PROVIDERS.includes(domain))) {
    return make(
      "scam",
      scamHit && suspiciousDomain ? 0.95 : 0.8,
      `Phishing-style wording${scamHit ? ` ("${scamHit}")` : ""}${
        suspiciousDomain ? " + suspicious sender domain" : ""
      }.`
    );
  }

  // 2a) Shipping / delivery notifications → updates (checked before invoice,
  //     since "your order" also appears in receipts).
  const shippingHit = includesAny(text, [
    "shipped",
    "out for delivery",
    "tracking number",
    "on its way",
  ]);
  if (shippingHit) {
    return make("updates", 0.78, `Shipping/delivery notice ("${shippingHit}").`);
  }

  // 2b) Invoices / receipts.
  const invoiceHit = includesAny(text, INVOICE_PHRASES);
  if (invoiceHit) {
    return make(
      "invoice",
      0.85,
      `Mentions billing/receipt wording ("${invoiceHit}").`
    );
  }

  // 3) Social — check before bulk-mail rules (social mail often has an
  //    unsubscribe header too).
  if (SOCIAL_DOMAINS.some((d) => domain.endsWith(d))) {
    return make("social", 0.85, `From a social network (${domain}).`);
  }

  // 4) Newsletters — detected mainly by the List-Unsubscribe header.
  if (email.listUnsubscribe) {
    const promoHit = includesAny(text, PROMO_PHRASES);
    if (promoHit) {
      return make(
        "promotion",
        0.82,
        `Marketing wording ("${promoHit}") + unsubscribe header.`
      );
    }
    return make(
      "newsletter",
      0.8,
      "Has a List-Unsubscribe header (bulk mail)."
    );
  }

  // 5) Promotions without an unsubscribe header.
  const promoHit = includesAny(text, PROMO_PHRASES);
  if (promoHit) {
    return make("promotion", 0.7, `Marketing/sale wording ("${promoHit}").`);
  }

  // 6) Updates / notifications.
  const updateHit = includesAny(text, UPDATE_PHRASES);
  if (updateHit) {
    return make("updates", 0.68, `Account/notification wording ("${updateHit}").`);
  }

  // 7) Personal — a real person from a normal mailbox, short and no bulk markers.
  if (PERSONAL_PROVIDERS.includes(domain) && !email.listUnsubscribe) {
    return make("personal", 0.6, `Direct message from ${domain}.`);
  }

  // 8) Important fallback for everything else that looks hand-written.
  if (email.body.length < 1200 && !email.listUnsubscribe) {
    return make("important", 0.5, "Looks like a direct, personal message.");
  }

  return make("uncategorized", 0.3, "No strong signals found.");
}
