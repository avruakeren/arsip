"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { MagnifyingGlass, X } from "@phosphor-icons/react";
import { patchFormatLabels, statusLabels } from "@/lib/types";

const statusOptions = [
  { value: "", label: "Semua status" },
  { value: "released", label: statusLabels.released },
  { value: "in_progress", label: statusLabels.in_progress },
  { value: "hiatus", label: statusLabels.hiatus },
];

const formatOptions = [
  { value: "", label: "Semua format" },
  { value: "ips", label: `Patch ${patchFormatLabels.ips}` },
  { value: "bps", label: `Patch ${patchFormatLabels.bps}` },
  { value: "xdelta", label: `Patch ${patchFormatLabels.xdelta}` },
  { value: "ppf", label: `Patch ${patchFormatLabels.ppf}` },
  { value: "other", label: "Khusus PC" },
];

const sortOptions = [
  { value: "updated", label: "Terbaru diperbarui" },
  { value: "released", label: "Rilis terbaru" },
  { value: "progress", label: "Progres tertinggi" },
  { value: "title", label: "Judul A–Z" },
];

const selectClass =
  "h-9 border-2 border-ink bg-paper px-2 text-[13px] font-medium text-ink-2 transition-colors hover:border-accent focus-visible:border-accent";

export function FilterBar({
  platforms,
  shown,
  total,
}: {
  platforms: { slug: string; short: string; count: number }[];
  shown: number;
  total: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();
  const urlTerm = searchParams.get("q") ?? "";
  const [term, setTerm] = useState(urlTerm);
  const [syncedTerm, setSyncedTerm] = useState(urlTerm);

  // Sinkronkan input kalau URL berubah dari luar (tombol kembali, reset).
  if (urlTerm !== syncedTerm) {
    setSyncedTerm(urlTerm);
    setTerm(urlTerm);
  }

  const platform = searchParams.get("platform") ?? "";
  const status = searchParams.get("status") ?? "";
  const format = searchParams.get("format") ?? "";
  const sort = searchParams.get("sort") ?? "updated";
  const hasFilter = Boolean(platform || status || format || term);

  function apply(updates: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    const qs = params.toString();
    startTransition(() => {
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    });
  }

  return (
    <div className="border-y-2 border-ink bg-paper">
      <div className="mx-auto max-w-[1240px] px-4 py-5 sm:px-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <form
            role="search"
            className="flex w-full max-w-xl border-2 border-ink bg-paper transition-colors focus-within:border-accent"
            onSubmit={(event) => {
              event.preventDefault();
              apply({ q: term.trim() });
            }}
          >
            <label htmlFor="catalog-q" className="sr-only">
              Cari judul, tim, atau pengembang
            </label>
            <MagnifyingGlass
              size={17}
              weight="bold"
              aria-hidden
              className="ml-3.5 shrink-0 self-center text-muted"
            />
            <input
              id="catalog-q"
              name="q"
              type="search"
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              placeholder="Cari judul, tim, atau pengembang"
              className="h-11 w-full bg-transparent px-3 text-sm outline-none placeholder:text-muted/80"
            />
            {term ? (
              <button
                type="button"
                onClick={() => {
                  setTerm("");
                  apply({ q: "" });
                }}
                aria-label="Hapus kata kunci"
                className="mr-1 inline-flex size-8 items-center justify-center self-center text-muted hover:text-ink"
              >
                <X size={14} weight="bold" aria-hidden />
              </button>
            ) : null}
            <button
              type="submit"
              className="h-11 shrink-0 bg-ink px-4 text-sm font-semibold text-paper transition-colors hover:bg-accent hover:text-accent-ink active:translate-y-px"
            >
              Cari
            </button>
          </form>

          <div className="flex items-center gap-4">
            <p
              aria-live="polite"
              className="font-mono text-[11px] uppercase tracking-[0.06em] text-muted"
            >
              {pending ? "Memuat…" : `${shown} / ${total} patch`}
            </p>
            {hasFilter ? (
              <button
                type="button"
                onClick={() => {
                  setTerm("");
                  startTransition(() =>
                    router.replace(pathname, { scroll: false }),
                  );
                }}
                className="text-xs font-semibold text-accent-deep underline decoration-1 underline-offset-4 hover:text-ink"
              >
                Reset
              </button>
            ) : null}
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => apply({ platform: "" })}
              aria-pressed={platform === ""}
              className={`inline-flex h-9 items-center gap-1.5 border-b-2 px-2.5 text-[13px] font-semibold transition-colors ${
                platform === ""
                  ? "border-ink bg-ink text-paper"
                  : "border-transparent text-ink-2 hover:border-ink"
              }`}
            >
              Semua
              <span className="font-mono text-[10px] opacity-60">{total}</span>
            </button>
            {platforms.map((item) => (
              <button
                key={item.slug}
                type="button"
                onClick={() => apply({ platform: item.slug })}
                aria-pressed={platform === item.slug}
                className={`inline-flex h-9 items-center gap-1.5 border-b-2 px-2.5 text-[13px] font-semibold transition-colors ${
                  platform === item.slug
                    ? "border-ink bg-ink text-paper"
                    : "border-transparent text-ink-2 hover:border-ink"
                }`}
              >
                {item.short}
                <span className="font-mono text-[10px] opacity-60">
                  {item.count}
                </span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <select
              aria-label="Filter status"
              value={status}
              onChange={(event) => apply({ status: event.target.value })}
              className={`${selectClass} col-span-1 w-full sm:w-auto`}
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter format patch"
              value={format}
              onChange={(event) => apply({ format: event.target.value })}
              className={`${selectClass} col-span-1 w-full sm:w-auto`}
            >
              {formatOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Urutkan hasil"
              value={sort}
              onChange={(event) => apply({ sort: event.target.value })}
              className={`${selectClass} col-span-2 w-full sm:col-span-1 sm:w-auto`}
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
