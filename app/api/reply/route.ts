import { NextRequest, NextResponse } from "next/server";
import { draftReply, type DraftReplyInput } from "@/app/lib/reply";
import { isAiConfigured } from "@/app/lib/ai";
import { limitByIp } from "@/app/lib/rateLimit";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const rl = limitByIp(req, "reply", 20, 60_000);
  if (!rl.ok) {
    return NextResponse.json({ error: "Slow down a moment and try again." }, { status: 429 });
  }
  if (!isAiConfigured()) {
    return NextResponse.json(
      { error: "AI replies need an Anthropic API key on the server." },
      { status: 503 }
    );
  }

  let body: DraftReplyInput;
  try {
    body = (await req.json()) as DraftReplyInput;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.body || !body.subject) {
    return NextResponse.json(
      { error: "Missing email content to reply to." },
      { status: 400 }
    );
  }

  try {
    const draft = await draftReply(body);
    return NextResponse.json({ draft });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Could not generate a reply.",
      },
      { status: 502 }
    );
  }
}
