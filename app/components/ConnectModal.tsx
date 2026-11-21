"use client";

import { useMemo, useState } from "react";
import { brand } from "../lib/brand";
import {
  detectProvider,
  customProviderTemplate,
  type ServerConfig,
} from "../lib/providers";

export function ConnectModal({
  engine,
  onClose,
  onConnected,
}: {
  engine: "rules" | "ai";
  onClose: () => void;
  onConnected: (email: string, providerLabel: string) => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showManual, setShowManual] = useState(false);

  const detection = useMemo(() => detectProvider(email), [email]);
  const provider =
    detection.provider ?? customProviderTemplate(detection.domain);
  const isOAuth = provider.auth === "oauth";
  const isCustom = detection.isCustom && detection.domain.length > 0;

  const [imap, setImap] = useState<ServerConfig>(provider.imap);
  const [smtp, setSmtp] = useState<ServerConfig>(provider.smtp);

  // Keep manual fields in sync with the detected provider until the user edits.
  const effectiveImap = showManual ? imap : provider.imap;
  const effectiveSmtp = showManual ? smtp : provider.smtp;

  async function connect() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          engine,
          imap: showManual || isCustom ? effectiveImap : undefined,
          smtp: showManual || isCustom ? effectiveSmtp : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Connection failed.");
        return;
      }
      onConnected(data.email, data.provider?.label ?? "Mailbox");
    } catch {
      setError("Network error — could not reach the server.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-1 flex items-center justify-between">
          <h2 className="text-lg font-bold text-ink">Connect your mailbox</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        <p className="mb-4 text-sm text-slate-500">
          Gmail & Outlook use secure sign-in. Other providers (Orange, GMX,
          Juno, Yahoo, iCloud…) connect over IMAP/SMTP with an app password.
        </p>

        <label className="mb-1 block text-xs font-semibold text-slate-600">
          Email address
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@orange.fr"
          className="mb-1 w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2"
          style={{ borderColor: brand.colors.border }}
        />
        {detection.domain && (
          <div className="mb-3 text-xs text-slate-500">
            Detected:{" "}
            <span className="font-semibold" style={{ color: brand.colors.primary }}>
              {provider.label}
            </span>{" "}
            {isOAuth ? "· secure sign-in available" : "· IMAP/SMTP"}
            {isCustom && " · unknown provider, check servers below"}
          </div>
        )}

        {isOAuth && (
          <button
            disabled
            className="mb-3 w-full rounded-lg border px-3 py-2 text-sm font-semibold text-slate-400"
            style={{ borderColor: brand.colors.border }}
            title="OAuth flow is wired as a seam; enable it with provider credentials."
          >
            Sign in with {provider.label} (OAuth — coming soon)
          </button>
        )}

        <label className="mb-1 block text-xs font-semibold text-slate-600">
          {isOAuth ? "…or app password" : "Password / app password"}
        </label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="app password"
          className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2"
          style={{ borderColor: brand.colors.border }}
        />
        {provider.appPasswordUrl && (
          <a
            href={provider.appPasswordUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-1 inline-block text-xs underline"
            style={{ color: brand.colors.primary }}
          >
            How to create an app password for {provider.label} →
          </a>
        )}

        <button
          onClick={() => setShowManual((v) => !v)}
          className="mt-3 block text-xs text-slate-500 underline"
        >
          {showManual ? "Hide" : "Advanced:"} IMAP/SMTP server settings
        </button>

        {(showManual || isCustom) && (
          <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-3">
            <ServerFields label="IMAP" cfg={effectiveImap} onChange={setImap} />
            <ServerFields label="SMTP" cfg={effectiveSmtp} onChange={setSmtp} />
          </div>
        )}

        {error && (
          <div className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </div>
        )}

        <button
          onClick={connect}
          disabled={busy || !email || !password}
          className="mt-4 w-full rounded-lg px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
          style={{ background: brand.colors.primary }}
        >
          {busy ? "Connecting…" : "Connect mailbox"}
        </button>
        <p className="mt-2 text-center text-[11px] text-slate-400">
          Prototype: credentials are kept in server memory only, not stored.
        </p>
      </div>
    </div>
  );
}

function ServerFields({
  label,
  cfg,
  onChange,
}: {
  label: string;
  cfg: ServerConfig;
  onChange: (c: ServerConfig) => void;
}) {
  return (
    <div className="col-span-2 grid grid-cols-[1fr_70px_auto] items-center gap-1.5">
      <input
        value={cfg.host}
        onChange={(e) => onChange({ ...cfg, host: e.target.value })}
        placeholder={`${label.toLowerCase()} host`}
        className="rounded border px-2 py-1 text-xs"
        style={{ borderColor: "#cbd5e1" }}
      />
      <input
        value={cfg.port}
        onChange={(e) =>
          onChange({ ...cfg, port: parseInt(e.target.value) || 0 })
        }
        className="w-full rounded border px-2 py-1 text-xs"
        style={{ borderColor: "#cbd5e1" }}
      />
      <label className="flex items-center gap-1 text-[10px] text-slate-500">
        <input
          type="checkbox"
          checked={cfg.secure}
          onChange={(e) => onChange({ ...cfg, secure: e.target.checked })}
        />
        TLS
      </label>
      <span className="col-span-3 text-[10px] text-slate-400">{label}</span>
    </div>
  );
}
