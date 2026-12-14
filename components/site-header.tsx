import Link from "next/link";
import { MagnifyingGlass, ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { site } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-paper">
      <div aria-hidden className="h-1 bg-accent" />

      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap"
          aria-label={`${site.name} — beranda`}
        >
          <span className="grid size-8 place-items-center bg-ink font-display text-[12px] leading-none text-paper">
            AP
          </span>
          <span className="font-display text-[13px] uppercase leading-none tracking-[-0.01em] sm:text-[15px]">
            Arsip Patch ID
          </span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center md:flex"
        >
          {site.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="px-3 py-2 text-sm font-semibold text-ink transition-colors hover:bg-ink hover:text-paper"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/patch"
            className="hidden h-9 items-center gap-2 border-2 border-ink px-3 text-sm font-semibold transition-colors hover:bg-ink hover:text-paper sm:inline-flex"
          >
            <MagnifyingGlass size={15} weight="bold" aria-hidden />
            Cari
          </Link>

          <details className="group relative md:hidden">
            <summary className="flex h-9 cursor-pointer list-none items-center gap-2 border-2 border-ink px-3 text-sm font-semibold marker:content-none">
              <span className="group-open:hidden">Menu</span>
              <span className="hidden group-open:inline">Tutup</span>
              <span
                aria-hidden
                className="text-base leading-none transition-transform group-open:rotate-45"
              >
                +
              </span>
            </summary>

            <div className="absolute right-0 top-[calc(100%+10px)] w-[calc(100vw-2rem)] max-w-xs border-2 border-ink bg-ink p-2 text-paper">
              <nav aria-label="Navigasi seluler" className="flex flex-col">
                {site.nav.map((item, index) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center justify-between border-b border-paper/15 px-3 py-3 text-base font-semibold transition-colors last:border-0 hover:text-accent"
                  >
                    {item.label}
                    <span className="font-mono text-[10px] text-paper/40">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </Link>
                ))}
                <Link
                  href="/patch"
                  className="mt-1 flex items-center justify-between bg-accent px-3 py-3 text-base font-bold text-accent-ink"
                >
                  Cari patch
                  <ArrowRight size={16} weight="bold" aria-hidden />
                </Link>
              </nav>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
