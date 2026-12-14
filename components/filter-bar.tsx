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
  "h-9 rounded-md border border-line bg-surface px-2.5 text-[12px] text-ink-2 transition-colors hover:border-line-2 focus-visible:border-accent";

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
    <div className="border-y border-line">
      <div className="mx-auto max-w-[1200px] px-4 py-4 sm:px-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <form
            role="search"
            className="flex w-full max-w-md items-center gap-2 rounded-md border border-line bg-surface py-0.5 pl-3 pr-1 transition-colors focus-within:border-accent"
            onSubmit={(event) => {
              event.preventDefault();
              apply({ q: term.trim() });
            }}
          >
            <label htmlFor="catalog-q" className="sr-only">
              Cari judul, tim, atau pengembang
            </label>
            <MagnifyingGlass
              size={16}
              weight="bold"
              aria-hidden
              className="shrink-0 text-muted"
            />
            <input
              id="catalog-q"
              name="q"
              type="search"
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              placeholder="Cari judul, tim, atau pengembang"
              className="h-9 w-full bg-transparent text-[13px] outline-none placeholder:text-muted/80"
            />
            {term ? (
              <button
                type="button"
                onClick={() => {
                  setTerm("");
                  apply({ q: "" });
                }}
                aria-label="Hapus kata kunci"
                className="inline-flex size-7 shrink-0 items-center justify-center rounded text-muted transition-colors hover:text-ink"
              >
                <X size={13} weight="bold" aria-hidden />
              </button>
            ) : null}
            <button
              type="submit"
              className="h-8 shrink-0 rounded bg-surface-2 px-3 text-[12px] font-semibold text-accent transition-colors hover:text-ink"
            >
              Cari
            </button>
          </form>

          <div className="flex items-center gap-4">
            <p
              aria-live="polite"
              className="font-mono text-[10px] uppercase tracking-[0.06em] text-muted"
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
                className="text-xs font-medium text-accent transition-colors hover:text-ink"
              >
                Reset
              </button>
            ) : null}
          </div>
        </div>

        <div className="mt-3 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => apply({ platform: "" })}
              aria-pressed={platform === ""}
              className={`inline-flex h-8 items-center gap-1.5 border-b px-2.5 text-[13px] transition-colors ${
                platform === ""
                  ? "border-accent text-ink"
                  : "border-transparent text-muted hover:text-ink"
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
                className={`inline-flex h-8 items-center gap-1.5 border-b px-2.5 text-[13px] transition-colors ${
                  platform === item.slug
                    ? "border-accent text-ink"
                    : "border-transparent text-muted hover:text-ink"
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
