import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { fetchInbox } from "@/app/lib/mailbox";
import { fetchImapInbox } from "@/app/lib/imap";
import { classifyEmails } from "@/app/lib/classify";
import { isAiConfigured } from "@/app/lib/ai";
import { getConnection, CONN_COOKIE } from "@/app/lib/connectionStore";
import { buildBrief } from "@/app/lib/brief";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const conn = getConnection(req.cookies.get(CONN_COOKIE)?.value);
  let raw;
  try {
    raw = conn ? await fetchImapInbox(conn) : await fetchInbox("demo");
  } catch {
    raw = await fetchInbox("demo");
  }
  const { emails } = await classifyEmails(raw, "rules");
  const brief = buildBrief(emails);

  // Upgrade the one-line narrative with Claude when available.
  if (isAiConfigured()) {
    try {
      brief.narrative = await aiNarrative(brief.narrative, {
        attention: brief.needsAttention.map((e) => `${e.fromName}: ${e.subject}`),
        scamCount: brief.scamCount,
        unsubscribeCount: brief.unsubscribeCount,
        invoices: brief.invoices.length,
      });
    } catch {
      /* keep the templated narrative */
    }
  }

  return NextResponse.json({ brief, aiNarrative: isAiConfigured() });
}

async function aiNarrative(
  fallback: string,
  ctx: { attention: string[]; scamCount: number; unsubscribeCount: number; invoices: number }
): Promise<string> {
  const client = new Anthropic();
  const msg = await client.messages.create({
    model: "claude-haiku-5-5",
    max_tokens: 200,
    system:
      "Write a single warm, concise sentence summarizing someone's inbox for a morning brief. No greeting, no lists, just one friendly sentence.",
    messages: [
      {
        role: "user",
        content: `Facts: ${ctx.attention.length} need attention (${ctx.attention.join("; ")}), ${ctx.invoices} invoices, ${ctx.scamCount} scam, ${ctx.unsubscribeCount} newsletters to unsubscribe. Fallback: "${fallback}"`,
      },
    ],
  });
  const block = msg.content.find((b) => b.type === "text");
  const text = block && "text" in block ? block.text.trim() : "";
  return text || fallback;
}
