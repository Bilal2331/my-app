import type { CategoryId, ClassifiedEmail } from "./types";

// User-defined automation rules, e.g. "if sender domain contains promo → archive".
// Pure + deterministic so it can be unit-tested and applied on the client.

export type RuleField = "sender" | "subject" | "domain";
export type RuleAction = "archive" | "delete" | "markRead" | "label";

export interface UserRule {
  id: string;
  field: RuleField;
  /** Case-insensitive substring to match. */
  contains: string;
  action: RuleAction;
  /** Target category when action is "label". */
  label?: CategoryId;
}

export interface RuleOutcome {
  action: RuleAction;
  label?: CategoryId;
  ruleId: string;
}

interface Matchable {
  from: string;
  fromName: string;
  fromDomain: string;
  subject: string;
}

export function matchRule(email: Matchable, rule: UserRule): boolean {
  const needle = rule.contains.trim().toLowerCase();
  if (!needle) return false;
  switch (rule.field) {
    case "sender":
      return (
        email.from.toLowerCase().includes(needle) ||
        email.fromName.toLowerCase().includes(needle)
      );
    case "domain":
      return email.fromDomain.toLowerCase().includes(needle);
    case "subject":
      return email.subject.toLowerCase().includes(needle);
    default:
      return false;
  }
}

/**
 * Apply rules in order; the first matching rule wins per email.
 * Returns a map of email id → the outcome to apply.
 */
export function applyUserRules(
  emails: ClassifiedEmail[],
  rules: UserRule[]
): Map<string, RuleOutcome> {
  const out = new Map<string, RuleOutcome>();
  if (rules.length === 0) return out;
  for (const email of emails) {
    for (const rule of rules) {
      if (matchRule(email, rule)) {
        out.set(email.id, { action: rule.action, label: rule.label, ruleId: rule.id });
        break;
      }
    }
  }
  return out;
}

export const RULES_STORAGE_KEY = "sift_rules";

/** Load rules from the browser (client-only; safe no-op elsewhere). */
export function loadUserRules(): UserRule[] {
  try {
    const raw = globalThis.localStorage?.getItem(RULES_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as UserRule[]) : [];
  } catch {
    return [];
  }
}

export function saveUserRules(rules: UserRule[]): void {
  try {
    globalThis.localStorage?.setItem(RULES_STORAGE_KEY, JSON.stringify(rules));
  } catch {
    /* storage unavailable */
  }
}

export function describeRule(rule: UserRule): string {
  const fieldLabel = { sender: "Sender", subject: "Subject", domain: "Domain" }[rule.field];
  const actionLabel =
    rule.action === "label"
      ? `label as ${rule.label ?? "?"}`
      : { archive: "archive", delete: "delete", markRead: "mark as read" }[rule.action];
  return `${fieldLabel} contains “${rule.contains}” → ${actionLabel}`;
}
