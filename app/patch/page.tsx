import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { MagnifyingGlass } from "@phosphor-icons/react/dist/ssr";
import { FilterBar } from "@/components/filter-bar";
import { ProjectCard } from "@/components/project-card";
import { loadProjects } from "@/lib/data";
import {
  countByPlatform,
  filterProjects,
  parseCatalogQuery,
} from "@/lib/catalog";
import { formatNumber } from "@/lib/format";

export const metadata: Metadata = {
  title: "Katalog patch",
  description:
    "Daftar patch terjemahan bahasa Indonesia lintas platform. Filter berdasarkan platform, status pengerjaan, dan format patch.",
  alternates: { canonical: "/patch" },
};

export const revalidate = 300;

type SearchParams = Record<string, string | string[] | undefined>;

export default async function PatchCatalogPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const query = parseCatalogQuery(params);
  const all = await loadProjects();
  const results = filterProjects(all, query);
  const platforms = countByPlatform(all).filter(
    (platform) => platform.count > 0,
  );
  const isFiltered = Boolean(
    query.q || query.platform || query.status || query.format,
  );

  return (
    <>
      <section className="mx-auto max-w-6xl px-5 pt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Katalog patch
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
              Semua proyek terjemahan yang diarsipkan. Entri bertanda “Contoh”
              hanya memperlihatkan tata letak, bukan rilis nyata.
            </p>
          </div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
            {formatNumber(all.length)} entri
          </p>
        </div>
      </section>

      <div className="mt-8">
        <Suspense
          fallback={
            <div
              aria-hidden
              className="h-[168px] border-y border-line bg-paper-deep/35"
            />
          }
        >
          <FilterBar
            platforms={platforms.map((platform) => ({
              slug: platform.slug,
              short: platform.short,
              count: platform.count,
            }))}
            shown={results.length}
            total={all.length}
          />
        </Suspense>
      </div>

      <section className="mx-auto max-w-6xl px-5 py-10">
        {results.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {results.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
        ) : (
          <div className="mx-auto max-w-xl border border-dashed border-line bg-paper-deep/20 px-6 py-14 text-center">
            <MagnifyingGlass
              size={28}
              weight="regular"
              aria-hidden
              className="mx-auto text-muted"
            />
            <h2 className="mt-4 text-lg font-semibold tracking-tight">
              Tidak ada patch yang cocok
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
              {query.q
                ? `Tidak ada hasil untuk “${query.q}” dengan filter yang aktif.`
                : "Kombinasi filter ini belum punya entri."}{" "}
              Coba longgarkan filter atau cari dengan kata lain.
            </p>
            <Link
              href="/patch"
              className="mt-6 inline-flex h-10 items-center border border-ink bg-ink px-4 text-sm font-medium text-paper hover:bg-ink-soft"
            >
              Tampilkan semua patch
            </Link>
            {isFiltered ? (
              <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                Tautan ini menghapus semua filter
              </p>
            ) : null}
          </div>
        )}
      </section>
    </>
  );
}
