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
    <div className="border-y border-line bg-paper-deep/35">
      <div className="mx-auto max-w-6xl px-5 py-5">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <form
              role="search"
              className="flex w-full max-w-md items-center border border-line bg-paper focus-within:border-ink/50"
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
                className="ml-3 shrink-0 text-muted"
              />
              <input
                id="catalog-q"
                name="q"
                type="search"
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                placeholder="Cari judul, tim, atau pengembang"
                className="h-10 w-full bg-transparent px-3 text-sm outline-none placeholder:text-muted/80"
              />
              {term ? (
                <button
                  type="button"
                  onClick={() => {
                    setTerm("");
                    apply({ q: "" });
                  }}
                  aria-label="Hapus kata kunci"
                  className="mr-1 inline-flex size-8 items-center justify-center text-muted hover:text-ink"
                >
                  <X size={14} weight="bold" aria-hidden />
                </button>
              ) : null}
              <button
                type="submit"
                className="h-10 shrink-0 bg-ink px-4 text-sm font-medium text-paper hover:bg-ink-soft"
              >
                Cari
              </button>
            </form>

            <p
              aria-live="polite"
              className="shrink-0 font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
            >
              {pending ? "Memuat…" : `${shown} dari ${total} patch`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => apply({ platform: "" })}
              aria-pressed={platform === ""}
              className={`border px-2.5 py-1 text-xs font-medium transition-colors ${
                platform === ""
                  ? "border-ink bg-ink text-paper"
                  : "border-line bg-paper text-ink-soft hover:border-ink/40"
              }`}
            >
              Semua platform
            </button>
            {platforms.map((item) => (
              <button
                key={item.slug}
                type="button"
                onClick={() => apply({ platform: item.slug })}
                aria-pressed={platform === item.slug}
                className={`border px-2.5 py-1 text-xs font-medium transition-colors ${
                  platform === item.slug
                    ? "border-ink bg-ink text-paper"
                    : "border-line bg-paper text-ink-soft hover:border-ink/40"
                }`}
              >
                {item.short}
                <span
                  className={`ml-1.5 font-mono text-[10px] ${
                    platform === item.slug ? "text-paper/70" : "text-muted"
                  }`}
                >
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
              className="h-9 w-full border border-line bg-paper px-2 text-xs font-medium text-ink-soft hover:border-ink/40 sm:w-auto"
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
              className="h-9 w-full border border-line bg-paper px-2 text-xs font-medium text-ink-soft hover:border-ink/40 sm:w-auto"
            >
              {formatOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <span aria-hidden className="mx-1 hidden h-4 w-px bg-line sm:block" />

            <select
              aria-label="Urutkan hasil"
              value={sort}
              onChange={(event) => apply({ sort: event.target.value })}
              className="col-span-2 h-9 w-full border border-line bg-paper px-2 text-xs font-medium text-ink-soft hover:border-ink/40 sm:col-span-1 sm:w-auto"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            {hasFilter ? (
              <button
                type="button"
                onClick={() => {
                  setTerm("");
                  startTransition(() => router.replace(pathname, { scroll: false }));
                }}
                className="col-span-2 ml-auto inline-flex h-9 items-center gap-1.5 px-2 text-xs font-medium text-muted underline decoration-1 underline-offset-4 hover:text-ink sm:col-span-1"
              >
                Reset filter
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
