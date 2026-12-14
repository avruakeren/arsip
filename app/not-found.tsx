import Link from "next/link";
import { MagnifyingGlass, ArrowRight } from "@phosphor-icons/react/dist/ssr";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
      <div className="grid gap-10 py-14 sm:py-20 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-16">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-accent-deep">
            Kesalahan 404
          </p>
          <h1 className="mt-4 font-display text-[clamp(4rem,16vw,10rem)] leading-[0.78] tracking-[-0.05em]">
            404
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-muted">
            Halaman ini tidak ada di katalog. Mungkin tautannya berubah, atau
            proyeknya belum tercatat.
          </p>

          <form
            action="/patch"
            role="search"
            className="mt-8 flex max-w-md border-2 border-ink bg-paper focus-within:border-accent"
          >
            <label htmlFor="notfound-q" className="sr-only">
              Cari patch
            </label>
            <MagnifyingGlass
              size={17}
              weight="bold"
              aria-hidden
              className="ml-3.5 shrink-0 self-center text-muted"
            />
            <input
              id="notfound-q"
              name="q"
              type="search"
              placeholder="Cari judul game atau tim"
              className="h-11 w-full bg-transparent px-3 text-sm outline-none placeholder:text-muted/80"
            />
            <button
              type="submit"
              className="h-11 shrink-0 bg-ink px-4 text-sm font-semibold text-paper transition-colors hover:bg-accent hover:text-accent-ink active:translate-y-px"
            >
              Cari
            </button>
          </form>

          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <Link
              href="/patch"
              className="inline-flex items-center gap-1.5 font-semibold decoration-1 underline-offset-4 hover:text-accent-deep hover:underline"
            >
              Semua patch
              <ArrowRight size={14} weight="bold" aria-hidden />
            </Link>
            <Link
              href="/panduan"
              className="text-muted decoration-1 underline-offset-4 hover:text-ink hover:underline"
            >
              Panduan pemasangan
            </Link>
            <Link
              href="/"
              className="text-muted decoration-1 underline-offset-4 hover:text-ink hover:underline"
            >
              Beranda
            </Link>
          </div>
        </div>

        <aside className="hidden self-end lg:block" aria-hidden>
          <div className="ticks h-16 text-line" />
          <p className="mt-4 max-w-[260px] font-mono text-[10px] uppercase leading-relaxed tracking-[0.08em] text-muted">
            Katalog menyimpan catatan rilis, bukan berkas game. Kalau tautan
            rusak, cari lewat judul atau tim.
          </p>
        </aside>
      </div>
    </div>
  );
}
