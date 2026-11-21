import { NextRequest, NextResponse } from "next/server";
import { fetchInbox } from "@/app/lib/mailbox";
import { classifyEmails } from "@/app/lib/classify";
import { isAiConfigured } from "@/app/lib/ai";
import type { EngineMode } from "@/app/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const engineParam = req.nextUrl.searchParams.get("engine");
  const engine: EngineMode = engineParam === "ai" ? "ai" : "rules";

  const raw = await fetchInbox("demo");
  const outcome = await classifyEmails(raw, engine);

  return NextResponse.json({
    emails: outcome.emails,
    engineUsed: outcome.engineUsed,
    fallbackReason: outcome.fallbackReason ?? null,
    aiAvailable: isAiConfigured(),
    count: outcome.emails.length,
  });
}
