import Link from "next/link";
import { MagnifyingGlass } from "@phosphor-icons/react/dist/ssr";
import { site } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/80">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5 sm:gap-6">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 whitespace-nowrap font-mono text-[11px] font-semibold uppercase tracking-[0.1em] sm:text-[13px] sm:tracking-[0.14em]"
        >
          <span className="inline-flex size-6 items-center justify-center border border-ink bg-ink text-[10px] font-bold text-paper">
            AP
          </span>
          <span className="flex items-center gap-1.5">
            Arsip Patch
            <span className="border border-accent px-1 py-0.5 text-[10px] font-semibold tracking-[0.1em] text-accent">
              ID
            </span>
          </span>
        </Link>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-7 md:flex">
          {site.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-ink-soft decoration-1 underline-offset-4 hover:text-ink hover:underline"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/patch"
            className="hidden items-center gap-2 border border-line px-3 py-1.5 text-sm font-medium text-ink-soft hover:border-ink/40 hover:text-ink sm:inline-flex"
          >
            <MagnifyingGlass size={15} weight="bold" aria-hidden />
            Cari patch
          </Link>

          <details className="group relative md:hidden">
            <summary className="flex cursor-pointer list-none items-center gap-2 border border-line px-3 py-1.5 text-sm font-medium marker:content-none">
              Menu
              <span
                aria-hidden
                className="text-xs transition-transform group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <div className="absolute right-0 top-[calc(100%+8px)] w-48 border border-line bg-paper p-1.5 shadow-[0_12px_24px_-18px_rgba(20,18,16,0.5)]">
              <nav aria-label="Navigasi seluler" className="flex flex-col">
                {site.nav.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="px-3 py-2 text-sm font-medium text-ink-soft hover:bg-paper-deep hover:text-ink"
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  href="/kirim"
                  className="border-t border-line px-3 py-2 text-sm text-muted hover:text-ink"
                >
                  Kirim patch
                </Link>
              </nav>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
