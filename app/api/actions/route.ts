import { NextRequest, NextResponse } from "next/server";
import type { BulkActionRequest, BulkActionResult } from "@/app/lib/types";
import { getConnection, CONN_COOKIE } from "@/app/lib/connectionStore";
import { runImapAction } from "@/app/lib/imap";
import { unsubscribe } from "@/app/lib/smtp";
import { fetchImapInbox } from "@/app/lib/imap";

export const dynamic = "force-dynamic";

const VERBS: Record<BulkActionRequest["action"], string> = {
  delete: "Deleted",
  archive: "Archived",
  unsubscribe: "Unsubscribed from",
  markRead: "Marked as read",
};

export async function POST(req: NextRequest) {
  let body: BulkActionRequest;
  try {
    body = (await req.json()) as BulkActionRequest;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { action, emailIds } = body;
  if (!action || !VERBS[action]) {
    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  }
  if (!Array.isArray(emailIds) || emailIds.length === 0) {
    return NextResponse.json({ error: "No emails selected" }, { status: 400 });
  }

  const conn = getConnection(req.cookies.get(CONN_COOKIE)?.value);

  // Live mailbox: perform the real IMAP/SMTP operation.
  if (conn) {
    try {
      if (action === "unsubscribe") {
        // Look up the selected messages to read their List-Unsubscribe headers.
        const inbox = await fetchImapInbox(conn, 60);
        const targets = inbox.filter((e) => emailIds.includes(e.id));
        let ok = 0;
        for (const e of targets) {
          const r = await unsubscribe(conn, e.listUnsubscribe);
          if (r.ok) ok++;
        }
        // Then archive them so they leave the inbox.
        await runImapAction(conn, "archive", emailIds);
        return NextResponse.json({
          action,
          affected: emailIds,
          message: `Unsubscribed from ${ok}/${targets.length} and archived them.`,
        } satisfies BulkActionResult);
      }

      await runImapAction(conn, action, emailIds);
      return NextResponse.json({
        action,
        affected: emailIds,
        message: `${VERBS[action]} ${emailIds.length} email${
          emailIds.length === 1 ? "" : "s"
        } in your mailbox.`,
      } satisfies BulkActionResult);
    } catch (err) {
      return NextResponse.json(
        {
          error: `Mailbox action failed: ${
            err instanceof Error ? err.message : "unknown error"
          }`,
        },
        { status: 502 }
      );
    }
  }

  // Demo mode: acknowledge without a real mailbox.
  const result: BulkActionResult = {
    action,
    affected: emailIds,
    message: `${VERBS[action]} ${emailIds.length} email${
      emailIds.length === 1 ? "" : "s"
    }. (demo)`,
  };
  return NextResponse.json(result);
}
