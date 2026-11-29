import Link from "next/link";
import { brand } from "../lib/brand";

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t" style={{ borderColor: brand.colors.border }}>
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-4 px-6 py-8 text-sm text-slate-500 sm:flex-row sm:justify-between">
        <div className="flex items-center gap-2 font-semibold" style={{ color: brand.colors.ink }}>
          <span style={{ color: brand.colors.primary }}>{brand.logoGlyph}</span>
          {brand.name}
        </div>
        <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          <Link href="/pricing" className="hover:text-slate-700">Pricing</Link>
          <Link href="/terms" className="hover:text-slate-700">Terms</Link>
          <Link href="/privacy" className="hover:text-slate-700">Privacy</Link>
          <Link href="/refunds" className="hover:text-slate-700">Refunds</Link>
        </nav>
        <span className="text-xs text-slate-400">© {year} {brand.name}</span>
      </div>
    </footer>
  );
}
