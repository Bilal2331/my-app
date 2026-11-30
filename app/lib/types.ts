// Core domain types for MailCove

export type CategoryId =
  | "important"
  | "scam"
  | "newsletter"
  | "invoice"
  | "social"
  | "promotion"
  | "personal"
  | "updates"
  | "uncategorized";

export interface Category {
  id: CategoryId;
  label: string;
  /** Short human note shown as a tag on the email, e.g. "Scam", "Invoice". */
  note: string;
  /** Main accent color (hex). Used for the row stripe and badge text. */
  color: string;
  /** Soft tint background (hex) for the badge. */
  tint: string;
  /** Emoji icon used in the UI. */
  icon: string;
  /** Short description for the sidebar / tooltips. */
  description: string;
}

export interface RawEmail {
  id: string;
  from: string;
  fromName: string;
  fromDomain: string;
  to: string;
  subject: string;
  snippet: string;
  body: string;
  date: string; // ISO string
  read: boolean;
  /** Present when the email exposes a List-Unsubscribe header. */
  listUnsubscribe?: string;
  hasAttachment?: boolean;
}

export interface Classification {
  category: CategoryId;
  /** 0..1 confidence from the engine. */
  confidence: number;
  /** Short explanation of why this category was chosen. */
  reason: string;
  engine: "rules" | "ai";
}

export interface ClassifiedEmail extends RawEmail {
  classification: Classification;
}

export type EngineMode = "rules" | "ai";

export interface BulkActionRequest {
  action: "delete" | "archive" | "unsubscribe" | "markRead";
  emailIds: string[];
}

export interface BulkActionResult {
  action: BulkActionRequest["action"];
  affected: string[];
  message: string;
}
