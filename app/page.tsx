import Link from "next/link";
import { brand } from "./lib/brand";
import { CATEGORY_ORDER, CATEGORIES } from "./lib/categories";
import { SiteFooter } from "./components/SiteFooter";
import { GetTheApp } from "./components/GetTheApp";

const FEATURES = [
  {
    icon: "🎨",
    title: "Color-coded inbox",
    body: "Every email is tinted and tagged by what it actually is — scam, invoice, newsletter, personal.",
  },
  {
    icon: "🤖",
    title: "AI triage with Claude",
    body: "Claude reads each message and classifies it with a confidence score. No brittle keyword rules.",
  },
  {
    icon: "🧹",
    title: "One-click cleanup",
    body: "Delete all spam, unsubscribe from every newsletter, or archive the noise in a single click.",
  },
  {
    icon: "🔐",
    title: "Secure sign-in",
    body: "Connect Gmail or Outlook with OAuth — no passwords stored, revoke access any time.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen">
      {/* Nav */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2 text-lg font-bold text-ink">
          <span style={{ color: brand.colors.primary }}>{brand.logoGlyph}</span>
          {brand.name}
        </div>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/pricing" className="hidden font-medium text-slate-600 hover:text-ink sm:block">
            Pricing
          </Link>
          <Link href="/login" className="hidden font-medium text-slate-600 hover:text-ink sm:block">
            Sign in
          </Link>
          <Link
            href="/inbox"
            className="rounded-lg px-4 py-2 font-semibold text-white"
            style={{ background: brand.colors.primary }}
          >
            Open demo
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-6 pb-10 pt-12 text-center sm:pt-20">
        <div
          className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium"
          style={{ background: "#eef2ff", color: brand.colors.primaryDark }}
        >
          <span>◆</span> AI-powered email, cleaned automatically
        </div>
        <h1 className="mx-auto max-w-3xl text-4xl font-extrabold leading-tight tracking-tight text-ink sm:text-6xl">
          {brand.tagline}
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">
          {brand.description} Connect once and {brand.name} colors, labels and
          declutters everything that lands in your inbox.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/inbox"
            className="rounded-xl px-6 py-3 text-base font-semibold text-white shadow-card transition hover:opacity-95"
            style={{ background: brand.colors.primary }}
          >
            Try the live demo →
          </Link>
          <span className="text-sm text-slate-500">
            No sign-in needed · sample inbox included
          </span>
        </div>

        {/* Category chips */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-2">
          {CATEGORY_ORDER.filter((c) => c !== "uncategorized").map((id) => {
            const c = CATEGORIES[id];
            return (
              <span
                key={id}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium"
                style={{ background: c.tint, color: c.color }}
              >
                <span>{c.icon}</span>
                {c.note}
              </span>
            );
          })}
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border bg-white p-5 shadow-card"
              style={{ borderColor: brand.colors.border }}
            >
              <div className="text-2xl">{f.icon}</div>
              <h3 className="mt-3 font-semibold text-ink">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {f.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Get the app */}
      <GetTheApp />

      {/* Pricing CTA */}
      <section className="mx-auto max-w-6xl px-6 pb-8 text-center">
        <Link
          href="/pricing"
          className="inline-block rounded-xl px-6 py-3 text-base font-semibold text-white shadow-card"
          style={{ background: brand.colors.primary }}
        >
          See pricing →
        </Link>
      </section>

      <SiteFooter />
    </main>
  );
}
