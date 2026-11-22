// Sending quota + rate limiting — the core anti-abuse guard.
// In-memory for the prototype (resets on restart). In production this lives in
// a database keyed by user/account, checked atomically before each send.

export interface QuotaLimits {
  /** Emails included in the normal subscription per 30-day period. */
  includedMonthly: number;
  /** Hard daily ceiling to stop a compromised/abusive account. */
  dailyCap: number;
  /** Burst guard: max sends per rolling minute. */
  perMinute: number;
}

export const DEFAULT_LIMITS: QuotaLimits = {
  includedMonthly: 100,
  dailyCap: 3000,
  perMinute: 30,
};

interface Usage {
  dayStart: number;
  daySent: number;
  monthStart: number;
  monthSent: number;
  minuteStamps: number[]; // epoch ms of recent sends
}

const DAY = 24 * 60 * 60 * 1000;
const MONTH = 30 * DAY;
const MINUTE = 60 * 1000;

const store = new Map<string, Usage>();

function fresh(now: number): Usage {
  return { dayStart: now, daySent: 0, monthStart: now, monthSent: 0, minuteStamps: [] };
}

export interface QuotaCheck {
  ok: boolean;
  reason?: string;
  remainingToday: number;
  remainingMonth: number;
}

/** Check whether `key` may send now, without recording a send. */
export function checkQuota(
  key: string,
  limits: QuotaLimits = DEFAULT_LIMITS,
  now: number = Date.now()
): QuotaCheck {
  const u = roll(key, now);
  const remainingToday = Math.max(0, limits.dailyCap - u.daySent);
  const remainingMonth = Math.max(0, limits.includedMonthly - u.monthSent);
  const recentMinute = u.minuteStamps.filter((t) => now - t < MINUTE).length;

  if (recentMinute >= limits.perMinute) {
    return { ok: false, reason: "Too many emails in a short time. Try again in a minute.", remainingToday, remainingMonth };
  }
  if (u.daySent >= limits.dailyCap) {
    return { ok: false, reason: `Daily sending limit reached (${limits.dailyCap}/day).`, remainingToday, remainingMonth };
  }
  if (u.monthSent >= limits.includedMonthly) {
    return {
      ok: false,
      reason: `Monthly included emails used up (${limits.includedMonthly}). Upgrade for more.`,
      remainingToday,
      remainingMonth,
    };
  }
  return { ok: true, remainingToday, remainingMonth };
}

/** Record one successful send against `key`. */
export function recordSend(key: string, now: number = Date.now()): void {
  const u = roll(key, now);
  u.daySent += 1;
  u.monthSent += 1;
  u.minuteStamps.push(now);
  u.minuteStamps = u.minuteStamps.filter((t) => now - t < MINUTE);
  store.set(key, u);
}

// Roll day/month windows forward as time passes.
function roll(key: string, now: number): Usage {
  const u = store.get(key) ?? fresh(now);
  if (now - u.dayStart >= DAY) {
    u.dayStart = now;
    u.daySent = 0;
  }
  if (now - u.monthStart >= MONTH) {
    u.monthStart = now;
    u.monthSent = 0;
  }
  store.set(key, u);
  return u;
}
