"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { brand } from "../lib/brand";
import { CATEGORIES, CATEGORY_ORDER } from "../lib/categories";
import { ConnectModal } from "../components/ConnectModal";
import { ReplyComposer } from "../components/ReplyComposer";
import { ComposeModal } from "../components/ComposeModal";
import { applyUserRules, loadUserRules } from "../lib/userRules";
import type {
  CategoryId,
  ClassifiedEmail,
  EngineMode,
} from "../lib/types";

type LocalEmail = ClassifiedEmail & {
  removed?: boolean;
  removedBy?: string;
  unsubscribed?: boolean;
};

type Filter = CategoryId | "all";

export default function InboxPage() {
  const [emails, setEmails] = useState<LocalEmail[]>([]);
  const [loading, setLoading] = useState(true);
  const [engine, setEngine] = useState<EngineMode>("rules");
  const [engineUsed, setEngineUsed] = useState<EngineMode>("rules");
  const [aiAvailable, setAiAvailable] = useState(false);
  const [fallbackReason, setFallbackReason] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [openId, setOpenId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [source, setSource] = useState<"live" | "demo">("demo");
  const [connectedEmail, setConnectedEmail] = useState<string | null>(null);
  const [showConnect, setShowConnect] = useState(false);
  const [query, setQuery] = useState("");
  const [undo, setUndo] = useState<{ ids: string[]; label: string } | null>(null);
  const [showCompose, setShowCompose] = useState(false);

  const load = useCallback(async (mode: EngineMode) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/emails?engine=${mode}`, {
        cache: "no-store",
      });
      const data = await res.json();
      const fetched = data.emails as LocalEmail[];
      // Apply the user's automation rules to the freshly loaded inbox.
      const rules = loadUserRules();
      const outcomes = applyUserRules(fetched, rules);
      let ruleHits = 0;
      const withRules = fetched.map((e) => {
        const o = outcomes.get(e.id);
        if (!o) return e;
        ruleHits++;
        if (o.action === "markRead") return { ...e, read: true };
        if (o.action === "label" && o.label)
          return {
            ...e,
            classification: { ...e.classification, category: o.label, reason: "Your rule" },
          };
        return { ...e, removed: true, removedBy: "rule" };
      });
      setEmails(withRules);
      if (ruleHits > 0) {
        setTimeout(() => showToast(`${ruleHits} email${ruleHits === 1 ? "" : "s"} handled by your rules.`), 300);
      }
      setEngineUsed(data.engineUsed);
      setAiAvailable(Boolean(data.aiAvailable));
      setFallbackReason(data.fallbackReason);
      setSource(data.source ?? "demo");
      setConnectedEmail(data.connectedEmail ?? null);
      setSelected(new Set());
    } finally {
      setLoading(false);
    }
  }, []);

  async function disconnect() {
    await fetch("/api/connect", { method: "DELETE" });
    setConnectedEmail(null);
    setSource("demo");
    load(engine);
  }

  useEffect(() => {
    load(engine);
  }, [engine, load]);

  // Honor ?filter=<category> (used by Daily Brief cleanup links).
  useEffect(() => {
    const f = new URLSearchParams(window.location.search).get("filter");
    if (f && (f === "all" || f in CATEGORIES)) setFilter(f as Filter);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const live = useMemo(() => emails.filter((e) => !e.removed), [emails]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: live.length };
    for (const e of live) {
      const c = e.classification.category;
      map[c] = (map[c] ?? 0) + 1;
    }
    return map;
  }, [live]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = live.filter((e) => {
      if (filter !== "all" && e.classification.category !== filter) return false;
      if (!q) return true;
      return (
        e.fromName.toLowerCase().includes(q) ||
        e.from.toLowerCase().includes(q) ||
        e.subject.toLowerCase().includes(q) ||
        e.snippet.toLowerCase().includes(q)
      );
    });
    return [...base].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }, [live, filter, query]);

  const spamCount = counts["scam"] ?? 0;
  const newsletterCount =
    live.filter(
      (e) =>
        (e.classification.category === "newsletter" ||
          e.classification.category === "promotion") &&
        e.listUnsubscribe &&
        !e.unsubscribed
    ).length;

  async function runAction(
    action: "delete" | "archive" | "unsubscribe" | "markRead",
    ids: string[]
  ) {
    if (ids.length === 0) {
      showToast("Nothing to do here.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/actions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, emailIds: ids }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error ?? "Action failed.");
        return;
      }
      setEmails((prev) =>
        prev.map((e) => {
          if (!ids.includes(e.id)) return e;
          if (action === "markRead") return { ...e, read: true };
          if (action === "unsubscribe")
            return { ...e, unsubscribed: true, removed: true, removedBy: action };
          return { ...e, removed: true, removedBy: action };
        })
      );
      setSelected(new Set());
      // Offer undo for actions that remove rows from the inbox.
      if (action !== "markRead") {
        setUndo({ ids, label: data.message });
        setToast(data.message);
        setTimeout(() => setToast(null), 6000);
        setTimeout(() => setUndo(null), 6000);
      } else {
        showToast(data.message);
      }
    } finally {
      setBusy(false);
    }
  }

  function undoLast() {
    if (!undo) return;
    const ids = undo.ids;
    setEmails((prev) =>
      prev.map((e) =>
        ids.includes(e.id)
          ? { ...e, removed: false, unsubscribed: false, removedBy: undefined }
          : e
      )
    );
    setUndo(null);
    showToast(`Restored ${ids.length} email${ids.length === 1 ? "" : "s"}.`);
  }

  function openEmail(id: string) {
    if (openId !== id) {
      setEmails((prev) =>
        prev.map((e) => (e.id === id ? { ...e, read: true } : e))
      );
    }
    setOpenId((cur) => (cur === id ? null : id));
  }

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const allVisibleSelected =
    visible.length > 0 && visible.every((e) => selected.has(e.id));
  const toggleSelectAll = () => {
    setSelected((prev) => {
      if (allVisibleSelected) return new Set();
      return new Set(visible.map((e) => e.id));
    });
  };

  return (
    <div className="flex h-screen overflow-hidden bg-canvas text-ink">
      {/* Sidebar */}
      <aside
        className="hidden w-64 shrink-0 flex-col border-r bg-white md:flex"
        style={{ borderColor: brand.colors.border }}
      >
        <Link href="/" className="flex items-center gap-2 px-5 pb-2 pt-5 text-lg font-bold">
          <span style={{ color: brand.colors.primary }}>{brand.logoGlyph}</span>
          {brand.name}
        </Link>
        <button
          onClick={() => setShowCompose(true)}
          className="mx-3 mb-1 flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-white"
          style={{ background: brand.colors.primary }}
        >
          ✎ Compose
        </button>
        <Link
          href="/brief"
          className="mx-3 flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-slate-600 hover:bg-slate-50"
        >
          ☀️ Daily Brief
        </Link>
        <Link
          href="/dashboard"
          className="mx-3 flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-slate-600 hover:bg-slate-50"
        >
          📊 Insights
        </Link>
        <Link
          href="/rules"
          className="mx-3 mb-1 flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-slate-600 hover:bg-slate-50"
        >
          ⚙️ Rules
        </Link>

        <nav className="scroll-thin flex-1 overflow-y-auto px-3 pb-4">
          <SidebarItem
            active={filter === "all"}
            onClick={() => setFilter("all")}
            icon="📥"
            label="All mail"
            color={brand.colors.ink}
            count={counts["all"] ?? 0}
          />
          <div className="px-2 pb-1 pt-4 text-xs font-semibold uppercase tracking-wide text-slate-400">
            Categories
          </div>
          {CATEGORY_ORDER.map((id) => {
            const c = CATEGORIES[id];
            const count = counts[id] ?? 0;
            if (count === 0 && id === "uncategorized") return null;
            return (
              <SidebarItem
                key={id}
                active={filter === id}
                onClick={() => setFilter(id)}
                icon={c.icon}
                label={c.label}
                color={c.color}
                count={count}
              />
            );
          })}
        </nav>

        <div
          className="border-t px-4 py-3"
          style={{ borderColor: brand.colors.border }}
        >
          {source === "live" && connectedEmail ? (
            <div className="text-xs">
              <div className="flex items-center gap-1.5 font-medium text-emerald-600">
                <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
                Live · {connectedEmail}
              </div>
              <button
                onClick={disconnect}
                className="mt-1 text-slate-400 underline hover:text-slate-600"
              >
                Disconnect
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowConnect(true)}
              className="w-full rounded-lg px-3 py-2 text-xs font-semibold text-white"
              style={{ background: brand.colors.primary }}
            >
              + Connect mailbox
            </button>
          )}
          <div className="mt-2 text-[11px] text-slate-400">
            {source === "live"
              ? "Actions apply to your real mailbox"
              : "Demo mailbox · Gmail/Outlook or IMAP (Orange, GMX, Juno…)"}
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b bg-white px-5 py-3"
          style={{ borderColor: brand.colors.border }}
        >
          <div className="min-w-0">
            <div className="text-sm font-semibold capitalize">
              {filter === "all" ? "All mail" : CATEGORIES[filter].label}
            </div>
            <div className="text-xs text-slate-500">
              {visible.length} email{visible.length === 1 ? "" : "s"}
            </div>
          </div>

          <div className="relative order-last w-full sm:order-none sm:w-64">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
              🔍
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search mail…"
              className="w-full rounded-lg border bg-slate-50 py-1.5 pl-9 pr-3 text-sm outline-none focus:ring-2"
              style={{ borderColor: brand.colors.border }}
            />
          </div>

          <div className="flex items-center gap-2">
            {source === "live" ? (
              <span className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 sm:inline-flex">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Live
              </span>
            ) : (
              <button
                onClick={() => setShowConnect(true)}
                className="rounded-lg border px-3 py-1.5 text-xs font-semibold md:hidden"
                style={{ borderColor: brand.colors.border, color: brand.colors.primary }}
              >
                + Connect
              </button>
            )}
            <EngineToggle
              engine={engine}
              engineUsed={engineUsed}
              aiAvailable={aiAvailable}
              onChange={setEngine}
            />
          </div>
        </div>

        {/* Fallback / engine notice */}
        {engine === "ai" && engineUsed === "rules" && fallbackReason && (
          <div className="border-b bg-amber-50 px-5 py-2 text-xs text-amber-800">
            ⚠️ AI engine unavailable ({fallbackReason}) — showing rules-based
            results. Add an Anthropic API key to enable Claude.
          </div>
        )}

        {/* Bulk bar */}
        <div
          className="flex flex-wrap items-center gap-2 border-b bg-white px-5 py-2.5"
          style={{ borderColor: brand.colors.border }}
        >
          <label className="flex cursor-pointer items-center gap-2 pr-2 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={allVisibleSelected}
              onChange={toggleSelectAll}
              className="h-4 w-4 accent-[var(--brand)]"
            />
            {selected.size > 0 ? `${selected.size} selected` : "Select all"}
          </label>

          <span className="mx-1 h-5 w-px bg-slate-200" />

          <BulkButton
            onClick={() =>
              runAction(
                "delete",
                live
                  .filter((e) => e.classification.category === "scam")
                  .map((e) => e.id)
              )
            }
            disabled={busy || spamCount === 0}
            tone="danger"
          >
            🗑️ Delete all spam {spamCount > 0 && `(${spamCount})`}
          </BulkButton>

          <BulkButton
            onClick={() =>
              runAction(
                "unsubscribe",
                live
                  .filter(
                    (e) =>
                      (e.classification.category === "newsletter" ||
                        e.classification.category === "promotion") &&
                      e.listUnsubscribe &&
                      !e.unsubscribed
                  )
                  .map((e) => e.id)
              )
            }
            disabled={busy || newsletterCount === 0}
            tone="default"
          >
            🔕 Unsubscribe newsletters {newsletterCount > 0 && `(${newsletterCount})`}
          </BulkButton>

          {selected.size > 0 && (
            <>
              <span className="mx-1 h-5 w-px bg-slate-200" />
              <BulkButton
                onClick={() => runAction("archive", [...selected])}
                disabled={busy}
                tone="default"
              >
                📦 Archive
              </BulkButton>
              <BulkButton
                onClick={() => runAction("markRead", [...selected])}
                disabled={busy}
                tone="default"
              >
                ✓ Mark read
              </BulkButton>
              <BulkButton
                onClick={() => runAction("delete", [...selected])}
                disabled={busy}
                tone="danger"
              >
                🗑️ Delete
              </BulkButton>
            </>
          )}
        </div>

        {/* List */}
        <div className="scroll-thin flex-1 overflow-y-auto">
          {loading ? (
            <div className="p-10 text-center text-sm text-slate-400">
              Loading inbox…
            </div>
          ) : visible.length === 0 ? (
            <div className="p-16 text-center text-slate-400">
              <div className="text-3xl">🎉</div>
              <div className="mt-2 text-sm">Nothing here. Inbox zero!</div>
            </div>
          ) : (
            visible.map((email) => (
              <EmailRow
                key={email.id}
                email={email}
                selected={selected.has(email.id)}
                open={openId === email.id}
                onSelect={() => toggleSelect(email.id)}
                onOpen={() => openEmail(email.id)}
                onToast={showToast}
              />
            ))
          )}
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2">
          <div className="flex items-center gap-3 rounded-xl bg-ink px-4 py-2.5 text-sm font-medium text-white shadow-lg">
            <span>{toast}</span>
            {undo && (
              <button
                onClick={undoLast}
                className="rounded-md px-2 py-0.5 text-xs font-bold text-white underline"
                style={{ color: "#a5b4fc" }}
              >
                Undo
              </button>
            )}
          </div>
        </div>
      )}

      {/* Compose modal */}
      {showCompose && (
        <ComposeModal onClose={() => setShowCompose(false)} onToast={showToast} />
      )}

      {/* Connect modal */}
      {showConnect && (
        <ConnectModal
          engine={engine}
          onClose={() => setShowConnect(false)}
          onConnected={(email, label) => {
            setShowConnect(false);
            setConnectedEmail(email);
            setSource("live");
            showToast(`Connected to ${label} (${email}).`);
            load(engine);
          }}
        />
      )}
    </div>
  );
}

/* ---------- small components ---------- */

function SidebarItem({
  active,
  onClick,
  icon,
  label,
  color,
  count,
}: {
  active: boolean;
  onClick: () => void;
  icon: string;
  label: string;
  color: string;
  count: number;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-sm transition ${
        active ? "bg-slate-100 font-semibold" : "hover:bg-slate-50"
      }`}
    >
      <span className="flex min-w-0 items-center gap-2.5">
        <span
          className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
          style={{ background: color }}
        />
        <span className="truncate">
          {icon} {label}
        </span>
      </span>
      {count > 0 && (
        <span className="ml-2 shrink-0 text-xs text-slate-400">{count}</span>
      )}
    </button>
  );
}

