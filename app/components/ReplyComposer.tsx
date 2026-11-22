"use client";

import { useState } from "react";
import { brand } from "../lib/brand";

const LANGUAGES = [
  { value: "auto", label: "Auto (same as email)" },
  { value: "English", label: "English" },
  { value: "French", label: "Français" },
  { value: "Arabic", label: "العربية" },
  { value: "Moroccan Darija", label: "الدارجة (Darija)" },
  { value: "Spanish", label: "Español" },
  { value: "German", label: "Deutsch" },
  { value: "Italian", label: "Italiano" },
  { value: "Portuguese", label: "Português" },
  { value: "Dutch", label: "Nederlands" },
];

interface EmailLike {
  from: string;
  fromName: string;
  subject: string;
  body: string;
}

export function ReplyComposer({
  email,
  onToast,
}: {
  email: EmailLike;
  onToast: (msg: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [instruction, setInstruction] = useState("");
  const [language, setLanguage] = useState("auto");
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);

  async function generate() {
    setLoading(true);
    try {
      const res = await fetch("/api/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          from: email.from,
          fromName: email.fromName,
          subject: email.subject,
          body: email.body,
          instruction,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onToast(data.error ?? "Could not generate a reply.");
        return;
      }
      setDraft(data.draft);
    } catch {
      onToast("Network error while drafting the reply.");
    } finally {
      setLoading(false);
    }
  }

  async function send() {
    setSending(true);
    try {
      const res = await fetch("/api/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to: email.from, subject: email.subject, text: draft }),
      });
      const data = await res.json();
      if (res.ok) {
        onToast(data.message ?? "Reply sent.");
        setOpen(false);
        setDraft("");
        setInstruction("");
        return;
      }
      if (data.demo) {
        await copy();
        onToast("Demo: connect a mailbox to send. Draft copied to clipboard.");
        return;
      }
      onToast(data.error ?? "Could not send.");
    } catch {
      onToast("Network error while sending.");
    } finally {
      setSending(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(draft);
      onToast("Draft copied to clipboard.");
    } catch {
      onToast("Could not copy — select the text manually.");
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="mt-3 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white"
        style={{ background: brand.colors.primary }}
      >
        ✦ Reply with AI
      </button>
    );
  }

  return (
    <div
      className="mt-3 rounded-xl border p-3"
      style={{ borderColor: brand.colors.border, background: "var(--surface, #fff)" }}
    >
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-bold" style={{ color: brand.colors.primary }}>
          ✦ AI reply
        </span>
        <button
          onClick={() => setOpen(false)}
          className="text-xs text-slate-400 hover:text-slate-600"
        >
          Cancel
        </button>
      </div>

      <label className="mb-1 block text-[11px] font-semibold text-slate-500">
        What do you want to say?{" "}
        <span className="font-normal text-slate-400">— optional, any language</span>
      </label>
      <textarea
        value={instruction}
        onChange={(e) => setInstruction(e.target.value)}
        rows={2}
        placeholder="e.g. 9ol lih wakha, ghadi n7darou l-reunion l-jem3a… (or leave empty)"
        className="w-full resize-y rounded-lg border px-2.5 py-2 text-sm"
        style={{ borderColor: brand.colors.border }}
      />

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <label className="text-[11px] font-semibold text-slate-500">Reply in</label>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="rounded-lg border px-2 py-1.5 text-xs"
          style={{ borderColor: brand.colors.border }}
        >
          {LANGUAGES.map((l) => (
            <option key={l.value} value={l.value}>
              {l.label}
            </option>
          ))}
        </select>
        <button
          onClick={generate}
          disabled={loading}
          className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
          style={{ background: brand.colors.accent }}
        >
          {loading ? "Drafting…" : draft ? "↻ Regenerate" : "✦ Generate draft"}
        </button>
      </div>

      {draft && (
        <>
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={7}
            dir="auto"
            className="mt-3 w-full resize-y rounded-lg border px-2.5 py-2 text-sm leading-relaxed"
            style={{ borderColor: brand.colors.border }}
          />
          <div className="mt-2 flex items-center gap-2">
            <button
              onClick={send}
              disabled={sending}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
              style={{ background: brand.colors.primary }}
            >
              {sending ? "Sending…" : "Send reply"}
            </button>
            <button
              onClick={copy}
              className="rounded-lg border px-3 py-1.5 text-xs font-semibold text-slate-600"
              style={{ borderColor: brand.colors.border }}
            >
              Copy
            </button>
            <span className="text-[11px] text-slate-400">
              Review before sending — you can edit the draft.
            </span>
          </div>
        </>
      )}
    </div>
  );
}
