import { ImapFlow } from "imapflow";
import { simpleParser } from "mailparser";
import type { ServerConfig } from "./providers";
import type { RawEmail } from "./types";

export interface MailConnection {
  email: string;
  password: string;
  imap: ServerConfig;
  smtp?: ServerConfig;
}

function makeClient(conn: MailConnection): ImapFlow {
  return new ImapFlow({
    host: conn.imap.host,
    port: conn.imap.port,
    secure: conn.imap.secure,
    auth: { user: conn.email, pass: conn.password },
    logger: false,
    // Keep handshakes snappy; surface auth/host errors fast.
    socketTimeout: 20000,
  });
}

/** Connect + log out. Used to validate credentials from the connect form. */
export async function verifyConnection(conn: MailConnection): Promise<void> {
  const client = makeClient(conn);
  await client.connect();
  await client.logout();
}

/** Fetch the most recent messages from INBOX and map them to RawEmail. */
export async function fetchImapInbox(
  conn: MailConnection,
  limit = 30
): Promise<RawEmail[]> {
  const client = makeClient(conn);
  await client.connect();
  const out: RawEmail[] = [];
  const lock = await client.getMailboxLock("INBOX");
  try {
    const status = client.mailbox;
    const total = status && typeof status !== "boolean" ? status.exists : 0;
    if (!total) return out;

    const start = Math.max(1, total - limit + 1);
    for await (const msg of client.fetch(
      `${start}:*`,
      { uid: true, flags: true, source: true }
    )) {
      try {
        const parsed = await simpleParser(msg.source as Buffer);
        const fromAddr = parsed.from?.value?.[0];
        const address = (fromAddr?.address ?? "unknown@unknown").toLowerCase();
        const text = parsed.text ?? stripHtml(parsed.html || "");
        const unsub = parsed.headers.get("list-unsubscribe");

        out.push({
          id: String(msg.uid),
          from: address,
          fromName: fromAddr?.name || address,
          fromDomain: address.split("@")[1] ?? "",
          to: conn.email,
          subject: parsed.subject ?? "(no subject)",
          snippet: text.replace(/\s+/g, " ").trim().slice(0, 220),
          body: text.slice(0, 4000),
          date: (parsed.date ?? new Date()).toISOString(),
          read: Boolean(msg.flags?.has("\\Seen")),
          listUnsubscribe: formatUnsub(unsub),
          hasAttachment: (parsed.attachments?.length ?? 0) > 0,
        });
      } catch {
        // Skip any message we fail to parse rather than failing the whole sync.
      }
    }
  } finally {
    lock.release();
    await client.logout().catch(() => {});
  }
  // Newest first.
  return out.reverse();
}

export type ImapAction = "delete" | "archive" | "markRead";

/** Apply an action to a set of UIDs on the live mailbox. */
export async function runImapAction(
  conn: MailConnection,
  action: ImapAction,
  uids: string[]
): Promise<void> {
  if (uids.length === 0) return;
  const client = makeClient(conn);
  await client.connect();
  const lock = await client.getMailboxLock("INBOX");
  try {
    const seq = uids.join(",");
    const opts = { uid: true } as const;
    if (action === "markRead") {
      await client.messageFlagsAdd(seq, ["\\Seen"], opts);
    } else if (action === "archive") {
      await moveTo(client, seq, ["Archive", "[Gmail]/All Mail"]);
    } else if (action === "delete") {
      // Prefer moving to Trash; fall back to flag + expunge.
      const moved = await moveTo(client, seq, [
        "Trash",
        "Deleted",
        "[Gmail]/Trash",
      ]);
      if (!moved) {
        // No Trash folder — flag \Deleted and expunge in one step.
        await client.messageDelete(seq, { uid: true });
      }
    }
  } finally {
    lock.release();
    await client.logout().catch(() => {});
  }
}

async function moveTo(
  client: ImapFlow,
  seq: string,
  candidates: string[]
): Promise<boolean> {
  for (const box of candidates) {
    try {
      await client.messageMove(seq, box, { uid: true });
      return true;
    } catch {
      // Mailbox may not exist on this provider — try the next candidate.
    }
  }
  return false;
}

function formatUnsub(h: unknown): string | undefined {
  if (!h) return undefined;
  if (typeof h === "string") return h;
  if (Array.isArray(h)) return h.join(", ");
  return String(h);
}

function stripHtml(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
