import type { ClassifiedEmail } from "./types";

// Daily Brief: a morning summary of the inbox. The structured part is computed
// deterministically (works for everyone, no AI). A narrative line is templated
// by default and can be upgraded by Claude when a key is configured.

export interface BriefEmail {
  id: string;
  fromName: string;
  subject: string;
  category: string;
}

export interface Brief {
  greeting: string;
  total: number;
  unread: number;
  needsAttention: BriefEmail[];
  invoices: BriefEmail[];
  scamCount: number;
  unsubscribeCount: number;
  narrative: string;
}

export function greetingFor(date = new Date()): string {
  const h = date.getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

export function buildBrief(emails: ClassifiedEmail[], now = new Date()): Brief {
  const unread = emails.filter((e) => !e.read).length;

  const needsAttention = emails
    .filter(
      (e) =>
        e.classification.category === "important" ||
        e.classification.category === "personal"
    )
    .slice(0, 5)
    .map(toBriefEmail);

  const invoices = emails
    .filter((e) => e.classification.category === "invoice")
    .slice(0, 5)
    .map(toBriefEmail);

  const scamCount = emails.filter((e) => e.classification.category === "scam").length;
  const unsubscribeCount = emails.filter(
    (e) =>
      (e.classification.category === "newsletter" ||
        e.classification.category === "promotion") &&
      e.listUnsubscribe
  ).length;

  return {
    greeting: greetingFor(now),
    total: emails.length,
    unread,
    needsAttention,
    invoices,
    scamCount,
    unsubscribeCount,
    narrative: templateNarrative({
      unread,
      attention: needsAttention.length,
      scamCount,
      unsubscribeCount,
      invoices: invoices.length,
    }),
  };
}

function toBriefEmail(e: ClassifiedEmail): BriefEmail {
  return {
    id: e.id,
    fromName: e.fromName,
    subject: e.subject,
    category: e.classification.category,
  };
}

export function templateNarrative(x: {
  unread: number;
  attention: number;
  scamCount: number;
  unsubscribeCount: number;
  invoices: number;
}): string {
  const parts: string[] = [];
  if (x.attention > 0)
    parts.push(`${x.attention} message${x.attention === 1 ? "" : "s"} to reply to`);
  if (x.invoices > 0)
    parts.push(`${x.invoices} invoice${x.invoices === 1 ? "" : "s"} to review`);
  if (x.scamCount > 0)
    parts.push(`${x.scamCount} likely scam${x.scamCount === 1 ? "" : "s"} to clear`);
  if (x.unsubscribeCount > 0)
    parts.push(`${x.unsubscribeCount} newsletter${x.unsubscribeCount === 1 ? "" : "s"} you could unsubscribe from`);

  if (parts.length === 0) return "Your inbox is calm — nothing needs attention right now.";
  const last = parts.pop()!;
  const joined = parts.length ? `${parts.join(", ")} and ${last}` : last;
  return `You have ${joined}.`;
}
