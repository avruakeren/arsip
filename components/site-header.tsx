import Link from "next/link";
import { MagnifyingGlass, ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { site } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap"
          aria-label={`${site.name} — beranda`}
        >
          <span aria-hidden className="size-2.5 bg-accent" />
          <span className="text-[15px] font-semibold tracking-[-0.01em]">
            Arsip Patch ID
          </span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-1 md:flex"
        >
          {site.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="px-3 py-2 text-[13px] text-muted transition-colors hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/patch"
            className="hidden h-9 items-center gap-2 rounded-md px-2.5 text-[13px] text-muted transition-colors hover:bg-surface hover:text-ink sm:inline-flex"
          >
            <MagnifyingGlass size={15} weight="bold" aria-hidden />
            Cari
          </Link>

          <details className="group relative md:hidden">
            <summary className="flex h-9 cursor-pointer list-none items-center gap-2 rounded-md px-2.5 text-[13px] text-muted marker:content-none hover:text-ink">
              <span className="group-open:hidden">Menu</span>
              <span className="hidden group-open:inline">Tutup</span>
              <span
                aria-hidden
                className="text-base leading-none transition-transform group-open:rotate-45"
              >
                +
              </span>
            </summary>

            <div className="absolute right-0 top-[calc(100%+10px)] w-[calc(100vw-2rem)] max-w-xs rounded-lg border border-line bg-surface p-2 shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
              <nav aria-label="Navigasi seluler" className="flex flex-col">
                {site.nav.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="rounded-md px-3 py-2.5 text-sm text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  href="/patch"
                  className="mt-1 flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-semibold text-accent transition-colors hover:bg-surface-2"
                >
                  Cari patch
                  <ArrowRight size={15} weight="bold" aria-hidden />
                </Link>
              </nav>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
