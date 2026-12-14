import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, DownloadSimple, Info } from "@phosphor-icons/react/dist/ssr";
import { CoverageList } from "@/components/coverage-list";
import { HashCopy } from "@/components/hash-copy";
import { PatchMapFigure } from "@/components/patch-map";
import { ProgressBar } from "@/components/progress-bar";
import { ReleaseLinkRow } from "@/components/release-link-row";
import { ScreenshotGrid } from "@/components/screenshot-grid";
import { FormatBadge, SampleBadge, StatusBadge } from "@/components/badges";
import { SectionTitle } from "@/components/page-header";
import { seedProjects } from "@/content/projects";
import { loadProject, loadTeams } from "@/lib/data";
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
  const [project, teams] = await Promise.all([
    loadProject(slug),
    loadTeams(),
  ]);

  if (!project) notFound();

  const platform = getPlatform(project.platform);
  const team = getTeam(project.teamSlug, teams);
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
    image: project.screenshots?.length
      ? project.screenshots.map((shot) =>
          /^https?:\/\//.test(shot.src) ? shot.src : `${site.url}${shot.src}`,
        )
      : undefined,
    creator: team ? { "@type": "Organization", name: team.name } : undefined,
    isBasedOn: { "@type": "VideoGame", name: project.titleEn },
  };

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="mx-auto max-w-[1200px] px-4 pt-8 sm:px-6 sm:pt-10">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.06em] text-muted"
        >
          <Link href="/" className="transition-colors hover:text-ink">
            Beranda
          </Link>
          <span aria-hidden className="text-line-2">/</span>
          <Link href="/patch" className="transition-colors hover:text-ink">
            Katalog
          </Link>
          <span aria-hidden className="text-line-2">/</span>
          <span aria-current="page" className="truncate text-ink-2">
            {project.titleEn}
          </span>
        </nav>

        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-16">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={project.status} long />
              {release ? <FormatBadge format={release.format} /> : null}
              {project.isSample ? <SampleBadge /> : null}
            </div>

            <h1 className="text-balance-tight mt-4 text-[clamp(2.1rem,4.6vw,3.4rem)] font-semibold leading-[1.02] tracking-[-0.035em]">
              {project.titleEn}
            </h1>
            {project.titleJp ? (
              <p className="mt-2 text-sm text-muted" lang="ja">
                {project.titleJp}
              </p>
            ) : null}

            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted">
              {project.summary}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a
                href="#rilis"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-colors hover:text-ink"
              >
                Rilis &amp; tautan
                <ArrowRight size={14} weight="bold" aria-hidden />
              </a>
              <Link
                href="/panduan"
                className="text-sm text-muted transition-colors hover:text-ink"
              >
                Panduan pemasangan
              </Link>
            </div>

            {project.isSample ? (
              <p className="mt-5 flex max-w-lg items-start gap-2 text-xs leading-relaxed text-muted">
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

          <dl className="self-start border-t border-line text-sm">
            {[
              { term: "Platform", value: platform?.name ?? project.platform },
              { term: "Pengembang", value: project.developer },
              { term: "Tahun", value: String(project.year) },
              {
                term: "Penerjemah",
                value: team ? (
                  <Link
                    href={`/tim/${team.slug}`}
                    className="transition-colors hover:text-accent"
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
                className="flex items-baseline justify-between gap-4 border-b border-line py-3"
              >
                <dt className="caps text-muted">{item.term}</dt>
                <dd className="text-right text-ink-2">{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <section aria-label="Ringkasan berkas" className="mt-12 border-y border-line">
          <dl className="grid grid-cols-2 gap-x-8 gap-y-6 py-6 lg:grid-cols-4">
            {[
              {
                term: "Status",
                value: (
                  <span className="text-[15px] font-medium leading-tight">
                    {statusLabels[project.status]}
                  </span>
                ),
              },
              {
                term: "Progres",
                value:
                  project.progressPct != null ? (
                    <div>
                      <p className="text-2xl font-semibold leading-none tracking-[-0.02em]">
                        {formatPercent(project.progressPct)}
                      </p>
                      <ProgressBar
                        value={project.progressPct}
                        label={`Progres ${project.titleEn}`}
                        className="mt-2.5 max-w-[120px]"
                      />
                    </div>
                  ) : (
                    <span className="font-mono text-sm text-muted">—</span>
                  ),
              },
              {
                term: "Dialog",
                value: project.dialogue ? (
                  <span className="font-mono text-[12px] text-ink-2">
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
                  <span className="font-mono text-[11px] uppercase tracking-[0.04em] text-ink-2">
                    {formatDate(project.updatedAt)}
                  </span>
                ),
              },
            ].map((item) => (
              <div key={item.term}>
                <dt className="caps text-muted">{item.term}</dt>
                <dd className="mt-2.5">{item.value}</dd>
              </div>
            ))}
          </dl>
          {project.progressNote ? (
            <p className="border-t border-line py-3 text-xs leading-relaxed text-muted">
              {project.progressNote}
            </p>
          ) : null}
        </section>

        <div className="space-y-16 py-14">
          {project.screenshots?.length ? (
            <section aria-labelledby="tangkapan">
              <SectionTitle
                id="tangkapan"
                meta={`${project.screenshots.length} gambar`}
              >
                Tangkapan layar
              </SectionTitle>
              <ScreenshotGrid shots={project.screenshots} />
            </section>
          ) : null}

          {project.coverage?.length ? (
            <section aria-labelledby="cakupan">
              <SectionTitle id="cakupan" meta="Per kategori">
                Cakupan terjemahan
              </SectionTitle>
              <CoverageList items={project.coverage} />
            </section>
          ) : null}

          <section aria-labelledby="rilis">
            <SectionTitle id="rilis" meta={`${project.releases.length} versi`}>
              Rilis &amp; tautan
            </SectionTitle>

            {project.releases.length === 0 ? (
              <p className="mt-4 text-sm text-muted">
                Belum ada rilis yang dicatat.
              </p>
            ) : null}

            <div className="mt-8 space-y-12">
              {project.releases.map((item, index) => {
                const primary =
                  index === 0
                    ? item.links.find((link) => link.url && link.verified)
                    : undefined;
                const primaryUrl = primary?.url ?? null;
                const restLinks = primary
                  ? item.links.filter((link) => link !== primary)
                  : item.links;

                return (
                  <article
                    key={`${item.version}-${item.releasedAt}`}
                    className="border-t border-line pt-6"
                  >
                    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-16">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline justify-between gap-3">
                          <h3 className="text-2xl font-semibold leading-none tracking-[-0.02em]">
                            {item.version}
                          </h3>
                          <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
                            {formatDate(item.releasedAt)}
                          </p>
                        </div>

                        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
                          <span>{patchFormatLabels[item.format]}</span>
                          <span>{item.baseRomRegion}</span>
                          <span>{formatBytes(item.filesizeBytes)}</span>
                        </p>

                        {item.summary ? (
                          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
                            {item.summary}
                          </p>
                        ) : null}

                        {item.notes.length > 0 ? (
                          <details className="group mt-5 max-w-xl border-t border-line">
                            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-3 marker:content-none">
                              <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
                                Catatan rilis ({item.notes.length})
                              </span>
                              <span
                                aria-hidden
                                className="font-mono text-base leading-none text-accent transition-transform group-open:rotate-45"
                              >
                                +
                              </span>
                            </summary>
                            <ul className="space-y-2 pb-2">
                              {item.notes.map((note) => (
                                <li
                                  key={note.slice(0, 40)}
                                  className="flex gap-2.5 text-sm leading-relaxed text-muted"
                                >
                                  <span aria-hidden className="text-accent">·</span>
                                  <span className="min-w-0 break-words">{note}</span>
                                </li>
                              ))}
                            </ul>
                          </details>
                        ) : null}
                      </div>

                      <div className="border-t border-line pt-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                        {primaryUrl ? (
                          <a
                            href={primaryUrl}
                            target="_blank"
                            rel="noopener noreferrer nofollow"
                            className="flex h-11 items-center justify-between gap-3 rounded-md bg-accent px-4 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-deep active:translate-y-px"
                          >
                            <span className="inline-flex items-center gap-2">
                              <DownloadSimple
                                size={15}
                                weight="bold"
                                aria-hidden
                              />
                              Unduh {item.version}
                            </span>
                            <span className="font-mono text-[10px] uppercase tracking-[0.06em] opacity-70">
                              {patchFormatLabels[item.format]} ·{" "}
                              {formatBytes(item.filesizeBytes)}
                            </span>
                          </a>
                        ) : null}

                        {item.baseRomSha1 ? (
                          <HashCopy
                            value={item.baseRomSha1}
                            label="SHA-1 ROM dasar"
                            className={primaryUrl ? "mt-5" : ""}
                          />
                        ) : null}

                        <div
                          className={
                            primaryUrl || item.baseRomSha1
                              ? "mt-5 space-y-2"
                              : "space-y-2"
                          }
                        >
                          {restLinks.map((link) => (
                            <ReleaseLinkRow key={link.label} link={link} />
                          ))}
                        </div>

                        {item.requirements.length > 0 ? (
                          <div className="mt-5 border-t border-line pt-4">
                            <p className="caps text-muted">Perlu disiapkan</p>
                            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-muted">
                              {item.requirements.map((req) => (
                                <li key={req} className="flex gap-2.5">
                                  <span
                                    aria-hidden
                                    className="mt-1.5 size-1 shrink-0 bg-accent"
                                  />
                                  <span>{req}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ) : null}
                      </div>
                    </div>

                    {item.install ? (
                      <div className="mt-8 border-t border-line pt-6">
                        <p className="caps text-muted">
                          Petunjuk pemasangan
                        </p>
                        {item.install.tool ? (
                          <p className="mt-3 text-sm text-ink-2">
                            Tool:{" "}
                            <span className="text-ink">
                              {item.install.tool}
                            </span>
                          </p>
                        ) : null}
                        {item.install.steps.length > 0 ? (
                          <ol className="mt-4 max-w-2xl space-y-3">
                            {item.install.steps.map((step, stepIndex) => (
                              <li
                                key={step}
                                className="flex gap-3 text-sm leading-relaxed text-ink-2"
                              >
                                <span className="mt-0.5 shrink-0 font-mono text-[10px] text-accent">
                                  {String(stepIndex + 1).padStart(2, "0")}
                                </span>
                                <span>{step}</span>
                              </li>
                            ))}
                          </ol>
                        ) : null}
                        {item.install.notes?.length ? (
                          <ul className="mt-4 max-w-2xl space-y-2">
                            {item.install.notes.map((note) => (
                              <li
                                key={note}
                                className="flex gap-2.5 text-xs leading-relaxed text-muted"
                              >
                                <span aria-hidden className="text-accent">
                                  ·
                                </span>
                                <span>{note}</span>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                        <p className="mt-5 flex max-w-xl items-start gap-2 text-xs leading-relaxed text-muted">
                          <Info
                            size={13}
                            weight="bold"
                            aria-hidden
                            className="mt-0.5 shrink-0 text-accent"
                          />
                          Cocokkan region dan SHA-1 ROM sebelum menambal.
                          Patch hanya untuk dump ROM milik sendiri.
                        </p>
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          </section>

          {map ? (
            <section aria-labelledby="peta">
              <SectionTitle id="peta" meta="Dari berkas IPS">
                Peta patch
              </SectionTitle>
              <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
                <span>{formatNumber(map.blocks.length)} blok</span>
                <span>{formatBytes(map.patchedBytes)} ditulis</span>
                <span className="text-accent">
                  {formatPercent(map.coveragePct)} ROM
                </span>
              </p>
              <PatchMapFigure map={map} className="mt-4 text-ink" />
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
                  <span className="text-sm font-medium">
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
                      className="grid gap-1 border-t border-line py-4 sm:grid-cols-[120px_minmax(0,1fr)] sm:gap-8"
                    >
                      <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
                        {formatDate(update.date)}
                      </p>
                      <div>
                        <h3 className="text-sm font-medium tracking-[-0.01em]">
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

        <div className="border-t border-line py-6">
          <Link
            href="/patch"
            className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.06em] text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft size={13} weight="bold" aria-hidden />
            Kembali ke katalog
          </Link>
        </div>
      </section>
    </article>
  );
}
