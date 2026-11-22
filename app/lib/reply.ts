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
