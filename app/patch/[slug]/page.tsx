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

const toc = [
  { href: "#ringkasan", label: "Ringkasan" },
  { href: "#peta", label: "Peta patch" },
  { href: "#status", label: "Status" },
  { href: "#pasang", label: "Cara memasang" },
  { href: "#rilis", label: "Rilis & tautan" },
  { href: "#riwayat", label: "Riwayat" },
];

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

  const sections = toc.filter(
    (item) => item.href !== "#peta" || Boolean(map),
  );

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="bg-ink text-paper">
        <div className="mx-auto max-w-[1240px] px-4 pb-10 pt-5 sm:px-6 sm:pb-12">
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

          <div className="mt-7 grid gap-10 lg:grid-cols-[minmax(0,1fr)_290px] lg:gap-16">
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

              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-paper/70">
                {project.summary}
              </p>

              <div className="mt-7 flex flex-wrap gap-2.5">
                <a
                  href="#rilis"
                  className="inline-flex h-11 items-center gap-2 bg-accent px-5 text-sm font-bold text-accent-ink transition-colors hover:bg-paper hover:text-ink active:translate-y-px"
                >
                  Lihat rilis &amp; tautan
                  <ArrowRight size={15} weight="bold" aria-hidden />
                </a>
                <a
                  href="#pasang"
                  className="inline-flex h-11 items-center border-2 border-paper/35 px-5 text-sm font-semibold text-paper transition-colors hover:border-paper hover:bg-paper hover:text-ink active:translate-y-px"
                >
                  Cara memasang
                </a>
              </div>

              {project.isSample ? (
                <div className="mt-6 flex max-w-xl gap-3 border-l-2 border-accent px-4 py-1 text-xs leading-relaxed text-paper/60">
                  <Info
                    size={15}
                    weight="bold"
                    aria-hidden
                    className="mt-0.5 shrink-0 text-accent"
                  />
                  <p>
                    Entri contoh untuk memperlihatkan tata letak. Tidak ada
                    rilis nyata dan tidak ada tautan unduh di halaman ini.
                  </p>
                </div>
              ) : null}
            </div>

            <dl className="grid grid-cols-2 gap-x-6 self-start border-t-2 border-paper/25 pt-4 text-sm lg:grid-cols-1">
              {[
                ["Platform", platform?.name ?? project.platform],
                ["Pengembang", project.developer],
                ["Tahun", String(project.year)],
                ["Genre", project.genres.join(", ")],
              ].map(([term, value]) => (
                <div
                  key={term}
                  className="flex items-baseline justify-between gap-4 border-b border-paper/15 py-2.5 lg:py-3"
                >
                  <dt className="font-mono text-[10px] uppercase tracking-[0.06em] text-paper/45">
                    {term}
                  </dt>
                  <dd className="text-right text-paper/90">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="grid gap-14 py-14 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-16">
          <div className="min-w-0 space-y-14">
            <section aria-labelledby="ringkasan">
              <SectionTitle id="ringkasan" meta="Deskripsi">
                Ringkasan
              </SectionTitle>
              <div className="mt-5 max-w-[68ch] space-y-4 text-[15px] leading-relaxed text-ink-2">
                {project.description.map((paragraph) => (
                  <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                ))}
              </div>
            </section>

            {map ? (
              <section aria-labelledby="peta">
                <SectionTitle id="peta" meta="Dari berkas IPS">
                  Peta patch
                </SectionTitle>
                <div className="mt-5 grid gap-7 sm:grid-cols-[170px_minmax(0,1fr)] sm:gap-8">
                  <dl className="flex flex-wrap gap-x-8 gap-y-4 sm:block sm:space-y-4">
                    <div>
                      <dt className="caps text-muted">Rentang byte</dt>
                      <dd className="mt-1 font-display text-2xl leading-none">
                        {formatNumber(map.blocks.length)}
                      </dd>
                    </div>
                    <div>
                      <dt className="caps text-muted">Ditulis ulang</dt>
                      <dd className="mt-1 font-display text-2xl leading-none">
                        {formatBytes(map.patchedBytes)}
                      </dd>
                    </div>
                    <div>
                      <dt className="caps text-muted">Cakupan ROM</dt>
                      <dd className="mt-1 font-display text-2xl leading-none text-accent">
                        {formatPercent(map.coveragePct)}
                      </dd>
                    </div>
                  </dl>
                  <PatchMapFigure map={map} className="text-ink" />
                </div>
              </section>
            ) : null}

            <section aria-labelledby="status">
              <SectionTitle id="status" meta="Progres">
                Status terjemahan
              </SectionTitle>
              <div className="mt-5 grid gap-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
                <div>
                  <p className="font-display text-[3.25rem] leading-none tracking-[-0.03em]">
                    {formatPercent(project.progressPct)}
                  </p>
                  <ProgressBar
                    value={project.progressPct}
                    className="mt-4 max-w-md"
                  />
                  {project.progressNote ? (
                    <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
                      {project.progressNote}
                    </p>
                  ) : null}
                </div>
                {project.dialogue ? (
                  <dl className="flex gap-8">
                    <div>
                      <dt className="caps text-muted">Selesai</dt>
                      <dd className="mt-1 font-mono text-sm">
                        {formatNumber(project.dialogue.done)}
                      </dd>
                    </div>
                    <div>
                      <dt className="caps text-muted">Total</dt>
                      <dd className="mt-1 font-mono text-sm">
                        {formatNumber(project.dialogue.total)}
                      </dd>
                    </div>
                    <div>
                      <dt className="caps text-muted">Unit</dt>
                      <dd className="mt-1 font-mono text-sm">
                        {project.dialogue.unit}
                      </dd>
                    </div>
                  </dl>
                ) : null}
              </div>
            </section>

            <section aria-labelledby="pasang">
              <SectionTitle id="pasang" meta="Langkah">
                Cara memasang
              </SectionTitle>

              {release ? (
                <>
                  <p className="mt-5 max-w-[62ch] text-sm leading-relaxed text-muted">
                    Sebelum menerapkan patch, pastikan berkas sumber cocok.
                    Region atau revisi yang salah tetap bisa menghasilkan ROM
                    rusak, terutama pada patch IPS.
                  </p>
                  <ul className="mt-4 max-w-[62ch] space-y-2">
                    {release.requirements.map((item) => (
                      <li
                        key={item}
                        className="grid grid-cols-[16px_1fr] gap-2.5 text-sm leading-relaxed text-ink-2"
                      >
                        <span aria-hidden className="text-accent">
                          +
                        </span>
                        <span className="min-w-0 break-words">{item}</span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="mt-5 text-sm text-muted">
                  Belum ada rilis, jadi belum ada instruksi pemasangan khusus.
                </p>
              )}

              {guide ? (
                <details className="group mt-6 border-2 border-ink" open>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-3 text-sm font-semibold marker:content-none">
                    <span>
                      Panduan {guide.title}
                      {platform ? ` · ${platform.name}` : ""}
                    </span>
                    <span
                      aria-hidden
                      className="font-mono text-lg leading-none transition-transform group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <div className="border-t-2 border-ink px-4 py-4">
                    <ol className="space-y-2.5">
                      {guide.steps.map((step, index) => (
                        <li
                          key={step.slice(0, 40)}
                          className="grid grid-cols-[24px_1fr] gap-2.5 text-sm leading-relaxed text-ink-2"
                        >
                          <span
                            aria-hidden
                            className="pt-0.5 font-mono text-[10px] text-accent-deep"
                          >
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>

                    <p className="caps mt-6 text-muted">Alat</p>
                    <p className="mt-1.5 text-sm text-ink-2">
                      {guide.tools
                        .map((tool) => `${tool.name} (${tool.platform})`)
                        .join(" · ")}
                    </p>

                    {guide.caveat ? (
                      <p className="mt-4 border-l-2 border-accent pl-3 text-xs leading-relaxed text-muted">
                        {guide.caveat}
                      </p>
                    ) : null}
                  </div>
                </details>
              ) : null}

              <p className="mt-5 text-sm">
                <Link
                  href="/panduan"
                  className="font-semibold decoration-1 underline-offset-4 hover:text-accent-deep hover:underline"
                >
                  Panduan lengkap verifikasi ROM dan pemasangan
                </Link>
              </p>
            </section>

            <section aria-labelledby="rilis">
              <SectionTitle
                id="rilis"
                meta={`${project.releases.length} versi`}
              >
                Rilis &amp; tautan
              </SectionTitle>

              <div className="mt-6 space-y-10">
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
                      className="border-t-2 border-ink pt-5"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-3">
                        <h3 className="font-display text-[2rem] leading-none tracking-[-0.03em]">
                          {item.version}
                        </h3>
                        <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-muted">
                          {formatDate(item.releasedAt)}
                        </p>
                      </div>

                      <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-2">
                        <span>{patchFormatLabels[item.format]}</span>
                        <span>{item.baseRomRegion}</span>
                        <span>{formatBytes(item.filesizeBytes)}</span>
                        <span>
                          {item.links.length} tautan
                        </span>
                      </p>

                      {item.summary ? (
                        <p className="mt-4 max-w-[62ch] text-sm leading-relaxed text-ink-2">
                          {item.summary}
                        </p>
                      ) : null}

                      <ul className="mt-4 max-w-[62ch] space-y-1.5">
                        {item.notes.map((note) => (
                          <li
                            key={note.slice(0, 40)}
                            className="grid grid-cols-[14px_1fr] gap-2 text-sm leading-relaxed text-muted"
                          >
                            <span aria-hidden className="text-accent">
                              +
                            </span>
                            <span className="min-w-0 break-words">{note}</span>
                          </li>
                        ))}
                      </ul>

                      {item.baseRomSha1 ? (
                        <HashCopy
                          value={item.baseRomSha1}
                          label="SHA-1 ROM dasar"
                          className="mt-5 max-w-md border-t border-line pt-4"
                        />
                      ) : null}

                      <div className="mt-5 max-w-md space-y-2">
                        {item.links.map((link) => (
                          <ReleaseLinkRow key={link.label} link={link} />
                        ))}
                      </div>

                      {!hasPublicLink ? (
                        <p className="mt-3 max-w-md text-xs leading-relaxed text-muted">
                          Tautan publik belum tersedia. Versi, region, dan
                          checksum dicatat lebih dulu supaya rilis bisa
                          diverifikasi saat tautannya dibuka.
                        </p>
                      ) : null}
                    </article>
                  );
                })}
              </div>
            </section>

            <section aria-labelledby="riwayat">
              <SectionTitle id="riwayat" meta="Catatan">
                Riwayat
              </SectionTitle>

              {project.updates.length > 0 ? (
                <ol className="mt-2">
                  {project.updates.map((update) => (
                    <li
                      key={`${update.date}-${update.title}`}
                      className="grid gap-1 border-t border-line py-4 sm:grid-cols-[130px_minmax(0,1fr)] sm:gap-6"
                    >
                      <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-muted">
                        {formatDate(update.date)}
                      </p>
                      <div>
                        <h3 className="text-[15px] font-semibold tracking-[-0.01em]">
                          {update.title}
                        </h3>
                        <p className="mt-1 max-w-[62ch] text-sm leading-relaxed text-muted">
                          {update.body}
                        </p>
                      </div>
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

          <aside className="space-y-8 lg:sticky lg:top-24 lg:self-start">
            <div className="border-t-2 border-ink pt-3">
              <p className="caps text-muted">Di halaman ini</p>
              <nav aria-label="Daftar isi proyek" className="mt-3">
                <ul className="space-y-2 text-sm">
                  {sections.map((item, index) => (
                    <li key={item.href}>
                      <a
                        href={item.href}
                        className="group flex items-baseline gap-2.5 text-ink-2 decoration-1 underline-offset-4 hover:text-accent-deep hover:underline"
                      >
                        <span
                          aria-hidden
                          className="font-mono text-[10px] text-muted group-hover:text-accent-deep"
                        >
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>

            <div className="border-t border-line pt-4">
              <p className="caps text-muted">Penerjemah</p>
              {team ? (
                <>
                  <Link
                    href={`/tim/${team.slug}`}
                    className="mt-2 inline-block text-[15px] font-semibold decoration-1 underline-offset-4 hover:text-accent-deep hover:underline"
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

            <div className="border-t border-line pt-4">
              <p className="caps text-muted">Catatan arsip</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Terakhir diperbarui {formatDate(project.updatedAt)}.
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Sumber data: catatan rilis dan berkas proyek dari pembuat patch.
              </p>
            </div>
          </aside>
        </div>
      </div>

      <div className="mx-auto max-w-[1240px] border-t border-line px-4 py-8 sm:px-6">
        <Link
          href="/patch"
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted decoration-1 underline-offset-4 hover:text-ink hover:underline"
        >
          <ArrowLeft size={14} weight="bold" aria-hidden />
          Kembali ke katalog
        </Link>
      </div>
    </article>
  );
}
