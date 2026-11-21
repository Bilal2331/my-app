# Sift — your inbox, sifted

Sift is an email client that connects to a user's mailbox, then **colors, tags
and declutters** every message automatically. Each email is classified (Scam,
Invoice, Newsletter, Promotion, Social, Personal, Important, Update), stamped
with a colored note, and bulk-actionable in one click (delete all spam,
unsubscribe from all newsletters, archive the noise).

> **Status: working prototype.** It runs end-to-end on a built-in demo mailbox
> with no sign-in. The AI engine and real mailbox (Gmail/Outlook OAuth) are
> wired as drop-in seams.

## Features in this prototype

- 🎨 **Color-coded inbox** — colored row stripe + category badge with a
  confidence score.
- 🤖 **Two classification engines** — a fast rules engine (works out of the
  box, no key) and an **AI engine powered by Claude** (`claude-haiku-5-5`).
  The UI lets you switch between them; AI falls back to rules if no key is set.
- 🧹 **Bulk cleanup** — "Delete all spam", "Unsubscribe newsletters", plus
  archive / mark-read / delete on any selection.
- 🔐 **Connection seam** — OAuth (Gmail/Outlook) is the intended login; the
  mailbox source is a single swappable module.
- 🏷️ **Neutral brand ("Sift")** — all brand values live in `app/lib/brand.ts`;
  swap them for your real brand in one file.

## Tech stack

- **Next.js 15** (App Router) + **TypeScript** + **Tailwind CSS**
- **@anthropic-ai/sdk** for AI classification
- Frontend + backend in one app (API routes handle classification and actions)

## Run it

```bash
npm install
npm run dev
# open http://localhost:3000  → click "Open demo inbox"
```

No environment variables are needed for the demo. To enable the AI engine:

```bash
cp .env.example .env.local
# set ANTHROPIC_API_KEY=...
```

## How it's organized

```
app/
  page.tsx            Landing page (branded)
  inbox/page.tsx      The inbox UI (color stripes, badges, bulk actions)
  api/
    emails/route.ts   GET inbox, classified by the chosen engine
    actions/route.ts  POST bulk actions (delete / archive / unsubscribe / read)
  lib/
    brand.ts          Brand name + colors (swap for your brand)
    categories.ts     Category taxonomy + colors + notes
    types.ts          Shared domain types
    rules.ts          Deterministic classifier (no key needed)
    ai.ts             Claude classifier (claude-haiku-5-5)
    classify.ts       Orchestrator: AI with rules fallback
    mailbox.ts        Mail source seam (demo today; Gmail/IMAP later)
    mockData.ts       Sample inbox
```

## Roadmap to a real product

1. **Gmail OAuth** — `app/api/auth/google/*` + implement the `gmail` branch in
   `mailbox.ts` (read via Gmail API, act via `users.messages.batchModify`).
2. **Real unsubscribe** — follow the `List-Unsubscribe` header
   (one-click `mailto:`/HTTP POST per RFC 8058).
3. **Outlook/Microsoft Graph** and generic **IMAP/SMTP** providers.
4. **Persistence** — store accounts, classifications and user rules in a DB.
5. **User rules** — "always archive mail from `@promo.*`".
6. **Mobile app** — wrap the responsive web app or share the API with a native
   client.
7. **Dashboard** — volume of scam/newsletter/invoice over time; invoice
   extraction (amount, date, vendor).

## Security notes

- OAuth is preferred so no mailbox passwords are stored.
- Before any public deployment, pin Next.js to a release with no open
  advisories and add auth, rate-limiting and per-user data isolation.
