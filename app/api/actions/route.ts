import { NextRequest, NextResponse } from "next/server";
import type { BulkActionRequest, BulkActionResult } from "@/app/lib/types";

export const dynamic = "force-dynamic";

const VERBS: Record<BulkActionRequest["action"], string> = {
  delete: "Deleted",
  archive: "Archived",
  unsubscribe: "Unsubscribed from",
  markRead: "Marked as read",
};

// In the prototype this validates and acknowledges the action. When a real
// mailbox is connected, perform the IMAP/Gmail operation here before responding.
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
    return NextResponse.json(
      { error: "No emails selected" },
      { status: 400 }
    );
  }

  const result: BulkActionResult = {
    action,
    affected: emailIds,
    message: `${VERBS[action]} ${emailIds.length} email${
      emailIds.length === 1 ? "" : "s"
    }.`,
  };

  return NextResponse.json(result);
}
