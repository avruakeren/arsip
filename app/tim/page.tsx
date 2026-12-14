import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { PageHeader } from "@/components/page-header";
import { loadProjects, loadTeams } from "@/lib/data";
import { formatNumber } from "@/lib/format";

export const metadata: Metadata = {
  title: "Tim & penerjemah",
  description:
    "Daftar tim dan penerjemah yang proyeknya tercatat di Arsip Patch ID, beserta jumlah proyek dan tautan resmi mereka.",
  alternates: { canonical: "/tim" },
};

export const revalidate = 300;

export default async function TeamsPage() {
  const [projects, teams] = await Promise.all([
    loadProjects(),
    loadTeams(),
  ]);
  const rows = teams.map((team) => ({
    team,
    count: projects.filter((project) => project.teamSlug === team.slug).length,
  }));

  return (
    <>
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <PageHeader
          title="Tim & penerjemah"
          intro="Proyek terjemahan dikerjakan orang, bukan akun anonim. Halaman ini mencatat siapa di balik tiap proyek dan di mana karya mereka bisa diikuti."
          meta={
            <p className="caps text-muted">
              {String(rows.length).padStart(2, "0")} tim
            </p>
          }
        />
      </div>

      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <ul className="mt-2 border-t border-line">
          {rows.map(({ team, count }, index) => (
            <li key={team.slug}>
              <Link
                href={`/tim/${team.slug}`}
                className="group grid grid-cols-[44px_minmax(0,1fr)] items-start gap-4 border-b border-line py-5 transition-colors md:grid-cols-[64px_minmax(0,1fr)_120px_44px] md:items-center md:gap-6"
              >
                <span className="font-mono text-[11px] text-muted">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <div className="min-w-0">
                  <h2 className="text-lg font-semibold tracking-[-0.01em] transition-colors group-hover:text-accent">
                    {team.name}
                  </h2>
                  <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
                    {team.description}
                  </p>
                </div>

                <p className="col-start-2 font-mono text-[11px] uppercase tracking-[0.08em] text-muted md:col-start-auto md:text-right">
                  {formatNumber(count)} proyek
                </p>

                <span className="col-start-2 inline-flex items-center gap-1.5 text-sm font-semibold md:col-start-auto md:justify-end">
                  Buka
                  <ArrowRight
                    size={15}
                    weight="bold"
                    aria-hidden
                    className="transition-transform group-hover:translate-x-1"
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted">
          Belum ada formulir pendaftaran tim. Kalau proyekmu belum tercatat,
          lihat halaman{" "}
          <Link
            href="/kirim"
            className="font-medium text-ink transition-colors hover:text-accent"
          >
            kirim patch
          </Link>
          .
        </p>
      </div>
    </>
  );
}
