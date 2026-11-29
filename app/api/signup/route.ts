import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma, dbConfigured } from "@/app/lib/db";
import { limitByIp } from "@/app/lib/rateLimit";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const rl = limitByIp(req, "signup", 5, 60_000);
  if (!rl.ok) {
    return NextResponse.json({ error: "Too many attempts. Wait a minute." }, { status: 429 });
  }
  if (!dbConfigured) {
    return NextResponse.json(
      { error: "Sign-up isn't available yet — the database isn't connected." },
      { status: 503 }
    );
  }

  let body: { name?: string; email?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const name = (body.name ?? "").trim();
  const email = (body.email ?? "").trim().toLowerCase();
  const password = body.password ?? "";

  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  }

  const hash = await bcrypt.hash(password, 12);
  await prisma.user.create({
    data: { name: name || null, email, password: hash },
  });

  return NextResponse.json({ ok: true });
}
