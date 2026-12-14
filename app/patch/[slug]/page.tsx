import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Info,
} from "@phosphor-icons/react/dist/ssr";
import { CoverPlate } from "@/components/cover-plate";
import { HashCopy } from "@/components/hash-copy";
import { ProgressBar } from "@/components/progress-bar";
import { ReleaseLinkRow } from "@/components/release-link-row";
import { FormatBadge, SampleBadge, StatusBadge } from "@/components/badges";
import { seedProjects } from "@/content/projects";
import { loadProject } from "@/lib/data";
import { getPlatform, getTeam, latestRelease } from "@/lib/catalog";
import { installGuides } from "@/lib/guides";
import {
  formatBytes,
  formatDate,
  formatNumber,
  formatPercent,
} from "@/lib/format";
import { patchFormatLabels } from "@/lib/types";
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

function SectionTitle({
  index,
  id,
  children,
}: {
  index: string;
  id: string;
  children: ReactNode;
}) {
  return (
    <h2
      id={id}
      className="flex items-baseline gap-3 border-b border-line pb-2 text-xl font-semibold tracking-tight"
    >
      <span className="label-mono text-muted">{index}</span>
      {children}
    </h2>
  );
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
  const guide = release ? installGuides[release.format] : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: `${project.titleEn} — Terjemahan Indonesia`,
    abstract: project.summary,
    inLanguage: "id",
    version: release?.version,
    dateModified: project.updatedAt,
    url: `${site.url}/patch/${project.slug}`,
    creator: team
      ? { "@type": "Organization", name: team.name }
      : undefined,
    isBasedOn: { "@type": "VideoGame", name: project.titleEn },
  };

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="mx-auto max-w-6xl px-5 pt-8">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 label-mono text-muted"
        >
          <Link href="/" className="hover:text-ink">
            Beranda
          </Link>
          <span aria-hidden>/</span>
          <Link href="/patch" className="hover:text-ink">
            Katalog
          </Link>
          <span aria-hidden>/</span>
          <span aria-current="page" className="truncate text-ink-soft">
            {project.titleEn}
          </span>
        </nav>

        <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1fr_420px]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={project.status} />
              {release ? <FormatBadge format={release.format} /> : null}
              {project.isSample ? <SampleBadge /> : null}
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                {project.catalogNo}
              </span>
            </div>

            <h1 className="mt-4 text-3xl font-semibold leading-[1.08] tracking-tight text-balance-tight sm:text-4xl">
              {project.titleEn}
            </h1>
            {project.titleJp ? (
              <p className="mt-2 font-mono text-xs text-muted" lang="ja">
                {project.titleJp}
              </p>
            ) : null}

            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
              {project.summary}
            </p>

            {project.isSample ? (
              <div className="mt-5 flex gap-2.5 border border-warn/30 bg-warn-soft px-3 py-2.5 text-xs leading-relaxed text-warn">
                <Info
                  size={15}
                  weight="bold"
                  aria-hidden
                  className="mt-0.5 shrink-0"
                />
                <p>
                  Entri contoh untuk memperlihatkan tata letak. Tidak ada rilis
                  nyata dan tidak ada tautan unduh di halaman ini.
                </p>
              </div>
            ) : null}

            <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-4 text-sm sm:grid-cols-4">
              <div>
                <dt className="label-mono text-muted">Platform</dt>
                <dd className="mt-1 font-medium">
                  {platform?.short ?? project.platform}
                </dd>
              </div>
              <div>
                <dt className="label-mono text-muted">Pengembang</dt>
                <dd className="mt-1 font-medium">{project.developer}</dd>
              </div>
              <div>
                <dt className="label-mono text-muted">Tahun</dt>
                <dd className="mt-1 font-mono text-xs leading-5">
                  {project.year}
                </dd>
              </div>
              <div>
                <dt className="label-mono text-muted">Genre</dt>
                <dd className="mt-1">{project.genres.join(", ")}</dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-wrap gap-2">
              <a
                href="#rilis"
                className="inline-flex h-10 items-center gap-2 bg-ink px-4 text-sm font-medium text-paper transition-colors hover:bg-ink-soft"
              >
                Lihat rilis &amp; tautan
                <ArrowRight size={14} weight="bold" aria-hidden />
              </a>
              <a
                href="#pasang"
                className="inline-flex h-10 items-center border border-line px-4 text-sm font-medium text-ink-soft transition-colors hover:border-ink/40 hover:text-ink"
              >
                Cara memasang
              </a>
            </div>
          </div>

          <CoverPlate project={project} size="large" link={false} />
        </div>
      </div>

      <div className="mx-auto mt-14 max-w-6xl px-5 pb-4">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0 space-y-12">
            <section aria-labelledby="tentang">
              <SectionTitle id="tentang" index="01">
                Tentang patch
              </SectionTitle>
              <div className="mt-4 max-w-[68ch] space-y-3 text-sm leading-relaxed text-ink-soft">
                {project.description.map((paragraph) => (
                  <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                ))}
              </div>
            </section>

            <section aria-labelledby="status">
              <SectionTitle id="status" index="02">
                Status terjemahan
              </SectionTitle>

              <div className="mt-4 border border-line bg-paper-deep/25 p-4">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <p className="font-mono text-2xl font-medium tracking-tight">
                    {formatPercent(project.progressPct)}
                  </p>
                  {project.dialogue ? (
                    <p className="font-mono text-[11px] text-muted">
                      {formatNumber(project.dialogue.done)} /{" "}
                      {formatNumber(project.dialogue.total)}{" "}
                      {project.dialogue.unit}
                    </p>
                  ) : null}
                </div>
                <div className="mt-3">
                  <ProgressBar value={project.progressPct} />
                </div>
                {project.progressNote ? (
                  <p className="mt-3 text-xs leading-relaxed text-muted">
                    {project.progressNote}
                  </p>
                ) : null}
              </div>
            </section>

            <section aria-labelledby="pasang">
              <SectionTitle id="pasang" index="03">
                Cara memasang
              </SectionTitle>

              {release ? (
                <>
                  <p className="mt-4 text-sm leading-relaxed text-muted">
                    Sebelum menerapkan patch, pastikan berkas sumber cocok.
                    Region atau revisi yang salah tetap bisa menghasilkan ROM
                    rusak, terutama pada patch IPS.
                  </p>
                  <ul className="mt-4 space-y-2">
                    {release.requirements.map((item) => (
                      <li
                        key={item}
                        className="grid grid-cols-[18px_1fr] gap-2 text-sm leading-relaxed text-ink-soft"
                      >
                        <CheckCircle
                          size={16}
                          weight="regular"
                          aria-hidden
                          className="mt-0.5 text-accent"
                        />
                        <span className="min-w-0 break-words">{item}</span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="mt-4 text-sm text-muted">
                  Belum ada rilis, jadi belum ada instruksi pemasangan khusus.
                </p>
              )}

              {guide ? (
                <details className="mt-5 border border-line bg-paper" open>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-medium marker:content-none">
                    <span>
                      Panduan {guide.title}
                      {platform ? ` · ${platform.name}` : ""}
                    </span>
                    <span
                      aria-hidden
                      className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted"
                    >
                      langkah
                    </span>
                  </summary>
                  <div className="border-t border-line px-4 py-4">
                    <ol className="space-y-2.5">
                      {guide.steps.map((step, index) => (
                        <li
                          key={step.slice(0, 40)}
                          className="grid grid-cols-[22px_1fr] gap-2 text-sm leading-relaxed text-ink-soft"
                        >
                          <span className="pt-0.5 font-mono text-[10px] text-muted">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>

                    <p className="label-mono mt-5 text-muted">Alat yang dipakai</p>
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {guide.tools.map((tool) => (
                        <li
                          key={tool.name}
                          className="border border-line px-2 py-1 text-xs text-ink-soft"
                        >
                          {tool.name}
                          <span className="text-muted"> · {tool.platform}</span>
                        </li>
                      ))}
                    </ul>

                    {guide.caveat ? (
                      <p className="mt-4 border-l-2 border-warn/50 pl-3 text-xs leading-relaxed text-muted">
                        {guide.caveat}
                      </p>
                    ) : null}
                  </div>
                </details>
              ) : null}

              <p className="mt-4 text-sm">
                <Link
                  href="/panduan"
                  className="font-medium decoration-1 underline-offset-4 hover:underline"
                >
                  Panduan lengkap verifikasi ROM dan pemasangan
                </Link>
              </p>
            </section>

            <section aria-labelledby="rilis">
              <SectionTitle id="rilis" index="04">
                Rilis &amp; tautan
              </SectionTitle>

              <div className="mt-4 space-y-4">
                {project.releases.length === 0 ? (
                  <p className="text-sm text-muted">
                    Belum ada rilis yang dicatat.
                  </p>
                ) : null}

                {project.releases.map((item) => {
                  const hasPublicLink = item.links.some((link) => link.url);
                  return (
                    <article
                      key={`${item.version}-${item.releasedAt}`}
                      className="border border-line bg-paper p-4 sm:p-5"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-mono text-lg font-semibold">
                          {item.version}
                        </h3>
                        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                          {formatDate(item.releasedAt)}
                        </p>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <FormatBadge format={item.format} />
                        <span className="border border-line px-2 py-0.5 label-mono text-ink-soft">
                          {item.baseRomRegion}
                        </span>
                        <span className="border border-line px-2 py-0.5 label-mono text-ink-soft">
                          {formatBytes(item.filesizeBytes)}
                        </span>
                      </div>

                      {item.summary ? (
                        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                          {item.summary}
                        </p>
                      ) : null}

                      <ul className="mt-3 space-y-1.5">
                        {item.notes.map((note) => (
                          <li
                            key={note.slice(0, 40)}
                            className="grid grid-cols-[14px_1fr] gap-2 text-sm leading-relaxed text-muted"
                          >
                            <span aria-hidden className="pt-2 font-mono text-[9px] text-accent">
                              ●
                            </span>
                            <span className="min-w-0 break-words">{note}</span>
                          </li>
                        ))}
                      </ul>

                      {item.baseRomSha1 ? (
                        <div className="mt-4">
                          <HashCopy value={item.baseRomSha1} label="SHA-1 ROM dasar" />
                        </div>
                      ) : null}

                      <div className="mt-4 space-y-2">
                        {item.links.map((link) => (
                          <ReleaseLinkRow key={link.label} link={link} />
                        ))}
                      </div>

                      {!hasPublicLink ? (
                        <p className="mt-3 text-xs leading-relaxed text-muted">
                          Tautan publik belum tersedia. Halaman ini mencatat
                          versi, region, dan checksum lebih dulu supaya rilis
                          bisa diverifikasi saat tautannya dibuka.
                        </p>
                      ) : null}
                    </article>
                  );
                })}
              </div>
            </section>

            <section aria-labelledby="riwayat">
              <SectionTitle id="riwayat" index="05">
                Riwayat proyek
              </SectionTitle>

              {project.updates.length > 0 ? (
                <ol className="mt-5 space-y-6 border-l border-line pl-5">
                  {project.updates.map((update) => (
                    <li key={`${update.date}-${update.title}`} className="relative">
                      <span
                        aria-hidden
                        className="absolute -left-[25px] top-1.5 size-2 bg-accent"
                      />
                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                        {formatDate(update.date)}
                      </p>
                      <h3 className="mt-1 font-semibold tracking-tight">
                        {update.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted">
                        {update.body}
                      </p>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-4 text-sm text-muted">
                  Belum ada catatan perubahan untuk proyek ini.
                </p>
              )}
            </section>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <div className="border border-line bg-paper-deep/30 p-4">
              <p className="label-mono text-muted">Berkas terbaru</p>
              {release ? (
                <>
                  <p className="mt-2 font-mono text-xl font-semibold">
                    {release.version}
                  </p>
                  <dl className="mt-3 space-y-2 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-muted">Format</dt>
                      <dd className="font-mono text-xs">
                        {patchFormatLabels[release.format]}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-muted">Ukuran</dt>
                      <dd className="font-mono text-xs">
                        {formatBytes(release.filesizeBytes)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-muted">Region ROM</dt>
                      <dd className="font-mono text-xs">
                        {release.baseRomRegion}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-muted">Rilis</dt>
                      <dd className="font-mono text-xs">
                        {formatDate(release.releasedAt)}
                      </dd>
                    </div>
                  </dl>
                  <a
                    href="#rilis"
                    className="mt-4 flex h-10 items-center justify-center gap-2 bg-ink text-sm font-medium text-paper transition-colors hover:bg-ink-soft"
                  >
                    Lihat tautan unduh
                    <ArrowRight size={14} weight="bold" aria-hidden />
                  </a>
                </>
              ) : (
                <p className="mt-2 text-sm text-muted">
                  Belum ada berkas yang dirilis.
                </p>
              )}
            </div>

            <div className="border border-line p-4">
              <p className="label-mono text-muted">ROM dasar</p>
              {release?.baseRomSha1 ? (
                <>
                  <p className="mt-2 text-sm">
                    {release.baseRomRegion}
                    {platform ? ` · ${platform.name}` : ""}
                  </p>
                  <div className="mt-3">
                    <HashCopy value={release.baseRomSha1} />
                  </div>
                </>
              ) : (
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Checksum ROM dasar belum dicantumkan. Tanpa checksum, hasil
                  patch tidak bisa dipastikan.
                </p>
              )}
            </div>

            <div className="border border-line p-4">
              <p className="label-mono text-muted">Penerjemah</p>
              {team ? (
                <>
                  <Link
                    href={`/tim/${team.slug}`}
                    className="mt-2 inline-block font-semibold tracking-tight decoration-1 underline-offset-4 hover:underline"
                  >
                    {team.name}
                  </Link>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {team.description}
                  </p>
                </>
              ) : (
                <p className="mt-2 text-sm text-muted">
                  Tim belum tercatat di arsip.
                </p>
              )}
            </div>

            <div className="border border-line p-4">
              <p className="label-mono text-muted">Catatan arsip</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Terakhir diperbarui {formatDate(project.updatedAt)}.
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Sumber data: catatan rilis dan berkas proyek yang diserahkan
                pembuat patch.
              </p>
            </div>
          </aside>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-5 pb-8">
        <Link
          href="/patch"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted decoration-1 underline-offset-4 hover:text-ink hover:underline"
        >
          <ArrowLeft size={14} weight="bold" aria-hidden />
          Kembali ke katalog
        </Link>
      </div>
    </article>
  );
}
