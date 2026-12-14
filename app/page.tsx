import Link from "next/link";
import { ArrowRight, MagnifyingGlass } from "@phosphor-icons/react/dist/ssr";
import { FeaturedPanel } from "@/components/featured-panel";
import { ProjectRow } from "@/components/project-row";
import { loadProjects, loadTeams } from "@/lib/data";
import { getPlatform, sortByUpdated } from "@/lib/catalog";
import { legalNote } from "@/lib/site";

const installSteps = [
  "Cadangkan ROM",
  "Cocokkan checksum",
  "Terapkan ke salinan",
  "Uji sebelum main",
];

export default async function HomePage() {
  const [projects, teams] = await Promise.all([
    loadProjects(),
    loadTeams(),
  ]);
  const ordered = sortByUpdated(projects);
  const featured = ordered.find((project) => project.featured) ?? ordered[0];
  const featuredPlatform = featured ? getPlatform(featured.platform) : undefined;
  const teamCounts = teams.map((team) => ({
    team,
    count: projects.filter((project) => project.teamSlug === team.slug).length,
  }));

  return (
    <>
      <section className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="pb-14 pt-14 sm:pt-20">
          <p className="flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
            <span aria-hidden className="size-1.5 rounded-full bg-accent" />
            Katalog komunitas · {projects.length} proyek
          </p>

          <h1 className="text-balance-tight mt-6 max-w-3xl text-[clamp(2.3rem,5.2vw,3.8rem)] font-semibold leading-[1.02] tracking-[-0.035em]">
            Berkasnya bisa hilang.
            <br />
            <span className="text-accent">Catatannya</span> tidak.
          </h1>

          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted">
            Katalog patch terjemahan Indonesia dari GBA sampai PC. Format,
            region ROM, dan SHA-1 tercatat supaya tiap rilis tetap bisa dicek
            walau tautan aslinya sudah mati.
          </p>

          <form
            action="/patch"
            role="search"
            className="mt-9 flex max-w-lg items-center gap-3 border-b border-line-2 pb-3 transition-colors focus-within:border-accent"
          >
            <label htmlFor="hero-search" className="sr-only">
              Cari game atau tim
            </label>
            <MagnifyingGlass
              size={18}
              weight="bold"
              aria-hidden
              className="shrink-0 text-muted"
            />
            <input
              id="hero-search"
              name="q"
              type="search"
              placeholder="Cari game, platform, atau tim"
              className="w-full bg-transparent text-[15px] outline-none placeholder:text-muted/80"
            />
            <button
              type="submit"
              className="shrink-0 text-sm font-medium text-accent transition-colors hover:text-ink"
            >
              Cari
            </button>
          </form>

          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px]">
            <Link
              href="/patch"
              className="font-medium text-accent transition-colors hover:text-ink"
            >
              Lihat semua patch
            </Link>
            <Link
              href="/panduan"
              className="text-muted transition-colors hover:text-ink"
            >
              Cara memasang
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        {featured ? (
          <FeaturedPanel
            project={featured}
            platform={featuredPlatform}
            className="enter"
          />
        ) : null}
      </div>

      <section className="mx-auto mt-16 max-w-[1200px] px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-xl font-semibold tracking-[-0.02em]">Katalog</h2>
          <Link
            href="/patch"
            className="inline-flex items-center gap-1.5 text-[13px] text-muted transition-colors hover:text-accent"
          >
            Semua patch
            <ArrowRight size={13} weight="bold" aria-hidden />
          </Link>
        </div>

        <div className="mt-6">
          <div className="hidden grid-cols-[68px_minmax(0,1fr)_130px_150px_104px_86px] gap-x-6 border-b border-line pb-2 lg:grid">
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
      </section>

      <section className="mx-auto mt-20 max-w-[1200px] px-4 sm:px-6">
        <div className="grid gap-10 border-t border-line pt-8 lg:grid-cols-[0.9fr_1.4fr] lg:gap-16">
          <div>
            <h2 className="text-xl font-semibold tracking-[-0.02em]">
              Sebelum menambal
            </h2>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">
              Empat langkah yang sama untuk IPS, BPS, xdelta, dan PPF.
            </p>
            <Link
              href="/panduan"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-colors hover:text-ink"
            >
              Panduan lengkap
              <ArrowRight size={14} weight="bold" aria-hidden />
            </Link>
          </div>

          <ol className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
            {installSteps.map((step, index) => (
              <li key={step} className="flex gap-3">
                <span className="mt-0.5 font-mono text-[10px] text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="text-sm leading-relaxed text-ink-2">
                  {step}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto mt-20 max-w-[1200px] px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-xl font-semibold tracking-[-0.02em]">Tim</h2>
          <Link
            href="/tim"
            className="text-[13px] text-muted transition-colors hover:text-accent"
          >
            Semua tim
          </Link>
        </div>

        <ul className="mt-4">
          {teamCounts.map(({ team, count }) => (
            <li key={team.slug}>
              <Link
                href={`/tim/${team.slug}`}
                className="group flex items-center justify-between gap-4 border-b border-line py-4 transition-colors"
              >
                <span className="text-[15px] font-medium tracking-[-0.01em] transition-colors group-hover:text-accent">
                  {team.name}
                </span>
                <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
                  {count} proyek
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto mt-20 max-w-[1200px] border-t border-line px-4 py-6 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl text-xs leading-relaxed text-muted">
            {legalNote}
          </p>
          <Link
            href="/tentang"
            className="shrink-0 text-xs font-medium text-muted transition-colors hover:text-accent"
          >
            Kebijakan arsip
          </Link>
        </div>
      </section>
    </>
  );
}
