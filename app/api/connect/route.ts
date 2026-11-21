import { NextRequest, NextResponse } from "next/server";
import {
  detectProvider,
  customProviderTemplate,
  type ServerConfig,
} from "@/app/lib/providers";
import { verifyConnection, fetchImapInbox, type MailConnection } from "@/app/lib/imap";
import { classifyEmails } from "@/app/lib/classify";
import {
  saveConnection,
  dropConnection,
  CONN_COOKIE,
} from "@/app/lib/connectionStore";
import type { EngineMode } from "@/app/lib/types";

export const dynamic = "force-dynamic";

interface ConnectBody {
  email: string;
  password: string;
  engine?: EngineMode;
  // Optional manual overrides (for custom/unknown ISPs).
  imap?: ServerConfig;
  smtp?: ServerConfig;
}

export async function POST(req: NextRequest) {
  let body: ConnectBody;
  try {
    body = (await req.json()) as ConnectBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const email = (body.email || "").trim();
  const password = body.password || "";
  if (!email || !password) {
    return NextResponse.json(
      { error: "Email and password are required." },
      { status: 400 }
    );
  }

  const detected = detectProvider(email);
  const provider =
    detected.provider ?? customProviderTemplate(detected.domain);

  const conn: MailConnection = {
    email,
    password,
    imap: body.imap ?? provider.imap,
    smtp: body.smtp ?? provider.smtp,
  };

  if (!conn.imap.host) {
    return NextResponse.json(
      { error: "Could not determine IMAP server — enter it manually." },
      { status: 422 }
    );
  }

  try {
    await verifyConnection(conn);
  } catch (err) {
    return NextResponse.json(
      {
        error: `Could not sign in to ${conn.imap.host}: ${
          err instanceof Error ? err.message : "connection failed"
        }`,
        providerId: provider.id,
      },
      { status: 401 }
    );
  }

  const raw = await fetchImapInbox(conn);
  const engine: EngineMode = body.engine === "ai" ? "ai" : "rules";
  const outcome = await classifyEmails(raw, engine);

  const id = saveConnection(conn);
  const res = NextResponse.json({
    connected: true,
    provider: { id: provider.id, label: provider.label },
    email,
    emails: outcome.emails,
    engineUsed: outcome.engineUsed,
    fallbackReason: outcome.fallbackReason ?? null,
    count: outcome.emails.length,
  });
  res.cookies.set(CONN_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return res;
}

export async function DELETE(req: NextRequest) {
  const id = req.cookies.get(CONN_COOKIE)?.value;
  dropConnection(id);
  const res = NextResponse.json({ connected: false });
  res.cookies.delete(CONN_COOKIE);
  return res;
}
