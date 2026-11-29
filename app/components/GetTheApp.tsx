import QRCode from "qrcode";
import { brand } from "../lib/brand";

// Async server component: generates the QR as a data URL at render time.
// Store links and the QR target are placeholders in brand.ts — swap at launch.
export async function GetTheApp() {
  const qr = await QRCode.toDataURL(brand.appLinks.qrTarget, {
    margin: 1,
    width: 220,
    color: { dark: brand.colors.ink, light: "#ffffff" },
  });

  return (
    <section className="mx-auto max-w-5xl px-6 py-14">
      <div
        className="flex flex-col items-center gap-8 rounded-3xl border bg-white p-8 text-center shadow-card sm:flex-row sm:justify-between sm:text-left"
        style={{ borderColor: brand.colors.border }}
      >
        <div className="max-w-md">
          <h2 className="text-2xl font-extrabold tracking-tight" style={{ color: brand.colors.ink }}>
            Get {brand.name} on your phone
          </h2>
          <p className="mt-2 text-slate-600">
            Install the app and keep your inbox sorted wherever you are.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
            <StoreBadge href={brand.appLinks.appStore} top="Download on the" bottom="App Store" glyph="apple" />
            <StoreBadge href={brand.appLinks.playStore} top="Get it on" bottom="Google Play" glyph="play" />
          </div>
          <p className="mt-3 text-xs text-slate-400">Links are placeholders until the apps are published.</p>
        </div>

        <div className="flex flex-col items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt={`Scan to open ${brand.name}`} width={132} height={132} className="rounded-xl border" style={{ borderColor: brand.colors.border }} />
          <span className="text-xs font-medium text-slate-500">Scan to open</span>
        </div>
      </div>
    </section>
  );
}

function StoreBadge({
  href,
  top,
  bottom,
  glyph,
}: {
  href: string;
  top: string;
  bottom: string;
  glyph: "apple" | "play";
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-white transition hover:opacity-90"
      style={{ background: brand.colors.ink }}
    >
      {glyph === "apple" ? (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M16.365 1.43c0 1.14-.44 2.2-1.17 2.98-.78.86-2.06 1.52-3.11 1.44-.14-1.1.42-2.25 1.1-2.96.78-.82 2.14-1.43 3.18-1.46zM20.6 17.3c-.52 1.2-.77 1.73-1.44 2.79-.93 1.47-2.24 3.3-3.87 3.31-1.45.02-1.82-.95-3.79-.94-1.97.01-2.38.96-3.83.94-1.63-.02-2.87-1.67-3.8-3.14-2.6-4.12-2.87-8.95-1.27-11.52C3.74 7.1 5.6 6 7.37 6c1.8 0 2.93 1 4.42 1 1.44 0 2.32-1 4.4-1 1.57 0 3.23.86 4.42 2.34-3.88 2.13-3.25 7.67.99 8.96z" />
        </svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 2.5v19l10.5-9.5L3 2.5z" fill="#4ade80" />
          <path d="M3 2.5l7.5 7 3-2.7L4.6 1.6A1.6 1.6 0 0 0 3 2.5z" fill="#34d399" />
          <path d="M3 21.5l7.5-7 3 2.7-9.1 5.2A1.6 1.6 0 0 1 3 21.5z" fill="#60a5fa" />
          <path d="M13.5 12l3.9-2.2 2.6 1.5c1 .6 1 1.8 0 2.4l-2.6 1.5L13.5 12z" fill="#fbbf24" />
        </svg>
      )}
      <span className="text-left leading-tight">
        <span className="block text-[10px] opacity-80">{top}</span>
        <span className="block text-sm font-semibold">{bottom}</span>
      </span>
    </a>
  );
}
