"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { brand } from "../lib/brand";
import { AuthShell, Field, GoogleButton } from "../components/AuthUI";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not create your account.");
        return;
      }
      // Auto sign-in after signup.
      await signIn("credentials", { email, password, redirect: false });
      window.location.href = "/inbox";
    } catch {
      setError("Network error. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell title="Create your account" subtitle="Start sorting your inbox in minutes">
      <form onSubmit={submit} className="flex flex-col gap-3">
        <Field label="Name" type="text" value={name} onChange={setName} placeholder="Your name" />
        <Field label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" />
        <Field label="Password" type="password" value={password} onChange={setPassword} placeholder="At least 8 characters" />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={busy || !email || !password}
          className="mt-1 rounded-lg px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          style={{ background: brand.colors.primary }}
        >
          {busy ? "Creating…" : "Create account"}
        </button>
      </form>

      <GoogleButton />

      <p className="mt-5 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold" style={{ color: brand.colors.primary }}>
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
