import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { FilterBar } from "@/components/filter-bar";
import { PageHeader } from "@/components/page-header";
import { ProjectRow } from "@/components/project-row";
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
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <PageHeader
          title="Katalog"
          intro="Semua proyek terjemahan yang diarsipkan. Entri bertanda “Contoh” hanya memperlihatkan tata letak, bukan rilis nyata."
          meta={
            <div className="text-right">
              <p className="font-display text-[3.5rem] leading-none tracking-[-0.03em]">
                {formatNumber(all.length)}
              </p>
              <p className="caps mt-2 text-muted">Entri</p>
            </div>
          }
        />
      </div>

      <Suspense
        fallback={
          <div
            aria-hidden
            className="h-[176px] border-y-2 border-ink bg-paper"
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

      <section className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6">
        {results.length > 0 ? (
          <div className="border-t-2 border-ink">
            <div className="hidden grid-cols-[76px_minmax(0,1fr)_150px_150px_96px_92px] gap-x-5 border-b border-line px-2 pb-2 lg:grid">
              <span className="caps text-muted">No.</span>
              <span className="caps text-muted">Judul</span>
              <span className="caps text-muted">Platform</span>
              <span className="caps text-muted">Progres</span>
              <span className="caps text-muted">Status</span>
              <span className="caps text-right text-muted">Diperbarui</span>
            </div>
            {results.map((project) => (
              <ProjectRow key={project.slug} project={project} />
            ))}
          </div>
        ) : (
          <div className="border-t-2 border-ink pt-8">
            <p
              aria-hidden
              className="font-display text-[7rem] leading-none tracking-[-0.04em] text-line"
            >
              0
            </p>
            <h2 className="mt-2 font-display text-2xl tracking-[-0.02em]">
              Tidak ada yang cocok
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
              {query.q
                ? `Tidak ada hasil untuk “${query.q}” dengan filter yang aktif.`
                : "Kombinasi filter ini belum punya entri."}{" "}
              Longgarkan filter atau coba kata lain.
            </p>
            <Link
              href="/patch"
              className="mt-6 inline-flex h-11 items-center gap-2 bg-ink px-5 text-sm font-semibold text-paper transition-colors hover:bg-accent hover:text-accent-ink active:translate-y-px"
            >
              Tampilkan semua patch
              <ArrowRight size={14} weight="bold" aria-hidden />
            </Link>
            {isFiltered ? (
              <p className="mt-3 text-xs text-muted">
                Tautan ini menghapus semua filter.
              </p>
            ) : null}
          </div>
        )}
      </section>
    </>
  );
}
