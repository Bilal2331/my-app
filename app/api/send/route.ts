import { NextRequest, NextResponse } from "next/server";
import { getConnection, CONN_COOKIE } from "@/app/lib/connectionStore";
import { sendMail } from "@/app/lib/smtp";
import { checkQuota, recordSend } from "@/app/lib/quota";

export const dynamic = "force-dynamic";

interface SendBody {
  to: string;
  subject: string;
  text: string;
  /** true = brand-new email; false/undefined = reply (adds "Re:"). */
  compose?: boolean;
}

export async function POST(req: NextRequest) {
  const conn = getConnection(req.cookies.get(CONN_COOKIE)?.value);
  if (!conn) {
    return NextResponse.json(
      { error: "Connect a mailbox to send email.", demo: true },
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
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(body.to.trim())) {
    return NextResponse.json({ error: "That recipient address looks invalid." }, { status: 400 });
  }

  // Anti-abuse: enforce per-account sending quota before anything leaves.
  const quota = checkQuota(conn.email);
  if (!quota.ok) {
    return NextResponse.json(
      { error: quota.reason, quota }, { status: 429 }
    );
  }

  const subject = body.compose
    ? body.subject || "(no subject)"
    : body.subject?.startsWith("Re:")
    ? body.subject
    : `Re: ${body.subject ?? ""}`.trim();

  try {
    await sendMail(conn, { to: body.to.trim(), subject, text: body.text });
    recordSend(conn.email);
    const after = checkQuota(conn.email);
    return NextResponse.json({
      sent: true,
      message: `Email sent to ${body.to.trim()}.`,
      remainingMonth: after.remainingMonth,
      remainingToday: after.remainingToday,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Send failed." },
      { status: 502 }
    );
  }
}
