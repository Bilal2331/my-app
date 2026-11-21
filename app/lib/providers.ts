// Mail provider presets. OAuth-capable providers (Gmail/Outlook) are marked so
// the UI can route them to the OAuth flow; everyone else uses IMAP/SMTP with a
// password (usually an app-specific password).

export type AuthMethod = "oauth" | "password";

export interface ServerConfig {
  host: string;
  port: number;
  secure: boolean; // true = implicit TLS (993/465); false = STARTTLS (143/587)
}

export interface Provider {
  id: string;
  label: string;
  /** Domains that map to this provider. */
  domains: string[];
  /** Preferred auth. "password" providers connect over IMAP/SMTP directly. */
  auth: AuthMethod;
  imap: ServerConfig;
  smtp: ServerConfig;
  /** Shown in the connect form (e.g. "Use an app password"). */
  note?: string;
  /** Link to where the user generates an app password. */
  appPasswordUrl?: string;
}

export const PROVIDERS: Provider[] = [
  {
    id: "gmail",
    label: "Gmail",
    domains: ["gmail.com", "googlemail.com"],
    auth: "oauth",
    imap: { host: "imap.gmail.com", port: 993, secure: true },
    smtp: { host: "smtp.gmail.com", port: 465, secure: true },
    note: "Sign in with Google (OAuth). IMAP also works with an app password.",
    appPasswordUrl: "https://myaccount.google.com/apppasswords",
  },
  {
    id: "outlook",
    label: "Outlook / Microsoft 365",
    domains: ["outlook.com", "hotmail.com", "live.com", "msn.com", "office365.com"],
    auth: "oauth",
    imap: { host: "outlook.office365.com", port: 993, secure: true },
    smtp: { host: "smtp.office365.com", port: 587, secure: false },
    note: "Sign in with Microsoft (OAuth).",
  },
  {
    id: "yahoo",
    label: "Yahoo Mail",
    domains: ["yahoo.com", "yahoo.fr", "yahoo.co.uk", "ymail.com", "rocketmail.com"],
    auth: "password",
    imap: { host: "imap.mail.yahoo.com", port: 993, secure: true },
    smtp: { host: "smtp.mail.yahoo.com", port: 465, secure: true },
    note: "Requires an app password.",
    appPasswordUrl: "https://login.yahoo.com/account/security/app-passwords",
  },
  {
    id: "icloud",
    label: "iCloud Mail",
    domains: ["icloud.com", "me.com", "mac.com"],
    auth: "password",
    imap: { host: "imap.mail.me.com", port: 993, secure: true },
    smtp: { host: "smtp.mail.me.com", port: 587, secure: false },
    note: "Requires an app-specific password.",
    appPasswordUrl: "https://account.apple.com/account/manage",
  },
  {
    id: "gmx",
    label: "GMX",
    domains: ["gmx.com", "gmx.net", "gmx.de", "gmx.co.uk", "gmx.fr"],
    auth: "password",
    imap: { host: "imap.gmx.com", port: 993, secure: true },
    smtp: { host: "mail.gmx.com", port: 587, secure: false },
    note: "Enable IMAP/POP in GMX settings first.",
  },
  {
    id: "orange",
    label: "Orange",
    domains: ["orange.fr", "wanadoo.fr", "laposte.net"],
    auth: "password",
    imap: { host: "imap.orange.fr", port: 993, secure: true },
    smtp: { host: "smtp.orange.fr", port: 465, secure: true },
    note: "Generate a dedicated mail password in your Orange account.",
  },
  {
    id: "free",
    label: "Free.fr",
    domains: ["free.fr"],
    auth: "password",
    imap: { host: "imap.free.fr", port: 993, secure: true },
    smtp: { host: "smtp.free.fr", port: 465, secure: true },
  },
  {
    id: "juno",
    label: "Juno",
    domains: ["juno.com"],
    auth: "password",
    imap: { host: "imap.juno.com", port: 993, secure: true },
    smtp: { host: "smtp.juno.com", port: 587, secure: false },
  },
  {
    id: "aol",
    label: "AOL Mail",
    domains: ["aol.com"],
    auth: "password",
    imap: { host: "imap.aol.com", port: 993, secure: true },
    smtp: { host: "smtp.aol.com", port: 465, secure: true },
    note: "Requires an app password.",
    appPasswordUrl: "https://login.aol.com/account/security",
  },
  {
    id: "zoho",
    label: "Zoho Mail",
    domains: ["zoho.com", "zohomail.com"],
    auth: "password",
    imap: { host: "imap.zoho.com", port: 993, secure: true },
    smtp: { host: "smtp.zoho.com", port: 465, secure: true },
  },
  {
    id: "yandex",
    label: "Yandex Mail",
    domains: ["yandex.com", "yandex.ru", "ya.ru"],
    auth: "password",
    imap: { host: "imap.yandex.com", port: 993, secure: true },
    smtp: { host: "smtp.yandex.com", port: 465, secure: true },
    note: "Requires an app password.",
  },
  {
    id: "mailru",
    label: "Mail.ru",
    domains: ["mail.ru", "bk.ru", "inbox.ru", "list.ru"],
    auth: "password",
    imap: { host: "imap.mail.ru", port: 993, secure: true },
    smtp: { host: "smtp.mail.ru", port: 465, secure: true },
    note: "Requires an app password.",
  },
];

export interface DetectResult {
  provider: Provider | null;
  /** When null, the user must enter IMAP/SMTP settings manually. */
  isCustom: boolean;
  domain: string;
}

export function detectProvider(email: string): DetectResult {
  const domain = (email.split("@")[1] ?? "").toLowerCase().trim();
  if (!domain) return { provider: null, isCustom: true, domain: "" };
  const provider =
    PROVIDERS.find((p) => p.domains.includes(domain)) ?? null;
  return { provider, isCustom: !provider, domain };
}

/** A blank template for ISPs we don't have presets for — guess from the domain. */
export function customProviderTemplate(domain: string): Provider {
  return {
    id: "custom",
    label: domain || "Custom",
    domains: [domain],
    auth: "password",
    imap: { host: domain ? `imap.${domain}` : "", port: 993, secure: true },
    smtp: { host: domain ? `smtp.${domain}` : "", port: 465, secure: true },
    note: "Enter your provider's IMAP/SMTP server if the guess is wrong.",
  };
}
