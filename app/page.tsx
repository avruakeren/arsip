import Link from "next/link";
import { ArrowRight, MagnifyingGlass } from "@phosphor-icons/react/dist/ssr";
import { FeaturedPanel } from "@/components/featured-panel";
import { ProjectRow } from "@/components/project-row";
import { teams } from "@/content/teams";
import { loadProjects } from "@/lib/data";
import {
  catalogStats,
  countByPlatform,
  getPlatform,
  sortByUpdated,
} from "@/lib/catalog";
import { formatNumber } from "@/lib/format";
import { legalNote } from "@/lib/site";

const installSteps = [
  {
    title: "Cadangkan ROM",
    body: "Simpan dump asli di folder terpisah. Jangan pernah menimpa berkas itu dengan hasil patch.",
  },
  {
    title: "Cocokkan checksum",
    body: "Hitung SHA-1 berkas sumber dan bandingkan dengan yang tercantum di halaman rilis.",
  },
  {
    title: "Terapkan ke salinan",
    body: "Pakai Flips, UniPatcher, atau tool yang sesuai format. Simpan hasilnya sebagai berkas baru.",
  },
  {
    title: "Uji sebelum main",
    body: "Kalau layar putih atau teks kacau, ulangi dari cadangan. Jangan menambal hasil yang sudah rusak.",
  },
];

