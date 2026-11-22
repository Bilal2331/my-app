"use client";

import { useState } from "react";
import { brand } from "../lib/brand";

const LANGUAGES = [
  { value: "auto", label: "Auto" },
  { value: "English", label: "English" },
  { value: "French", label: "Français" },
  { value: "Arabic", label: "العربية" },
  { value: "Moroccan Darija", label: "الدارجة" },
  { value: "Spanish", label: "Español" },
  { value: "German", label: "Deutsch" },
];

export function ComposeModal({
  onClose,
  onToast,
}: {
  onClose: () => void;
  onToast: (msg: string) => void;
}) {
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [bodyText, setBodyText] = useState("");
  const [instruction, setInstruction] = useState("");
  const [language, setLanguage] = useState("auto");
  const [drafting, setDrafting] = useState(false);
  const [sending, setSending] = useState(false);

  async function draft() {
    if (!instruction.trim()) {
      onToast("Tell the AI what to write first.");
      return;
    }
    setDrafting(true);
    try {
      const res = await fetch("/api/compose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ instruction, language, to }),
      });
      const data = await res.json();
      if (!res.ok) {
        onToast(data.error ?? "Could not draft.");
        return;
      }
      if (data.subject) setSubject(data.subject);
      if (data.body) setBodyText(data.body);
    } catch {
      onToast("Network error while drafting.");
    } finally {
      setDrafting(false);
    }
  }

  async function send() {
    if (!to.trim() || !bodyText.trim()) {
      onToast("Add a recipient and a message.");
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to, subject, text: bodyText, compose: true }),
      });
      const data = await res.json();
      if (res.ok) {
        onToast(
          `${data.message} ${data.remainingMonth != null ? `(${data.remainingMonth} left this month)` : ""}`
        );
        onClose();
        return;
      }
      if (data.demo) {
        onToast("Demo: connect a mailbox to send.");
        return;
      }
      onToast(data.error ?? "Could not send.");
    } catch {
      onToast("Network error while sending.");
    } finally {
      setSending(false);
    }
  }

  const field = "w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold" style={{ color: brand.colors.ink }}>
            New email
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600" aria-label="Close">
            ✕
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <input
            type="email"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            placeholder="To"
            className={field}
            style={{ borderColor: brand.colors.border }}
          />
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject"
            className={field}
            style={{ borderColor: brand.colors.border }}
          />

          {/* AI assist */}
          <div
            className="rounded-xl border p-3"
            style={{ borderColor: brand.colors.border, background: "#f8fafc" }}
          >
            <div className="mb-1 text-[11px] font-semibold" style={{ color: brand.colors.primary }}>
              ✦ Write with AI — optional, any language
            </div>
            <textarea
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              rows={2}
              placeholder="e.g. 9ol l Ahmed chokran 3la l-ijtima3 o n3awdo l-jem3a jaya"
              className={field}
              style={{ borderColor: brand.colors.border }}
            />
            <div className="mt-2 flex items-center gap-2">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="rounded-lg border px-2 py-1.5 text-xs"
                style={{ borderColor: brand.colors.border }}
              >
                {LANGUAGES.map((l) => (
                  <option key={l.value} value={l.value}>{l.label}</option>
                ))}
              </select>
              <button
                onClick={draft}
                disabled={drafting}
                className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                style={{ background: brand.colors.accent }}
              >
                {drafting ? "Drafting…" : "✦ Draft it"}
              </button>
            </div>
          </div>

          <textarea
            value={bodyText}
            onChange={(e) => setBodyText(e.target.value)}
            rows={8}
            dir="auto"
            placeholder="Write your email…"
            className={field}
            style={{ borderColor: brand.colors.border }}
          />

          <div className="mt-1 flex items-center gap-2">
            <button
              onClick={send}
              disabled={sending}
              className="rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              style={{ background: brand.colors.primary }}
            >
              {sending ? "Sending…" : "Send"}
            </button>
            <span className="text-[11px] text-slate-400">
              Sending limits protect against abuse.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
