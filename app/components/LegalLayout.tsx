import Link from "next/link";
import { brand } from "../lib/brand";
import { SiteFooter } from "./SiteFooter";

export function LegalLayout({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen" style={{ background: brand.colors.canvas }}>
      <header className="mx-auto flex max-w-2xl items-center justify-between px-6 py-5">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold" style={{ color: brand.colors.ink }}>
          <span style={{ color: brand.colors.primary }}>{brand.logoGlyph}</span>
          {brand.name}
        </Link>
        <Link href="/pricing" className="text-sm font-semibold" style={{ color: brand.colors.primary }}>
          Pricing
        </Link>
      </header>

      <article className="mx-auto max-w-2xl px-6 py-6">
        <h1 className="text-3xl font-extrabold tracking-tight" style={{ color: brand.colors.ink }}>{title}</h1>
        <p className="mt-2 text-sm text-slate-400">Last updated: {updated}</p>

        {/* Template notice — remove once reviewed by counsel. */}
        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          ⚠️ Template — replace the bracketed placeholders and have this reviewed by
          a lawyer before launch. This is not legal advice.
        </div>

        <div className="legal mt-6">{children}</div>
      </article>

      <SiteFooter />

      <style>{`
        .legal h2 { font-size: 1.05rem; font-weight: 700; margin: 1.6rem 0 .5rem; color: ${brand.colors.ink}; }
        .legal p, .legal li { color: #475569; line-height: 1.65; font-size: .95rem; }
        .legal p { margin: .5rem 0; }
        .legal ul { margin: .5rem 0 .5rem 1.1rem; list-style: disc; }
        .legal li { margin: .25rem 0; }
        .legal a { color: ${brand.colors.primary}; text-decoration: underline; }
      `}</style>
    </main>
  );
}