function EngineToggle({
  engine,
  engineUsed,
  aiAvailable,
  onChange,
}: {
  engine: EngineMode;
  engineUsed: EngineMode;
  aiAvailable: boolean;
  onChange: (m: EngineMode) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex rounded-lg border p-0.5" style={{ borderColor: brand.colors.border }}>
        {(["rules", "ai"] as EngineMode[]).map((m) => (
          <button
            key={m}
            onClick={() => onChange(m)}
            className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
              engine === m ? "text-white" : "text-slate-500"
            }`}
            style={engine === m ? { background: brand.colors.primary } : {}}
          >
            {m === "rules" ? "⚡ Rules" : "🤖 AI (Claude)"}
          </button>
        ))}
      </div>
      <span
        className="hidden text-xs sm:inline"
        style={{ color: engineUsed === "ai" ? brand.colors.accent : "#94a3b8" }}
      >
        {engineUsed === "ai"
          ? "Claude active"
          : aiAvailable
          ? "rules"
          : "AI key not set"}
      </span>
    </div>
  );
}

function BulkButton({
  children,
  onClick,
  disabled,
  tone,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  tone: "default" | "danger";
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
        tone === "danger"
          ? "border-red-200 text-red-600 hover:bg-red-50"
          : "border-slate-200 text-slate-700 hover:bg-slate-50"
      }`}
    >
      {children}
    </button>
  );
}

function EmailRow({
  email,
  selected,
  open,
  onSelect,
  onOpen,
  onToast,
}: {
  email: LocalEmail;
  selected: boolean;
  open: boolean;
  onSelect: () => void;
  onOpen: () => void;
  onToast: (msg: string) => void;
}) {
  const cat = CATEGORIES[email.classification.category];
  const conf = Math.round(email.classification.confidence * 100);
  const when = new Date(email.date);
  const timeLabel = relativeTime(when);

  return (
    <div
      className="group border-b transition hover:bg-slate-50"
      style={{
        borderColor: brand.colors.border,
        borderLeft: `4px solid ${cat.color}`,
        background: selected ? "#eef2ff" : undefined,
      }}
    >
      <div className="flex items-start gap-3 px-4 py-3">
        <input
          type="checkbox"
          checked={selected}
          onChange={onSelect}
          onClick={(e) => e.stopPropagation()}
          className="mt-1 h-4 w-4 accent-[var(--brand)]"
        />

        <div className="min-w-0 flex-1">
          <button onClick={onOpen} className="block w-full text-left">
            <div className="flex items-center gap-2">
              <span
                className={`truncate text-sm ${
                  email.read ? "font-medium text-slate-600" : "font-bold text-ink"
                }`}
              >
                {email.fromName}
              </span>
              <span
                className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold"
                style={{ background: cat.tint, color: cat.color }}
                title={email.classification.reason}
              >
                {cat.icon} {cat.note}
                <span className="opacity-60">· {conf}%</span>
              </span>
              {email.classification.engine === "ai" && (
                <span className="shrink-0 text-[10px] font-semibold text-teal-600">
                  AI
                </span>
              )}
              <span className="ml-auto shrink-0 text-xs text-slate-400">
                {timeLabel}
              </span>
            </div>

            <div
              className={`mt-0.5 truncate text-sm ${
                email.read ? "text-slate-500" : "text-ink"
              }`}
            >
              {email.subject}
            </div>
            <div className="mt-0.5 truncate text-xs text-slate-400">
              {email.snippet}
            </div>
          </button>

          {open && (
            <div className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
              <div className="mb-2 text-xs text-slate-400">
                From {email.fromName} &lt;{email.from}&gt;
              </div>
              <p className="whitespace-pre-wrap leading-relaxed">{email.body}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-2 text-xs text-slate-500">
                <span style={{ color: cat.color }}>● {cat.label}</span>
                <span>·</span>
                <span>Why: {email.classification.reason}</span>
                {email.listUnsubscribe && (
                  <>
                    <span>·</span>
                    <span className="text-slate-400">has unsubscribe link</span>
                  </>
                )}
              </div>
              <ReplyComposer email={email} onToast={onToast} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function relativeTime(d: Date): string {
  const diff = Date.now() - d.getTime();
  const h = Math.floor(diff / 3600_000);
  if (h < 1) return "just now";
  if (h < 24) return `${h}h`;
  const days = Math.floor(h / 24);
  return `${days}d`;
}
