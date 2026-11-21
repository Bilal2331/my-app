import type { RawEmail } from "./types";
import { MOCK_EMAILS } from "./mockData";

// Seam between the app and the real mail source.
// Today it returns demo data. To go live, implement a provider here
// (Gmail API / Microsoft Graph / IMAP) and return RawEmail[].

export type MailSource = "demo" | "gmail" | "outlook" | "imap";

export async function fetchInbox(source: MailSource = "demo"): Promise<RawEmail[]> {
  switch (source) {
    case "demo":
      return MOCK_EMAILS;
    // case "gmail":  return fetchGmail(...)
    // case "outlook": return fetchGraph(...)
    // case "imap":   return fetchImap(...)
    default:
      return MOCK_EMAILS;
  }
}
