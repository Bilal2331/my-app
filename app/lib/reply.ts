import Anthropic from "@anthropic-ai/sdk";
import { isAiConfigured } from "./ai";

// AI reply drafting. Claude reads the original email and writes a reply.
// Both the user's optional instruction and the target language are free-form,
// so the user can describe what to say in any language and get the reply back
// in whatever language they choose.

const MODEL = "claude-sonnet-5-5"; // better prose than Haiku for drafting

export interface DraftReplyInput {
  from: string;
  fromName: string;
  subject: string;
  body: string;
  /** Optional: what the user wants to say, in ANY language. */
  instruction?: string;
  /** Target language label, or "auto" to match the original email. */
  language?: string;
  /** Optional sender display name to sign off with. */
  signAs?: string;
}

function buildSystem(language: string | undefined, hasInstruction: boolean): string {
  const lang =
    !language || language.toLowerCase() === "auto"
      ? "Write the reply in the SAME language as the original email."
      : `Write the reply in ${language}, regardless of the email's language.`;

  return [
    "You draft email replies on behalf of the user.",
    hasInstruction
      ? "The user has told you what they want to say — base the reply on that intent, expanding it into a complete, natural message."
      : "The user gave no instructions — read the email and draft a sensible, helpful reply that moves the conversation forward.",
    lang,
    "Match the tone of the original (formal vs casual).",
    "Output ONLY the reply body text — no subject line, no 'Here is your draft', no meta commentary, no placeholders like [Your name] unless the user asked.",
    "Keep it concise and ready to send.",
  ].join(" ");
}

export interface DraftComposeInput {
  /** What the user wants to say, in ANY language. */
  instruction: string;
  /** Target language label, or "auto". */
  language?: string;
  /** Optional recipient, for tone/context. */
  to?: string;
}

/** Draft a brand-new email (not a reply) from a free-form instruction. */
export async function draftCompose(input: DraftComposeInput): Promise<{ subject: string; body: string }> {
  if (!isAiConfigured()) throw new Error("ANTHROPIC_API_KEY not configured");

  const lang =
    !input.language || input.language.toLowerCase() === "auto"
      ? "Write in the language the instruction is written in."
      : `Write in ${input.language}.`;

  const client = new Anthropic();
  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 1024,
    system: [
      "You write complete emails from a short instruction.",
      lang,
      "Return STRICT JSON only: {\"subject\":\"...\",\"body\":\"...\"}.",
      "The subject is short; the body is ready to send with no placeholders unless asked.",
    ].join(" "),
    messages: [
      {
        role: "user",
        content: `${input.to ? `Recipient: ${input.to}\n` : ""}Instruction: ${input.instruction}`,
      },
    ],
  });

  const block = message.content.find((b) => b.type === "text");
  const raw = block && "text" in block ? block.text : "";
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("No JSON in AI response");
  const parsed = JSON.parse(raw.slice(start, end + 1)) as { subject?: string; body?: string };
  return { subject: parsed.subject ?? "", body: parsed.body ?? "" };
}

export async function draftReply(input: DraftReplyInput): Promise<string> {
  if (!isAiConfigured()) {
    throw new Error("ANTHROPIC_API_KEY not configured");
  }

  const client = new Anthropic();
  const parts: string[] = [
    `ORIGINAL EMAIL`,
    `From: ${input.fromName} <${input.from}>`,
    `Subject: ${input.subject}`,
    ``,
    input.body.slice(0, 6000),
  ];
  if (input.instruction && input.instruction.trim()) {
    parts.push(``, `WHAT THE USER WANTS TO SAY (any language):`, input.instruction.trim());
  }
  if (input.signAs) {
    parts.push(``, `Sign off as: ${input.signAs}`);
  }

  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 1024,
    system: buildSystem(input.language, Boolean(input.instruction?.trim())),
    messages: [{ role: "user", content: parts.join("\n") }],
  });

  const textBlock = message.content.find((b) => b.type === "text");
  const text = textBlock && "text" in textBlock ? textBlock.text : "";
  return text.trim();
}
