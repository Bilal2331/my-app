import nodemailer from "nodemailer";
import type { MailConnection } from "./imap";

// SMTP send + List-Unsubscribe handling for ISP/IMAP accounts.

export async function sendMail(
  conn: MailConnection,
  opts: { to: string; subject: string; text: string }
): Promise<void> {
  if (!conn.smtp) throw new Error("No SMTP server configured");
  const transport = nodemailer.createTransport({
    host: conn.smtp.host,
    port: conn.smtp.port,
    secure: conn.smtp.secure,
    auth: { user: conn.email, pass: conn.password },
  });
  await transport.sendMail({
    from: conn.email,
    to: opts.to,
    subject: opts.subject,
    text: opts.text,
  });
}

export interface UnsubTarget {
  http?: string;
  mailto?: { address: string; subject: string };
}

/** Parse a raw List-Unsubscribe header into actionable targets. */
export function parseUnsubscribe(header: string | undefined): UnsubTarget {
  const target: UnsubTarget = {};
  if (!header) return target;
  // Header looks like: <https://x/unsub>, <mailto:unsub@x?subject=...>
  const parts = header.match(/<([^>]+)>/g)?.map((s) => s.slice(1, -1)) ?? [];
  for (const p of parts) {
    if (p.startsWith("http")) target.http = p;
    else if (p.startsWith("mailto:")) {
      const url = new URL(p);
      target.mailto = {
        address: url.pathname,
        subject: url.searchParams.get("subject") || "unsubscribe",
      };
    }
  }
  return target;
}

/**
 * Attempt to unsubscribe. Prefers the HTTPS endpoint (RFC 8058 one-click),
 * falls back to sending the mailto unsubscribe over SMTP.
 * Returns a short human-readable result.
 */
export async function unsubscribe(
  conn: MailConnection,
  header: string | undefined
): Promise<{ ok: boolean; method: string }> {
  const target = parseUnsubscribe(header);
  if (target.http) {
    try {
      const res = await fetch(target.http, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "List-Unsubscribe=One-Click",
      });
      return { ok: res.ok, method: "http" };
    } catch {
      // fall through to mailto
    }
  }
  if (target.mailto && conn.smtp) {
    try {
      await sendMail(conn, {
        to: target.mailto.address,
        subject: target.mailto.subject,
        text: "Please unsubscribe me from this list.",
      });
      return { ok: true, method: "mailto" };
    } catch {
      return { ok: false, method: "mailto" };
    }
  }
  return { ok: false, method: "none" };
}
