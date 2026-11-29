"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { brand } from "../lib/brand";

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4" style={{ background: brand.colors.canvas }}>
      <div className="w-full max-w-sm">
        <Link href="/" className="mb-6 flex items-center justify-center gap-2 text-xl font-bold" style={{ color: brand.colors.ink }}>
          <span style={{ color: brand.colors.primary }}>{brand.logoGlyph}</span>
          {brand.name}
        </Link>
        <div className="rounded-2xl border bg-white p-6 shadow-sm" style={{ borderColor: brand.colors.border }}>
          <h1 className="text-lg font-bold" style={{ color: brand.colors.ink }}>{title}</h1>
          <p className="mb-5 mt-0.5 text-sm text-slate-500">{subtitle}</p>
          {children}
        </div>
      </div>
    </main>
  );
}

export function Field({
  label,
  type,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  type: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-slate-600">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2"
        style={{ borderColor: brand.colors.border }}
        required
      />
    </label>
  );
}

export function GoogleButton() {
  return (
    <>
      <div className="my-4 flex items-center gap-3 text-xs text-slate-400">
        <span className="h-px flex-1 bg-slate-200" /> or <span className="h-px flex-1 bg-slate-200" />
      </div>
      <button
        type="button"
        onClick={() => signIn("google", { redirectTo: "/inbox" })}
        className="flex w-full items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold"
        style={{ borderColor: brand.colors.border, color: brand.colors.ink }}
      >
        <span>🇬</span> Continue with Google
      </button>
    </>
  );
}
