import type {
  ClassifiedEmail,
  EngineMode,
  RawEmail,
} from "./types";
import { classifyWithRules } from "./rules";
import { classifyWithAI, isAiConfigured } from "./ai";

export interface ClassifyOutcome {
  emails: ClassifiedEmail[];
  engineUsed: EngineMode;
  /** Set when AI was requested but we fell back to rules. */
  fallbackReason?: string;
}

export async function classifyEmails(
  emails: RawEmail[],
  requested: EngineMode
): Promise<ClassifyOutcome> {
  if (requested === "ai") {
    if (!isAiConfigured()) {
      return {
        emails: withRules(emails),
        engineUsed: "rules",
        fallbackReason: "No Anthropic API key configured.",
      };
    }
    try {
      const aiMap = await classifyWithAI(emails);
      const out = emails.map((e) => {
        const ai = aiMap.get(e.id);
        return {
          ...e,
          classification: ai ?? classifyWithRules(e),
        } satisfies ClassifiedEmail;
      });
      return { emails: out, engineUsed: "ai" };
    } catch (err) {
      return {
        emails: withRules(emails),
        engineUsed: "rules",
        fallbackReason:
          err instanceof Error ? err.message : "AI classification failed.",
      };
    }
  }

  return { emails: withRules(emails), engineUsed: "rules" };
}

function withRules(emails: RawEmail[]): ClassifiedEmail[] {
  return emails.map((e) => ({ ...e, classification: classifyWithRules(e) }));
}
