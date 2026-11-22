"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { brand } from "../lib/brand";
import { CATEGORIES, CATEGORY_ORDER } from "../lib/categories";
import type { ClassifiedEmail } from "../lib/types";

export default function DashboardPage() {
  const [emails, setEmails] = useState<ClassifiedEmail[]>([]);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState<"live" | "demo">("demo");

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/emails?engine=rules", { cache: "no-store" });
        const data = await res.json();
        setEmails(data.emails ?? []);
        setSource(data.source ?? "demo");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const stats = useMemo(() => {
    const counts: Record<string, number> = {};
    let unread = 0;
    let unsubscribable = 0;
    for (const e of emails) {
      counts[e.classification.category] = (counts[e.classification.category] ?? 0) + 1;
      if (!e.read) unread++;
      if (
        (e.classification.category === "newsletter" ||
          e.classification.category === "promotion") &&
        e.listUnsubscribe
      )
        unsubscribable++;
    }
    const scam = counts["scam"] ?? 0;
    const invoices = counts["invoice"] ?? 0;
    // Rough, clearly-labelled estimate: seconds saved not triaging each by hand.
    const secondsSaved = scam * 15 + unsubscribable * 10 + (counts["promotion"] ?? 0) * 8;
    return {
      total: emails.length,
      counts,
      unread,
      scam,
      invoices,
      unsubscribable,
      minutesSaved: Math.round(secondsSaved / 60),
    };
  }, [emails]);

  const maxCount = Math.max(1, ...Object.values(stats.counts));

  return (
    <main className="min-h-screen" style={{ background: brand.colors.canvas }}>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2 text-lg font-bold" style={{ color: brand.colors.ink }}>
            <span style={{ color: brand.colors.primary }}>{brand.logoGlyph}</span>
            {brand.name}
            <span className="ml-1 text-sm font-medium text-slate-400">· Insights</span>
          </div>
          <Link
            href="/inbox"
            className="rounded-lg px-4 py-2 text-sm font-semibold text-white"
            style={{ background: brand.colors.primary }}
          >
            Open inbox →
          </Link>
        </div>

        <p className="mb-6 text-sm text-slate-500">
          {loading
            ? "Loading…"
            : `${source === "live" ? "Your mailbox" : "Demo mailbox"} · ${stats.total} emails analysed`}
        </p>

        {/* KPI tiles */}
        <section className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <Tile label="Emails" value={stats.total} />
          <Tile label="Unread" value={stats.unread} />
          <Tile label="Scam blocked" value={stats.scam} tone="#dc2626" />
          <Tile label="To unsubscribe" value={stats.unsubscribable} tone="#2563eb" />
          <Tile label="Invoices" value={stats.invoices} tone="#047857" />
        </section>

        {/* Time saved highlight */}
        <section
          className="mb-8 rounded-2xl border p-5"
          style={{ borderColor: brand.colors.border, background: "#eef2ff" }}
        >
          <div className="text-sm font-medium" style={{ color: brand.colors.primaryDark }}>
            Estimated time saved
          </div>
          <div
            className="mt-1 text-3xl font-extrabold tabular-nums"
            style={{ color: brand.colors.primaryDark }}
          >
            ~{stats.minutesSaved} min
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Rough estimate from auto-triaging scam, newsletters and promos instead of
            sorting them by hand.
          </div>
        </section>

        {/* Category breakdown — labelled horizontal bars */}
        <section
          className="rounded-2xl border bg-white p-5"
          style={{ borderColor: brand.colors.border }}
        >
          <h2 className="mb-4 text-sm font-semibold" style={{ color: brand.colors.ink }}>
            Breakdown by category
          </h2>
          <div className="flex flex-col gap-3">
            {CATEGORY_ORDER.map((id) => {
              const c = CATEGORIES[id];
              const n = stats.counts[id] ?? 0;
              if (n === 0) return null;
              const pct = Math.round((n / stats.total) * 100);
              return (
                <div key={id} className="flex items-center gap-3">
                  <div className="flex w-36 shrink-0 items-center gap-2 text-sm">
                    <span
                      className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ background: c.color }}
                    />
                    <span className="truncate" style={{ color: brand.colors.ink }}>
                      {c.icon} {c.label}
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-1 items-center gap-2">
                    <div
                      className="h-5 rounded-r"
                      style={{
                        width: `${Math.max(4, (n / maxCount) * 100)}%`,
                        background: c.color,
                      }}
                      role="img"
                      aria-label={`${c.label}: ${n} emails, ${pct}%`}
                    />
                    <span className="shrink-0 text-sm font-semibold tabular-nums" style={{ color: brand.colors.ink }}>
                      {n}
                    </span>
                    <span className="shrink-0 text-xs tabular-nums text-slate-400">{pct}%</span>
                  </div>
                </div>
              );
            })}
            {!loading && stats.total === 0 && (
              <div className="py-6 text-center text-sm text-slate-400">No emails to analyse.</div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

function Tile({ label, value, tone }: { label: string; value: number; tone?: string }) {
  return (
    <div
      className="rounded-xl border bg-white p-4"
      style={{ borderColor: brand.colors.border }}
    >
      <div className="text-xs font-medium text-slate-500">{label}</div>
      <div
        className="mt-1 text-2xl font-extrabold tabular-nums"
        style={{ color: tone ?? brand.colors.ink }}
      >
        {value}
      </div>
    </div>
  );
}