export default async function HomePage() {
  const projects = await loadProjects();
  const ordered = sortByUpdated(projects);
  const featured = ordered.find((project) => project.featured) ?? ordered[0];
  const stats = catalogStats(projects);
  const platformCounts = countByPlatform(projects).filter(
    (platform) => platform.count > 0,
  );
  const featuredPlatform = featured ? getPlatform(featured.platform) : undefined;
  const teamCounts = teams.map((team) => ({
    team,
    count: projects.filter((project) => project.teamSlug === team.slug).length,
  }));

  return (
    <>
      <section className="border-b-2 border-ink">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
          <div className="grid gap-10 py-10 sm:py-14 lg:grid-cols-[minmax(0,1.65fr)_minmax(300px,0.75fr)] lg:gap-14 lg:py-16">
            <div className="enter">
              <div className="flex items-center gap-3">
                <span aria-hidden className="size-2.5 bg-accent" />
                <p className="caps text-muted">
                  Katalog komunitas · {stats.projects} proyek
                </p>
              </div>

              <h1 className="mt-5 font-display text-[clamp(2rem,5.6vw,4.15rem)] leading-[0.88] tracking-[-0.045em] text-balance-tight">
                Patch Indonesia,
                <br />
                <span className="text-accent">biar tidak hilang.</span>
              </h1>

              <p className="mt-5 max-w-lg text-base leading-relaxed text-muted">
                Katalog lintas platform untuk terjemahan buatan komunitas.
                Format patch, region ROM, dan SHA-1 dicatat; ROM-nya tidak.
              </p>

              <form
                action="/patch"
                role="search"
                className="mt-8 flex max-w-xl border-2 border-ink bg-paper transition-colors focus-within:border-accent"
              >
                <label htmlFor="hero-search" className="sr-only">
                  Cari game atau tim
                </label>
                <MagnifyingGlass
                  size={18}
                  weight="bold"
                  aria-hidden
                  className="ml-4 shrink-0 self-center text-muted"
                />
                <input
                  id="hero-search"
                  name="q"
                  type="search"
                  placeholder="Cari game, platform, atau tim"
                  className="h-12 w-full bg-transparent px-3 text-[15px] outline-none placeholder:text-muted/80"
                />
                <button
                  type="submit"
                  className="h-12 shrink-0 bg-ink px-5 text-sm font-semibold text-paper transition-colors hover:bg-accent hover:text-accent-ink active:translate-y-px"
                >
                  Cari
                </button>
              </form>

              <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                <Link
                  href="/patch"
                  className="font-semibold decoration-1 underline-offset-4 hover:text-accent-deep hover:underline"
                >
                  Lihat semua patch
                </Link>
                <Link
                  href="/panduan"
                  className="text-muted decoration-1 underline-offset-4 hover:text-ink hover:underline"
                >
                  Cara memasang
                </Link>
              </div>
            </div>

            {featured ? (
              <FeaturedPanel
                project={featured}
                platform={featuredPlatform}
                className="enter enter-late"
              />
            ) : null}
          </div>
        </div>
      </section>

      <section className="border-b-2 border-ink">
        <div className="mx-auto grid max-w-[1240px] grid-cols-2 px-4 sm:px-6 lg:grid-cols-4">
          {[
            { value: formatNumber(stats.projects), label: "Proyek tercatat" },
            { value: formatNumber(stats.platforms), label: "Platform" },
            { value: formatNumber(stats.releases), label: "Rilis" },
            {
              value: stats.lines ? formatNumber(stats.lines) : "—",
              label: "Baris dialog",
            },
          ].map((stat, index) => (
            <div
              key={stat.label}
              className={`border-line py-6 md:border-l md:px-6 ${
                index % 2 === 1 ? "border-l pl-4 md:pl-6" : ""
              } ${index < 2 ? "border-b md:border-b-0" : ""} ${
                index === 0 ? "md:border-l-0 md:pl-0" : ""
              }`}
            >
              <p className="font-display text-[2rem] leading-none tracking-[-0.02em] sm:text-[2.5rem]">
                {stat.value}
              </p>
              <p className="mt-2 text-xs text-muted">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-3xl leading-none tracking-[-0.02em] sm:text-4xl">
            Katalog
          </h2>
          <p className="caps text-muted">
            {formatNumber(projects.length)} entri · {platformCounts.length}{" "}
            platform
          </p>
        </div>

        <div className="mt-7 border-t-2 border-ink">
          <div className="hidden grid-cols-[76px_minmax(0,1fr)_150px_150px_96px_92px] gap-x-5 border-b border-line px-2 pb-2 lg:grid">
            <span className="caps text-muted">No.</span>
            <span className="caps text-muted">Judul</span>
            <span className="caps text-muted">Platform</span>
            <span className="caps text-muted">Progres</span>
            <span className="caps text-muted">Status</span>
            <span className="caps text-right text-muted">Diperbarui</span>
          </div>

          {ordered.map((project) => (
            <ProjectRow key={project.slug} project={project} />
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            {platformCounts.map((platform) => (
              <Link
                key={platform.slug}
                href={`/patch?platform=${platform.slug}`}
                className="font-mono text-[11px] uppercase tracking-[0.06em] text-muted underline-offset-4 hover:text-accent-deep hover:underline"
              >
                {platform.short} {platform.count}
              </Link>
            ))}
          </div>
          <Link
            href="/patch"
            className="inline-flex items-center gap-1.5 text-sm font-semibold decoration-1 underline-offset-4 hover:text-accent-deep hover:underline"
          >
            Buka katalog lengkap
            <ArrowRight size={14} weight="bold" aria-hidden />
          </Link>
        </div>
      </section>

      <section className="border-y-2 border-ink bg-paper-2">
        <div className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.5fr] lg:gap-16">
            <div>
              <h2 className="font-display text-3xl leading-[0.9] tracking-[-0.03em] sm:text-4xl">
                Pasang tanpa
                <br />
                merusak ROM.
              </h2>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
                Empat langkah yang sama untuk IPS, BPS, xdelta, dan PPF. Sisanya
                urusan tool.
              </p>
              <Link
                href="/panduan"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold decoration-1 underline-offset-4 hover:text-accent-deep hover:underline"
              >
                Panduan lengkap
                <ArrowRight size={14} weight="bold" aria-hidden />
              </Link>
            </div>

            <ol className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
              {installSteps.map((step, index) => (
                <li key={step.title} className="border-t-2 border-ink pt-3">
                  <div className="flex items-baseline gap-3">
                    <span
                      aria-hidden
                      className="font-display text-2xl leading-none text-accent"
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3 className="text-[15px] font-semibold tracking-[-0.01em]">
                      {step.title}
                    </h3>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {step.body}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-3xl leading-none tracking-[-0.02em] sm:text-4xl">
            Tim
          </h2>
          <Link
            href="/tim"
            className="caps text-muted underline-offset-4 hover:text-accent-deep hover:underline"
          >
            Semua tim
          </Link>
        </div>

        <ul className="mt-6 border-t-2 border-ink">
          {teamCounts.map(({ team, count }) => (
            <li key={team.slug}>
              <Link
                href={`/tim/${team.slug}`}
                className="group flex items-center justify-between gap-4 border-b border-line px-2 py-4 transition-colors hover:bg-ink hover:text-paper"
              >
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold tracking-[-0.01em]">
                    {team.name}
                  </p>
                  <p className="mt-1 line-clamp-1 text-xs text-muted group-hover:text-paper/55">
                    {team.description}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.06em] text-muted group-hover:text-paper/55">
                  {count} proyek
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t-2 border-ink">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="max-w-3xl text-sm leading-relaxed text-muted">
            {legalNote}
          </p>
          <Link
            href="/tentang"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold decoration-1 underline-offset-4 hover:text-accent-deep hover:underline"
          >
            Kebijakan arsip
            <ArrowRight size={14} weight="bold" aria-hidden />
          </Link>
        </div>
      </section>
    </>
  );
}
