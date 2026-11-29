import Link from "next/link";
import { brand } from "../lib/brand";
import { SiteFooter } from "../components/SiteFooter";

const FREE = [
  "Connect 1 mailbox (Gmail, Outlook, IMAP)",
  "Color-coded inbox + smart tags",
  "Rules engine (automations)",
  "One-click cleanup: delete spam, unsubscribe",
  "20 AI actions / month",
];

const PRO = [
  "Everything in Free",
  "Unlimited mailboxes",
  "Unlimited AI classification",
  "AI reply & compose, in any language",
  "Daily Brief",
  "Priority support",
];

export default function PricingPage() {
  return (
    <main className="min-h-screen" style={{ background: brand.colors.canvas }}>
      {/* Nav */}
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold" style={{ color: brand.colors.ink }}>
          <span style={{ color: brand.colors.primary }}>{brand.logoGlyph}</span>
          {brand.name}
        </Link>
        <Link href="/signup" className="rounded-lg px-4 py-2 text-sm font-semibold text-white" style={{ background: brand.colors.primary }}>
          Get started
        </Link>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-5xl px-6 pb-6 pt-10 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight" style={{ color: brand.colors.ink }}>
          Simple, honest pricing
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-lg text-slate-600">
          Start free. Upgrade when the AI saves you real time. Cancel anytime.
        </p>
      </section>

      {/* Plans */}
      <section className="mx-auto grid max-w-3xl gap-5 px-6 py-8 sm:grid-cols-2">
        {/* Free */}
        <div className="flex flex-col rounded-2xl border bg-white p-6 shadow-sm" style={{ borderColor: brand.colors.border }}>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Free</h2>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-4xl font-extrabold" style={{ color: brand.colors.ink }}>$0</span>
            <span className="text-sm text-slate-400">/ forever</span>
          </div>
          <p className="mt-1 text-sm text-slate-500">A clean inbox, on the house.</p>
          <ul className="mt-5 flex flex-1 flex-col gap-2.5 text-sm text-slate-600">
            {FREE.map((f) => <Feature key={f}>{f}</Feature>)}
          </ul>
          <Link href="/signup" className="mt-6 rounded-lg border px-4 py-2.5 text-center text-sm font-semibold" style={{ borderColor: brand.colors.border, color: brand.colors.ink }}>
            Start free
          </Link>
        </div>

        {/* Pro */}
        <div className="relative flex flex-col rounded-2xl border-2 bg-white p-6 shadow-card" style={{ borderColor: brand.colors.primary }}>
          <span className="absolute -top-3 left-6 rounded-full px-2.5 py-0.5 text-xs font-bold text-white" style={{ background: brand.colors.primary }}>
            Most popular
          </span>
          <h2 className="text-sm font-semibold uppercase tracking-wide" style={{ color: brand.colors.primary }}>Pro</h2>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-4xl font-extrabold" style={{ color: brand.colors.ink }}>$7.99</span>
            <span className="text-sm text-slate-400">/ month</span>
          </div>
          <p className="mt-1 text-sm text-slate-500">Or $79/year — two months free.</p>
          <ul className="mt-5 flex flex-1 flex-col gap-2.5 text-sm text-slate-600">
            {PRO.map((f) => <Feature key={f} pro>{f}</Feature>)}
          </ul>
          <Link href="/signup" className="mt-6 rounded-lg px-4 py-2.5 text-center text-sm font-semibold text-white" style={{ background: brand.colors.primary }}>
            Start 7-day free trial
          </Link>
        </div>
      </section>

      <p className="mx-auto max-w-xl px-6 pb-10 text-center text-xs text-slate-400">
        Prices in USD. Taxes may apply. You can cancel or downgrade at any time from
        your account. See our{" "}
        <Link href="/refunds" className="underline">refund policy</Link>.
      </p>

      <SiteFooter />
    </main>
  );
}

function Feature({ children, pro }: { children: React.ReactNode; pro?: boolean }) {
  return (
    <li className="flex items-start gap-2">
      <span style={{ color: pro ? brand.colors.primary : brand.colors.accent }}>✓</span>
      <span>{children}</span>
    </li>
  );
}
