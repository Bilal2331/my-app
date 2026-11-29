# Deploying Mailnook

The app runs on **Vercel** (the app) + **Neon** (Postgres). No server to manage.
It deploys in two stages: the demo goes live first with zero secrets, then you
add secrets to unlock accounts and AI.

## Stage 1 — put the demo live (no secrets needed)

1. Go to **vercel.com** and sign up with your GitHub account.
2. **Add New → Project** → import **`Bilal2331/my-app`**.
3. Vercel auto-detects Next.js. Pick the branch to deploy
   (`claude/email-management-client-21i98w`, or merge it to `main` first).
4. Click **Deploy**.

Within ~1 minute you get a live URL (e.g. `mailnook.vercel.app`). The demo
inbox, AI-less classification, dashboard, brief and PWA install all work.

## Stage 2 — unlock accounts + AI

In Vercel → **Project → Settings → Environment Variables**, add:

| Name | Value |
|------|-------|
| `DATABASE_URL` | the Neon connection string (`postgresql://…`) |
| `AUTH_SECRET` | run `openssl rand -base64 32` and paste the output |
| `MAIL_SECRET_KEY` | another `openssl rand -base64 32` |
| `ANTHROPIC_API_KEY` | your Claude API key (enables AI) |
| `NEXTAUTH_URL` | your live URL, e.g. `https://mailnook.vercel.app` |

Optional (Google login): `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.

Then **create the database tables** once. Easiest: open your Neon project →
**SQL Editor** → paste the contents of
`prisma/migrations/0001_init/migration.sql` → Run. (Or, with the DATABASE_URL
set locally, run `npx prisma migrate deploy`.)

**Redeploy** (Vercel → Deployments → Redeploy) so the new variables take effect.
Now sign-up, login, live AI reply/compose and classification all work.

## Custom domain

Vercel → Project → **Domains** → add `mailnook.ai` (or your domain) and follow
the DNS steps. HTTPS is automatic; the PWA becomes installable on the domain.

## Notes

- Keep `DATABASE_URL` and keys **only** in Vercel's env settings — never commit them.
- Free tiers (Vercel + Neon) are enough to launch; upgrade when traffic grows.
- Before a big public launch, review `next` for any new advisories and consider
  pinning to the latest patched release.
