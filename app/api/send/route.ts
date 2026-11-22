import { NextRequest, NextResponse } from "next/server";
import { getConnection, CONN_COOKIE } from "@/app/lib/connectionStore";
import { sendMail } from "@/app/lib/smtp";

export const dynamic = "force-dynamic";

interface SendBody {
  to: string;
  subject: string;
  text: string;
}

export async function POST(req: NextRequest) {
  const conn = getConnection(req.cookies.get(CONN_COOKIE)?.value);
  if (!conn) {
    return NextResponse.json(
      { error: "Connect a mailbox to send replies.", demo: true },
      { status: 409 }
    );
  }
  if (!conn.smtp) {
    return NextResponse.json(
      { error: "This account has no SMTP server configured." },
      { status: 400 }
    );
  }

  let body: SendBody;
  try {
    body = (await req.json()) as SendBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  if (!body.to || !body.text) {
    return NextResponse.json({ error: "Missing recipient or message." }, { status: 400 });
  }

  const subject = body.subject?.startsWith("Re:")
    ? body.subject
    : `Re: ${body.subject ?? ""}`.trim();

  try {
    await sendMail(conn, { to: body.to, subject, text: body.text });
    return NextResponse.json({ sent: true, message: `Reply sent to ${body.to}.` });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Send failed." },
      { status: 502 }
    );
  }
}
