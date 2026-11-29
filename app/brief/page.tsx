"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { brand } from "../lib/brand";
import { CATEGORIES } from "../lib/categories";
import type { Brief } from "../lib/brief";

export default function BriefPage() {
  const [brief, setBrief] = useState<Brief | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/brief", { cache: "no-store" });
        const data = await res.json();
        setBrief(data.brief);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <main className="min-h-screen" style={{ background: brand.colors.canvas }}>
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2 text-lg font-bold" style={{ color: brand.colors.ink }}>
            <span style={{ color: brand.colors.primary }}>{brand.logoGlyph}</span>
            {brand.name}
            <span className="ml-1 text-sm font-medium text-slate-400">· Daily Brief</span>
          </div>
          <Link href="/inbox" className="rounded-lg px-4 py-2 text-sm font-semibold text-white" style={{ background: brand.colors.primary }}>
            Open inbox →
          </Link>
        </div>

        {loading || !brief ? (
          <div className="py-16 text-center text-sm text-slate-400">Preparing your brief…</div>
        ) : (
          <div className="flex flex-col gap-5">
            {/* Hero */}
            <div className="rounded-2xl border bg-white p-6 shadow-sm" style={{ borderColor: brand.colors.border }}>
              <h1 className="text-2xl font-extrabold" style={{ color: brand.colors.ink }}>
                {brief.greeting} 👋
              </h1>
              <p className="mt-2 text-base leading-relaxed text-slate-600">{brief.narrative}</p>
              <div className="mt-4 flex gap-5 text-sm text-slate-500">
                <span><b style={{ color: brand.colors.ink }}>{brief.total}</b> emails</span>
                <span><b style={{ color: brand.colors.ink }}>{brief.unread}</b> unread</span>
              </div>
            </div>

            {/* Needs attention */}
            {brief.needsAttention.length > 0 && (
              <Section title="Needs your attention">
                {brief.needsAttention.map((e) => (
                  <Row key={e.id} email={e} />
                ))}
              </Section>
            )}

            {/* Invoices */}
            {brief.invoices.length > 0 && (
              <Section title="Invoices & receipts">
                {brief.invoices.map((e) => (
                  <Row key={e.id} email={e} />
                ))}
              </Section>
            )}

            {/* Cleanup */}
            {(brief.scamCount > 0 || brief.unsubscribeCount > 0) && (
              <div className="rounded-2xl border bg-white p-5 shadow-sm" style={{ borderColor: brand.colors.border }}>
                <h2 className="mb-3 text-sm font-semibold" style={{ color: brand.colors.ink }}>Quick cleanup</h2>
                <div className="flex flex-wrap gap-2">
                  {brief.scamCount > 0 && (
                    <Link href="/inbox?filter=scam" className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50">
                      🗑️ {brief.scamCount} scam to clear
                    </Link>
                  )}
                  {brief.unsubscribeCount > 0 && (
                    <Link href="/inbox?filter=newsletter" className="rounded-lg border px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50" style={{ borderColor: brand.colors.border }}>
                      🔕 {brief.unsubscribeCount} newsletters to unsubscribe
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border bg-white p-5 shadow-sm" style={{ borderColor: brand.colors.border }}>
      <h2 className="mb-3 text-sm font-semibold" style={{ color: brand.colors.ink }}>{title}</h2>
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  );
}

function Row({ email }: { email: { fromName: string; subject: string; category: string } }) {
  const cat = CATEGORIES[email.category as keyof typeof CATEGORIES] ?? CATEGORIES.uncategorized;
  return (
    <div className="flex items-center gap-3 border-l-2 pl-3" style={{ borderColor: cat.color }}>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-semibold" style={{ color: brand.colors.ink }}>{email.fromName}</div>
        <div className="truncate text-sm text-slate-500">{email.subject}</div>
      </div>
      <span className="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ background: `color-mix(in srgb, ${cat.color} 15%, transparent)`, color: cat.color }}>
        {cat.icon} {cat.note}
      </span>
    </div>
  );
}
