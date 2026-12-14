import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Info } from "@phosphor-icons/react/dist/ssr";
import { HashCopy } from "@/components/hash-copy";
import { PatchMapFigure } from "@/components/patch-map";
import { ProgressBar } from "@/components/progress-bar";
import { ReleaseLinkRow } from "@/components/release-link-row";
import { FormatBadge, SampleBadge, StatusBadge } from "@/components/badges";
import { SectionTitle } from "@/components/page-header";
import { seedProjects } from "@/content/projects";
import { loadProject } from "@/lib/data";
import { getPatchMap } from "@/lib/patch-map";
import { getPlatform, getTeam, latestRelease } from "@/lib/catalog";
import {
  formatBytes,
  formatDate,
  formatNumber,
  formatPercent,
} from "@/lib/format";
import { patchFormatLabels, statusLabels } from "@/lib/types";
import { site } from "@/lib/site";

export const revalidate = 300;

export async function generateStaticParams() {
  return seedProjects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await loadProject(slug);

  if (!project) return { title: "Proyek tidak ditemukan" };

  return {
    title: `${project.titleEn} — Patch Indonesia`,
    description: project.summary,
    alternates: { canonical: `/patch/${project.slug}` },
    openGraph: {
      type: "article",
      title: `${project.titleEn} — Patch Indonesia`,
      description: project.summary,
      url: `/patch/${project.slug}`,
    },
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await loadProject(slug);

  if (!project) notFound();

  const platform = getPlatform(project.platform);
  const team = getTeam(project.teamSlug);
  const release = latestRelease(project);
  const map = getPatchMap(project.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: `${project.titleEn} — Terjemahan Indonesia`,
    abstract: project.summary,
    inLanguage: "id",
    version: release?.version,
    dateModified: project.updatedAt,
    url: `${site.url}/patch/${project.slug}`,
    creator: team ? { "@type": "Organization", name: team.name } : undefined,
    isBasedOn: { "@type": "VideoGame", name: project.titleEn },
  };

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="bg-ink text-paper">
        <div className="mx-auto max-w-[1240px] px-4 pb-9 pt-5 sm:px-6 sm:pb-10">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.06em] text-paper/45"
          >
            <Link href="/" className="transition-colors hover:text-accent">
              Beranda
            </Link>
            <span aria-hidden>/</span>
            <Link href="/patch" className="transition-colors hover:text-accent">
              Katalog
            </Link>
            <span aria-hidden>/</span>
            <span aria-current="page" className="truncate text-paper/75">
              {project.titleEn}
            </span>
          </nav>

          <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-16">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={project.status} long />
                {release ? <FormatBadge format={release.format} /> : null}
                {project.isSample ? <SampleBadge /> : null}
              </div>

              <h1 className="mt-4 font-display text-[clamp(2.1rem,5.4vw,4rem)] leading-[0.9] tracking-[-0.04em] text-balance-tight">
                {project.titleEn}
              </h1>
              {project.titleJp ? (
                <p className="mt-2 text-sm text-paper/45" lang="ja">
                  {project.titleJp}
                </p>
              ) : null}

              <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-paper/70">
                {project.summary}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
                <a
                  href="#rilis"
                  className="inline-flex h-11 items-center gap-2 bg-accent px-5 text-sm font-bold text-accent-ink transition-colors hover:bg-paper hover:text-ink active:translate-y-px"
                >
                  Rilis &amp; tautan
                  <ArrowRight size={15} weight="bold" aria-hidden />
                </a>
                <Link
                  href="/panduan"
                  className="text-sm font-semibold text-paper/70 decoration-1 underline-offset-4 hover:text-paper hover:underline"
                >
                  Panduan pemasangan
                </Link>
              </div>

              {project.isSample ? (
                <p className="mt-5 flex max-w-lg items-start gap-2 text-xs leading-relaxed text-paper/55">
                  <Info
                    size={14}
                    weight="bold"
                    aria-hidden
                    className="mt-0.5 shrink-0 text-accent"
                  />
                  Entri contoh. Tidak ada rilis atau tautan nyata.
                </p>
              ) : null}
            </div>

            <dl className="grid grid-cols-2 gap-x-6 self-start border-t-2 border-paper/25 pt-3 text-sm lg:grid-cols-1">
              {[
                { term: "Platform", value: platform?.name ?? project.platform },
                { term: "Pengembang", value: project.developer },
                { term: "Tahun", value: String(project.year) },
                {
                  term: "Penerjemah",
                  value: team ? (
                    <Link
                      href={`/tim/${team.slug}`}
                      className="decoration-1 underline-offset-4 hover:text-accent hover:underline"
                    >
                      {team.name}
                    </Link>
                  ) : (
                    "—"
                  ),
                },
              ].map((item) => (
                <div
                  key={item.term}
                  className="flex items-baseline justify-between gap-4 border-b border-paper/15 py-2.5 lg:py-3"
                >
                  <dt className="font-mono text-[10px] uppercase tracking-[0.06em] text-paper/45">
                    {item.term}
                  </dt>
                  <dd className="text-right text-paper/90">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section aria-label="Ringkasan berkas" className="border-b-2 border-ink">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
          <dl className="grid grid-cols-2 lg:grid-cols-4">
            {[
              {
                term: "Status",
                value: (
                  <span className="text-[15px] font-semibold leading-tight">
                    {statusLabels[project.status]}
                  </span>
                ),
              },
              {
                term: "Progres",
                value: (
                  <div>
                    <p className="font-display text-[2rem] leading-none tracking-[-0.03em]">
                      {formatPercent(project.progressPct)}
                    </p>
                    <ProgressBar
                      value={project.progressPct}
                      label={`Progres ${project.titleEn}`}
                      className="mt-2 max-w-[150px]"
                    />
                  </div>
                ),
              },
              {
                term: "Dialog",
                value: project.dialogue ? (
                  <span className="font-mono text-[13px]">
                    {formatNumber(project.dialogue.done)}
                    <span className="text-muted"> / </span>
                    {formatNumber(project.dialogue.total)}
                    <span className="ml-1.5 text-[10px] uppercase text-muted">
                      {project.dialogue.unit}
                    </span>
                  </span>
                ) : (
                  <span className="font-mono text-sm text-muted">—</span>
                ),
              },
              {
                term: "Diperbarui",
                value: (
                  <span className="font-mono text-[12px] uppercase tracking-[0.04em]">
                    {formatDate(project.updatedAt)}
                  </span>
                ),
              },
            ].map((item, index) => (
              <div
                key={item.term}
                className={`py-4 sm:py-5 ${
                  index % 2 === 1 ? "border-l border-line pl-4" : ""
                } ${index < 2 ? "border-b border-line lg:border-b-0" : ""} ${
                  index > 0 ? "lg:border-l lg:border-line lg:pl-6" : ""
                } ${index === 0 ? "lg:pl-0" : ""}`}
              >
                <dt className="caps text-muted">{item.term}</dt>
                <dd className="mt-2">{item.value}</dd>
              </div>
            ))}
          </dl>
          {project.progressNote ? (
            <p className="border-t border-line py-3 text-sm leading-relaxed text-muted">
              {project.progressNote}
            </p>
          ) : null}
        </div>
      </section>

      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="space-y-14 py-12">
          <section aria-labelledby="rilis">
            <SectionTitle
              id="rilis"
              meta={`${project.releases.length} versi`}
            >
              Rilis &amp; tautan
            </SectionTitle>

            {project.releases.length === 0 ? (
              <p className="mt-4 text-sm text-muted">
                Belum ada rilis yang dicatat.
              </p>
            ) : null}

            <div className="mt-6 space-y-10">
              {project.releases.map((item) => (
                <article
                  key={`${item.version}-${item.releasedAt}`}
                  className="border-t-2 border-ink pt-4"
                >
                  <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline justify-between gap-3">
                        <h3 className="font-display text-[2.25rem] leading-none tracking-[-0.03em]">
                          {item.version}
                        </h3>
                        <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-muted">
                          {formatDate(item.releasedAt)}
                        </p>
                      </div>

                      <p className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-2">
                        <span>{patchFormatLabels[item.format]}</span>
                        <span>{item.baseRomRegion}</span>
                        <span>{formatBytes(item.filesizeBytes)}</span>
                      </p>

                      {item.summary ? (
                        <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-2">
                          {item.summary}
                        </p>
                      ) : null}

                      {item.notes.length > 0 ? (
                        <details className="group mt-4 max-w-xl border-t border-line">
                          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-3 marker:content-none">
                            <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                              Catatan rilis ({item.notes.length})
                            </span>
                            <span
                              aria-hidden
                              className="font-mono text-base leading-none text-accent transition-transform group-open:rotate-45"
                            >
                              +
                            </span>
                          </summary>
                          <ul className="space-y-1.5 pb-2">
                            {item.notes.map((note) => (
                              <li
                                key={note.slice(0, 40)}
                                className="grid grid-cols-[12px_1fr] gap-2 text-sm leading-relaxed text-muted"
                              >
                                <span aria-hidden className="text-accent">
                                  +
                                </span>
                                <span className="min-w-0 break-words">
                                  {note}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </details>
                      ) : null}
                    </div>

                    <div className="border-t border-line pt-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                      {item.baseRomSha1 ? (
                        <HashCopy
                          value={item.baseRomSha1}
                          label="SHA-1 ROM dasar"
                        />
                      ) : null}

                      <div className="mt-4 space-y-2">
                        {item.links.map((link) => (
                          <ReleaseLinkRow key={link.label} link={link} />
                        ))}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {map ? (
            <section aria-labelledby="peta">
              <SectionTitle id="peta" meta="Dari berkas IPS">
                Peta patch
              </SectionTitle>
              <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                <span>{formatNumber(map.blocks.length)} blok</span>
                <span>{formatBytes(map.patchedBytes)} ditulis</span>
                <span className="text-accent-deep">
                  {formatPercent(map.coveragePct)} ROM
                </span>
              </p>
              <PatchMapFigure map={map} className="mt-3 text-ink" />
            </section>
          ) : null}

          {project.updates.length > 0 ? (
            <section aria-labelledby="riwayat">
              <SectionTitle
                id="riwayat"
                meta={`${project.updates.length} catatan`}
              >
                Riwayat
              </SectionTitle>
              <details className="group mt-4 border-t border-line">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-3.5 marker:content-none">
                  <span className="text-sm font-semibold">
                    Lihat catatan perubahan
                  </span>
                  <span
                    aria-hidden
                    className="font-mono text-base leading-none text-accent transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <ol>
                  {project.updates.map((update) => (
                    <li
                      key={`${update.date}-${update.title}`}
                      className="grid gap-1 border-t border-line py-3.5 sm:grid-cols-[120px_minmax(0,1fr)] sm:gap-6"
                    >
                      <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
                        {formatDate(update.date)}
                      </p>
                      <div>
                        <h3 className="text-sm font-semibold tracking-[-0.01em]">
                          {update.title}
                        </h3>
                        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
                          {update.body}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </details>
            </section>
          ) : null}
        </div>
      </div>

      <div className="mx-auto max-w-[1240px] border-t border-line px-4 py-6 sm:px-6">
        <Link
          href="/patch"
          className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.08em] text-muted decoration-1 underline-offset-4 hover:text-ink hover:underline"
        >
          <ArrowLeft size={13} weight="bold" aria-hidden />
          Kembali ke katalog
        </Link>
      </div>
    </article>
  );
}
