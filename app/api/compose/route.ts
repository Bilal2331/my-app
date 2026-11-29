import { NextRequest, NextResponse } from "next/server";
import { draftCompose, type DraftComposeInput } from "@/app/lib/reply";
import { isAiConfigured } from "@/app/lib/ai";
import { limitByIp } from "@/app/lib/rateLimit";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const rl = limitByIp(req, "compose", 20, 60_000);
  if (!rl.ok) {
    return NextResponse.json({ error: "Slow down a moment and try again." }, { status: 429 });
  }
  if (!isAiConfigured()) {
    return NextResponse.json(
      { error: "AI drafting needs an Anthropic API key on the server." },
      { status: 503 }
    );
  }
  let body: DraftComposeInput;
  try {
    body = (await req.json()) as DraftComposeInput;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  if (!body.instruction?.trim()) {
    return NextResponse.json({ error: "Tell the AI what to write." }, { status: 400 });
  }
  try {
    const draft = await draftCompose(body);
    return NextResponse.json(draft);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not draft the email." },
      { status: 502 }
    );
  }
}
