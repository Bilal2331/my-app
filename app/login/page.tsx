"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { brand } from "../lib/brand";
import { AuthShell, Field, GoogleButton } from "../components/AuthUI";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    setBusy(false);
    if (res?.error) {
      setError("Wrong email or password.");
      return;
    }
    window.location.href = "/inbox";
  }

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to your inbox">
      <form onSubmit={submit} className="flex flex-col gap-3">
        <Field label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" />
        <Field label="Password" type="password" value={password} onChange={setPassword} placeholder="••••••••" />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={busy || !email || !password}
          className="mt-1 rounded-lg px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          style={{ background: brand.colors.primary }}
        >
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <GoogleButton />

      <p className="mt-5 text-center text-sm text-slate-500">
        New here?{" "}
        <Link href="/signup" className="font-semibold" style={{ color: brand.colors.primary }}>
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
