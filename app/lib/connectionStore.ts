import type { MailConnection } from "./imap";

// In-memory connection store for the prototype, keyed by an opaque id kept in
// an httpOnly cookie. This is NOT production-safe: credentials live in memory
// in plaintext and are lost on restart. For production, store an encrypted
// refresh/app token in a database and load it per request.

const store = new Map<string, MailConnection>();

export function saveConnection(conn: MailConnection): string {
  const id = cryptoRandom();
  store.set(id, conn);
  return id;
}

export function getConnection(id: string | undefined): MailConnection | null {
  if (!id) return null;
  return store.get(id) ?? null;
}

export function dropConnection(id: string | undefined): void {
  if (id) store.delete(id);
}

export const CONN_COOKIE = "sift_conn";

function cryptoRandom(): string {
  // Node 18+ global crypto
  return (
    globalThis.crypto?.randomUUID?.() ??
    Math.random().toString(36).slice(2) + Date.now().toString(36)
  );
}
