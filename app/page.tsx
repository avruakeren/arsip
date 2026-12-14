import Link from "next/link";
import {
  ArrowRight,
  MagnifyingGlass,
} from "@phosphor-icons/react/dist/ssr";
import { CoverPlate } from "@/components/cover-plate";
import { ProjectCard } from "@/components/project-card";
import { ProgressBar } from "@/components/progress-bar";
import { StatusBadge } from "@/components/badges";
import { loadProjects } from "@/lib/data";
import {
  catalogStats,
  countByPlatform,
  getPlatform,
  latestRelease,
  sortByUpdated,
} from "@/lib/catalog";
import { formatDate, formatNumber, formatPercent } from "@/lib/format";
import { patchFormatLabels, statusLabels } from "@/lib/types";
import { legalNote } from "@/lib/site";

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="font-mono text-2xl font-medium tracking-tight sm:text-[1.7rem]">
        {value}
      </p>
      <p className="mt-1 text-xs leading-relaxed text-muted">{label}</p>
    </div>
  );
}

export default async function HomePage() {
  const projects = await loadProjects();
  const ordered = sortByUpdated(projects);
  const featured = ordered.find((project) => project.featured) ?? ordered[0];
  const recent = ordered.slice(0, 3);
  const active = ordered.filter((project) => project.status !== "released");
  const stats = catalogStats(projects);
  const platformCounts = countByPlatform(projects).filter(
    (platform) => platform.count > 0,
  );
  const featuredPlatform = featured ? getPlatform(featured.platform) : undefined;
  const featuredRelease = featured ? latestRelease(featured) : undefined;

  return (
    <>
      <section className="border-b border-line">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 md:py-20 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16">
          <div className="rise">
            <p className="label-mono text-muted">
              Arsip komunitas · {stats.projects} proyek tercatat
            </p>
            <h1 className="mt-4 max-w-xl text-4xl font-semibold leading-[1.04] tracking-tight text-balance-tight sm:text-5xl lg:text-[3.4rem]">
              Patch Indonesia, diarsipkan rapi.
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-muted">
              Format patch, region ROM, dan hash sumber tercatat. Hanya tautan,
              tanpa menyimpan ROM.
            </p>

            <form
              action="/patch"
              role="search"
              className="mt-8 flex max-w-md border border-line bg-paper focus-within:border-ink/50"
            >
              <label htmlFor="hero-search" className="sr-only">
                Cari game atau tim
              </label>
              <MagnifyingGlass
                size={17}
                weight="bold"
                aria-hidden
                className="ml-3 shrink-0 self-center text-muted"
              />
              <input
                id="hero-search"
                name="q"
                type="search"
                placeholder="Cari game, platform, atau tim"
                className="h-11 w-full bg-transparent px-3 text-sm outline-none placeholder:text-muted/80"
              />
              <button
                type="submit"
                className="h-11 shrink-0 bg-ink px-4 text-sm font-medium text-paper transition-colors hover:bg-ink-soft"
              >
                Cari
              </button>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              <Link
                href="/patch"
                className="font-medium decoration-1 underline-offset-4 hover:underline"
              >
                Lihat semua patch
              </Link>
              <Link
                href="/panduan"
                className="text-muted decoration-1 underline-offset-4 hover:text-ink hover:underline"
              >
                Cara memasang patch
              </Link>
            </div>
          </div>

          {featured ? (
            <aside className="border border-line bg-paper-deep/30 p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
              <p className="label-mono text-muted">Kartu katalog terbaru</p>
            </div>

              <CoverPlate project={featured} className="mt-4" link={false} />

              <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-4 text-sm">
                <div>
                  <dt className="label-mono text-muted">Platform</dt>
                  <dd className="mt-1 font-medium">
                    {featuredPlatform?.short ?? featured.platform}
                  </dd>
                </div>
                <div>
                  <dt className="label-mono text-muted">Format</dt>
                  <dd className="mt-1 font-mono text-xs leading-5">
                    {featuredRelease
                      ? patchFormatLabels[featuredRelease.format]
                      : "—"}
                  </dd>
                </div>
                <div>
                  <dt className="label-mono text-muted">Region ROM</dt>
                  <dd className="mt-1 font-mono text-xs leading-5">
                    {featuredRelease?.baseRomRegion ?? "—"}
                  </dd>
                </div>
                <div>
                  <dt className="label-mono text-muted">Status</dt>
                  <dd className="mt-1">
                    <StatusBadge status={featured.status} />
                  </dd>
                </div>
              </dl>

              <div className="mt-4">
                <ProgressBar value={featured.progressPct} />
                <div className="mt-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  <span>{formatPercent(featured.progressPct)}</span>
                  <span>Diperbarui {formatDate(featured.updatedAt)}</span>
                </div>
              </div>

              <Link
                href={`/patch/${featured.slug}`}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium decoration-1 underline-offset-4 hover:underline"
              >
                Buka halaman proyek
                <ArrowRight size={14} weight="bold" aria-hidden />
              </Link>
            </aside>
          ) : null}
        </div>
      </section>

      <section className="border-b border-line">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-5 py-6 sm:grid-cols-4">
          <Stat value={String(stats.projects)} label="Proyek di katalog" />
          <Stat value={String(stats.platforms)} label="Platform tercatat" />
          <Stat value={String(stats.releases)} label="Rilis terarsip" />
          <Stat
            value={stats.lines ? formatNumber(stats.lines) : "—"}
            label="Baris dialog terpetakan"
          />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-2xl font-semibold tracking-tight">
            Baru diperbarui
          </h2>
          <Link
            href="/patch"
            className="inline-flex items-center gap-1.5 text-sm text-muted decoration-1 underline-offset-4 hover:text-ink hover:underline"
          >
            Semua patch
            <ArrowRight size={14} weight="bold" aria-hidden />
          </Link>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {recent.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      </section>

      {active.length > 0 ? (
        <section className="border-y border-line bg-paper-deep/30">
          <div className="mx-auto max-w-6xl px-5 py-12">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="text-2xl font-semibold tracking-tight">
                Sedang dikerjakan
              </h2>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                {active.length} proyek berjalan
              </p>
            </div>

            <ul className="mt-6 divide-y divide-line border-y border-line">
              {active.map((project) => {
                const platform = getPlatform(project.platform);
                return (
                  <li
                    key={project.slug}
                    className="grid gap-3 py-4 sm:grid-cols-[1fr_170px_150px] sm:items-center"
                  >
                    <div>
                      <Link
                        href={`/patch/${project.slug}`}
                        className="font-semibold tracking-tight decoration-1 underline-offset-4 hover:underline"
                      >
                        {project.titleEn}
                      </Link>
                      <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                        {platform?.short ?? project.platform} ·{" "}
                        {statusLabels[project.status]}
                      </p>
                    </div>
                    <ProgressBar value={project.progressPct} />
                    <p className="font-mono text-[11px] text-muted sm:text-right">
                      {formatPercent(project.progressPct)} ·{" "}
                      {formatDate(project.updatedAt)}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      ) : null}

      <section className="mx-auto max-w-6xl px-5 py-14">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <h2 className="max-w-sm text-2xl font-semibold leading-tight tracking-tight text-balance-tight">
              Arsip yang bisa diperiksa, bukan sekadar kumpulan tautan.
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              Tiap halaman proyek mencatat hal yang biasanya hilang di unggahan
              forum: region ROM, hash, format patch, dan catatan tiap rilis.
            </p>
            <Link
              href="/tentang"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium decoration-1 underline-offset-4 hover:underline"
            >
              Kebijakan arsip
              <ArrowRight size={14} weight="bold" aria-hidden />
            </Link>
          </div>

          <ol className="divide-y divide-line border-y border-line">
            {[
              {
                title: "Sumber diverifikasi",
                body: "SHA-1 ROM dasar dicantumkan supaya kamu tahu patch dibuat dari dump yang mana.",
              },
              {
                title: "Patch, bukan ROM",
                body: "Berkas game tidak pernah di-host di sini. Semua unduhan mengarah ke penyimpanan pembuat patch.",
              },
              {
                title: "Progres apa adanya",
                body: "Persentase dihitung dari baris atau bab yang benar-benar selesai, bukan perkiraan.",
              },
            ].map((item, index) => (
              <li key={item.title} className="grid gap-2 py-5 sm:grid-cols-[48px_1fr]">
                <span className="label-mono text-muted">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="font-semibold tracking-tight">{item.title}</h3>
                  <p className="mt-1 max-w-md text-sm leading-relaxed text-muted">
                    {item.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-10">
          <h2 className="text-sm font-semibold tracking-tight">
            Platform yang tercatat
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-3 lg:grid-flow-col lg:auto-cols-fr">
            {platformCounts.map((platform) => (
              <Link
                key={platform.slug}
                href={`/patch?platform=${platform.slug}`}
                className="group flex items-baseline justify-between gap-2 bg-paper px-3 py-3 transition-colors hover:bg-paper-deep/60"
              >
                <span className="text-sm font-medium">{platform.short}</span>
                <span className="font-mono text-[10px] text-muted group-hover:text-ink">
                  {platform.count}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-accent-soft">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl text-sm leading-relaxed text-accent">
            {legalNote}
          </p>
          <Link
            href="/tentang"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-accent decoration-1 underline-offset-4 hover:underline"
          >
            Selengkapnya
            <ArrowRight size={14} weight="bold" aria-hidden />
          </Link>
        </div>
      </section>
    </>
  );
}
