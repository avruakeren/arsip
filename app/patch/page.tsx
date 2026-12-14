import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { FilterBar } from "@/components/filter-bar";
import { PageHeader } from "@/components/page-header";
import { ProjectRow } from "@/components/project-row";
import { loadProjects, loadTeams } from "@/lib/data";
import {
  countByPlatform,
  filterProjects,
  parseCatalogQuery,
} from "@/lib/catalog";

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
  const [all, teams] = await Promise.all([loadProjects(), loadTeams()]);
  const results = filterProjects(all, query, teams);
  const platforms = countByPlatform(all).filter(
    (platform) => platform.count > 0,
  );
  const isFiltered = Boolean(
    query.q || query.platform || query.status || query.format,
  );

  return (
    <>
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <PageHeader
          title="Katalog"
          intro="Semua proyek terjemahan yang diarsipkan. Entri bertanda “Contoh” hanya memperlihatkan tata letak, bukan rilis nyata."
          meta={
            <p className="caps text-muted">{all.length} entri</p>
          }
        />
      </div>

      <Suspense
        fallback={<div aria-hidden className="h-[128px] border-y border-line" />}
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

      <section className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6">
        {results.length > 0 ? (
          <div>
            <div className="hidden grid-cols-[68px_minmax(0,1fr)_130px_150px_104px_86px] gap-x-6 border-b border-line pb-2 lg:grid">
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
          <div className="border-t border-line pt-8">
            <h2 className="text-lg font-semibold">Tidak ada yang cocok</h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
              {query.q
                ? `Tidak ada hasil untuk “${query.q}” dengan filter yang aktif.`
                : "Kombinasi filter ini belum punya entri."}{" "}
              Longgarkan filter atau coba kata lain.
            </p>
            <Link
              href="/patch"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-colors hover:text-ink"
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
