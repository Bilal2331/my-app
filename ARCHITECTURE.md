# MailCove — Architecture

_Email that sorts itself: an AI-native email client, growing into a branded email service._

## Two products, two scaling profiles

MailCove is built in two layers that scale very differently. Keeping them
separate is the core design decision.

### 1. The Client (ship first, scales cheaply)
Connects a user's **existing** mailbox (Gmail/Outlook via OAuth, or any provider
via IMAP/SMTP) and adds the value on top: AI triage, color + tags, cleanup, AI
reply and compose.

- **No mailbox hosting.** We never store mail; we read/act through the user's own
  provider.
- Scales to a very large audience cheaply — cost is app servers + AI tokens only.
- This is the product to launch to a big audience.

### 2. The Mailbox service (phase 2, scales with infrastructure)
Gives the user a real `name@mailcove.com` address they send and receive from.

- Needs a mail host + domain + DNS (MX/SPF/DKIM/DMARC).
- Start managed (**Migadu**: flat-rate, unlimited mailboxes, API) → migrate to
  **self-hosted** (Stalwart/Mailcow on a cluster) + **Amazon SES** for sending as
  volume grows.
- The mail layer is abstracted behind one seam (`lib/mailbox.ts`,
  `lib/providers.ts`) so the provider can change without rewriting the app.

## Tech stack

| Concern | Choice |
|---|---|
| Framework | Next.js 15 (App Router) + TypeScript |
| UI | React + Tailwind, brand in `app/lib/brand.ts` |
| AI | Claude — `claude-haiku-5-5` (classify), `claude-sonnet-5-5` (reply/compose) |
| Mail (client) | IMAP (`imapflow`) + SMTP (`nodemailer`) + OAuth |
| Database | PostgreSQL (Neon / Supabase) via Prisma |
| Auth | Auth.js (NextAuth) — email + Google/Microsoft OAuth |
| Billing | Stripe (Free / Pro) |
| Hosting | Vercel (HTTPS, CI from GitHub) |
| Tests | Vitest |

## Data model (what the database stores)

- **User** — id, email, name, auth identity, created_at, plan.
- **Account / Session / VerificationToken** — Auth.js tables (OAuth logins, sessions).
- **Mailbox** — per user: provider, address, auth type, **encrypted** credentials
  (OAuth refresh token or IMAP password), host/port, last_sync.
- **Rule** — user automation rules (field, contains, action, label, order).
- **Classification** — cache keyed by message-id → category, confidence, engine.
  Avoids re-running the AI every sync (cost saver).
- **SendLog** — each send (to, timestamp) for quota + abuse monitoring.
- **Subscription** — plan, status, Stripe ids, period_end, usage counters.

**Never stored:** full email bodies (privacy + size) — fetched live from IMAP.
**Always encrypted at rest:** mailbox credentials and tokens.

## AI & cost model (SaaS: operator pays)

- Free tier runs the **rules engine** (zero tokens) — the free plan costs us nothing.
- Pro unlocks AI classification, reply, compose, daily brief.
- Classifications are **cached** by message-id and run on cheap Haiku in batches.

## Sending, quota & anti-abuse

- Per-account limits: **100 included/month, 3000/day hard cap, 30/minute burst**
  (`lib/quota.ts`; moves from in-memory to the DB).
- Signup verification; monitor bounce/complaint rates; suspend abusers fast to
  protect sender reputation.
- SSRF guard on user-supplied IMAP/SMTP hosts.

## Deployment

- Vercel, auto-deploy from the GitHub branch; HTTPS enables the PWA install.
- Secrets (DATABASE_URL, ANTHROPIC_API_KEY, OAuth, Stripe) in Vercel env vars.
- Pin Next.js to a release with no open advisories before public launch.

## Roadmap

1. **Foundation** — DB + Auth, migrate rules/quota to the DB. _(in progress)_
2. **Monetize** — Stripe, Free/Pro plans, usage limits.
3. **Launch the Client** to a broad audience; add OAuth for Gmail/Outlook.
4. **Mailbox service** — Migadu provisioning + DNS, webmail on the existing UI.
5. **Scale** — self-hosted mail (Stalwart/Mailcow) + SES when volume justifies it.
