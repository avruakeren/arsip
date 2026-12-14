import Link from "next/link";
import { MagnifyingGlass, ArrowRight } from "@phosphor-icons/react/dist/ssr";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
      <div className="max-w-xl py-16 sm:py-24">
        <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-accent">
          Kesalahan 404
        </p>
        <h1 className="mt-5 text-[clamp(3.4rem,11vw,6.5rem)] font-semibold leading-[0.9] tracking-[-0.05em]">
          404
        </h1>
        <p className="mt-5 max-w-md text-[15px] leading-relaxed text-muted">
          Halaman ini tidak ada di katalog. Mungkin tautannya berubah, atau
          proyeknya belum tercatat.
        </p>

        <form
          action="/patch"
          role="search"
          className="mt-9 flex max-w-md items-center gap-3 border-b border-line-2 pb-3 transition-colors focus-within:border-accent"
        >
          <label htmlFor="notfound-q" className="sr-only">
            Cari patch
          </label>
          <MagnifyingGlass
            size={17}
            weight="bold"
            aria-hidden
            className="shrink-0 text-muted"
          />
          <input
            id="notfound-q"
            name="q"
            type="search"
            placeholder="Cari judul game atau tim"
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted/80"
          />
          <button
            type="submit"
            className="shrink-0 text-sm font-medium text-accent transition-colors hover:text-ink"
          >
            Cari
          </button>
        </form>

        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <Link
            href="/patch"
            className="inline-flex items-center gap-1.5 font-medium text-ink-2 transition-colors hover:text-accent"
          >
            Semua patch
            <ArrowRight size={13} weight="bold" aria-hidden />
          </Link>
          <Link
            href="/panduan"
            className="text-muted transition-colors hover:text-ink"
          >
            Panduan pemasangan
          </Link>
          <Link
            href="/"
            className="text-muted transition-colors hover:text-ink"
          >
            Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
