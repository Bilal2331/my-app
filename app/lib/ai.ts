import Anthropic from "@anthropic-ai/sdk";
import type { CategoryId, Classification, RawEmail } from "./types";
import { CATEGORIES } from "./categories";

// AI classification with Claude. Falls back to the rules engine upstream
// whenever this throws (no key, network blocked, bad response).

const MODEL = "claude-haiku-5-5"; // fast + cheap, ideal for high-volume triage

const VALID: CategoryId[] = Object.keys(CATEGORIES) as CategoryId[];

export function isAiConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

function buildSystemPrompt(): string {
  const taxonomy = (Object.values(CATEGORIES) as (typeof CATEGORIES)[CategoryId][])
    .filter((c) => c.id !== "uncategorized")
    .map((c) => `- ${c.id}: ${c.description}`)
    .join("\n");

  return `You are an email triage classifier. For each email, pick exactly ONE category from this list:
${taxonomy}

Guidance:
- "scam" = phishing, fraud, impersonation, fake prizes, credential theft. Be decisive about these; user safety matters most.
- "invoice" = real bills, receipts, payment confirmations.
- "newsletter" = legitimate subscriptions/digests (usually have an unsubscribe link).
- "promotion" = marketing, sales, discounts.
- "important" = messages that likely need the user's attention (work, deadlines, known senders) but don't fit a more specific bucket.
Return STRICT JSON only, no prose.`;
}

interface AiItem {
  id: string;
  category: string;
  confidence: number;
  reason: string;
}

// Keep each request small enough that the JSON response never truncates.
const CHUNK_SIZE = 15;

export async function classifyWithAI(
  emails: RawEmail[]
): Promise<Map<string, Classification>> {
  if (!isAiConfigured()) {
    throw new Error("ANTHROPIC_API_KEY not configured");
  }
  if (emails.length === 0) return new Map();

  const client = new Anthropic();
  const chunks: RawEmail[][] = [];
  for (let i = 0; i < emails.length; i += CHUNK_SIZE) {
    chunks.push(emails.slice(i, i + CHUNK_SIZE));
  }

  const result = new Map<string, Classification>();
  // Chunks run in parallel; a chunk that fails leaves its emails for the
  // rules fallback upstream instead of failing the whole batch.
  await Promise.all(
    chunks.map(async (chunk) => {
      try {
        const classified = await classifyChunk(client, chunk);
        for (const [id, cls] of classified) result.set(id, cls);
      } catch {
        /* leave this chunk to the rules fallback */
      }
    })
  );
  return result;
}

async function classifyChunk(
  client: Anthropic,
  emails: RawEmail[]
): Promise<Map<string, Classification>> {
  const payload = emails.map((e) => ({
    id: e.id,
    from: `${e.fromName} <${e.from}>`,
    subject: e.subject,
    snippet: e.snippet.slice(0, 500),
    hasUnsubscribe: Boolean(e.listUnsubscribe),
  }));

  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 2048,
    system: buildSystemPrompt(),
    messages: [
      {
        role: "user",
        content: `Classify these ${emails.length} emails. Respond with a JSON object: {"items":[{"id":"...","category":"...","confidence":0-1,"reason":"short"}]}.\n\nEMAILS:\n${JSON.stringify(
          payload
        )}`,
      },
    ],
  });

  const textBlock = message.content.find((b) => b.type === "text");
  const raw = textBlock && "text" in textBlock ? textBlock.text : "";
  const parsed = JSON.parse(extractJson(raw)) as { items: AiItem[] };

  const out = new Map<string, Classification>();
  for (const item of parsed.items ?? []) {
    const category = (VALID.includes(item.category as CategoryId)
      ? item.category
      : "uncategorized") as CategoryId;
    out.set(item.id, {
      category,
      confidence: clamp01(item.confidence),
      reason: item.reason || "Classified by Claude.",
      engine: "ai",
    });
  }
  return out;
}

function clamp01(n: number): number {
  if (typeof n !== "number" || Number.isNaN(n)) return 0.7;
  return Math.max(0, Math.min(1, n));
}

// Pull the first {...} JSON object out of a model response.
function extractJson(s: string): string {
  const start = s.indexOf("{");
  const end = s.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("No JSON in AI response");
  return s.slice(start, end + 1);
}
