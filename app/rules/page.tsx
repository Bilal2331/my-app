"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { brand } from "../lib/brand";
import { CATEGORY_ORDER, CATEGORIES } from "../lib/categories";
import {
  describeRule,
  loadUserRules,
  saveUserRules,
  type RuleAction,
  type RuleField,
  type UserRule,
} from "../lib/userRules";
import type { CategoryId } from "../lib/types";

export default function RulesPage() {
  const [rules, setRules] = useState<UserRule[]>([]);
  const [field, setField] = useState<RuleField>("domain");
  const [contains, setContains] = useState("");
  const [action, setAction] = useState<RuleAction>("archive");
  const [label, setLabel] = useState<CategoryId>("important");

  useEffect(() => {
    setRules(loadUserRules());
  }, []);

  function persist(next: UserRule[]) {
    setRules(next);
    saveUserRules(next);
  }

  function addRule() {
    if (!contains.trim()) return;
    const rule: UserRule = {
      id: Math.random().toString(36).slice(2),
      field,
      contains: contains.trim(),
      action,
      ...(action === "label" ? { label } : {}),
    };
    persist([...rules, rule]);
    setContains("");
  }

  const input = "rounded-lg border px-3 py-2 text-sm";

  return (
    <main className="min-h-screen" style={{ background: brand.colors.canvas }}>
      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2 text-lg font-bold" style={{ color: brand.colors.ink }}>
            <span style={{ color: brand.colors.primary }}>{brand.logoGlyph}</span>
            {brand.name}
            <span className="ml-1 text-sm font-medium text-slate-400">· Rules</span>
          </div>
          <Link
            href="/inbox"
            className="rounded-lg px-4 py-2 text-sm font-semibold text-white"
            style={{ background: brand.colors.primary }}
          >
            Open inbox →
          </Link>
        </div>

        <p className="mb-5 text-sm text-slate-500">
          Automate your inbox. Rules run top to bottom; the first match wins. They
          apply automatically whenever the inbox loads.
        </p>

        {/* Add rule */}
        <div
          className="mb-6 rounded-2xl border bg-white p-4"
          style={{ borderColor: brand.colors.border }}
        >
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-slate-500">If</span>
            <select value={field} onChange={(e) => setField(e.target.value as RuleField)} className={input} style={{ borderColor: brand.colors.border }}>
              <option value="domain">Domain</option>
              <option value="sender">Sender</option>
              <option value="subject">Subject</option>
            </select>
            <span className="text-slate-500">contains</span>
            <input
              value={contains}
              onChange={(e) => setContains(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addRule()}
              placeholder="e.g. promo"
              className={input}
              style={{ borderColor: brand.colors.border, minWidth: 120 }}
            />
            <span className="text-slate-500">→</span>
            <select value={action} onChange={(e) => setAction(e.target.value as RuleAction)} className={input} style={{ borderColor: brand.colors.border }}>
              <option value="archive">Archive</option>
              <option value="delete">Delete</option>
              <option value="markRead">Mark read</option>
              <option value="label">Label as</option>
            </select>
            {action === "label" && (
              <select value={label} onChange={(e) => setLabel(e.target.value as CategoryId)} className={input} style={{ borderColor: brand.colors.border }}>
                {CATEGORY_ORDER.filter((c) => c !== "uncategorized").map((id) => (
                  <option key={id} value={id}>{CATEGORIES[id].label}</option>
                ))}
              </select>
            )}
            <button
              onClick={addRule}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-white"
              style={{ background: brand.colors.accent }}
            >
              Add rule
            </button>
          </div>
        </div>

        {/* Rule list */}
        <div className="flex flex-col gap-2">
          {rules.length === 0 ? (
            <div className="rounded-xl border border-dashed p-8 text-center text-sm text-slate-400" style={{ borderColor: brand.colors.border }}>
              No rules yet. Add one above — e.g. “Domain contains promo → Archive”.
            </div>
          ) : (
            rules.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between rounded-xl border bg-white px-4 py-3"
                style={{ borderColor: brand.colors.border }}
              >
                <span className="text-sm" style={{ color: brand.colors.ink }}>{describeRule(r)}</span>
                <button
                  onClick={() => persist(rules.filter((x) => x.id !== r.id))}
                  className="text-xs font-semibold text-red-500 hover:underline"
                >
                  Remove
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </main>
  );
}
