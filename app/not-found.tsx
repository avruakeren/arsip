import Link from "next/link";
import { MagnifyingGlass } from "@phosphor-icons/react/dist/ssr";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col items-start px-5 py-20">
      <p className="label-mono text-muted">404</p>
      <h1 className="mt-3 max-w-xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
        Halaman ini tidak ada di katalog.
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
        Mungkin tautannya berubah, atau proyeknya belum tercatat. Coba cari dari
        katalog.
      </p>

      <form
        action="/patch"
        role="search"
        className="mt-7 flex w-full max-w-md border border-line bg-paper focus-within:border-ink/50"
      >
        <label htmlFor="notfound-q" className="sr-only">
          Cari patch
        </label>
        <MagnifyingGlass
          size={16}
          weight="bold"
          aria-hidden
          className="ml-3 shrink-0 self-center text-muted"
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
          className="h-11 shrink-0 bg-ink px-4 text-sm font-medium text-paper hover:bg-ink-soft"
        >
          Cari
        </button>
      </form>

      <div className="mt-6 flex flex-wrap gap-4 text-sm">
        <Link
          href="/patch"
          className="font-medium decoration-1 underline-offset-4 hover:underline"
        >
          Semua patch
        </Link>
        <Link
          href="/panduan"
          className="text-muted decoration-1 underline-offset-4 hover:text-ink hover:underline"
        >
          Panduan pemasangan
        </Link>
      </div>
    </div>
  );
}
