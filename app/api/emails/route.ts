import { NextRequest, NextResponse } from "next/server";
import { fetchInbox } from "@/app/lib/mailbox";
import { fetchImapInbox } from "@/app/lib/imap";
import { classifyEmails } from "@/app/lib/classify";
import { isAiConfigured } from "@/app/lib/ai";
import { getConnection, CONN_COOKIE } from "@/app/lib/connectionStore";
import type { EngineMode } from "@/app/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const engineParam = req.nextUrl.searchParams.get("engine");
  const engine: EngineMode = engineParam === "ai" ? "ai" : "rules";

  const conn = getConnection(req.cookies.get(CONN_COOKIE)?.value);

  let raw;
  let source: "live" | "demo" = "demo";
  if (conn) {
    try {
      raw = await fetchImapInbox(conn);
      source = "live";
    } catch {
      raw = await fetchInbox("demo");
    }
  } else {
    raw = await fetchInbox("demo");
  }

  const outcome = await classifyEmails(raw, engine);

  return NextResponse.json({
    emails: outcome.emails,
    engineUsed: outcome.engineUsed,
    fallbackReason: outcome.fallbackReason ?? null,
    aiAvailable: isAiConfigured(),
    source,
    connectedEmail: conn?.email ?? null,
    count: outcome.emails.length,
  });
}
