import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { PageHeader } from "@/components/page-header";
import { teams } from "@/content/teams";
import { loadProjects } from "@/lib/data";
import { formatNumber } from "@/lib/format";

export const metadata: Metadata = {
  title: "Tim & penerjemah",
  description:
    "Daftar tim dan penerjemah yang proyeknya tercatat di Arsip Patch ID, beserta jumlah proyek dan tautan resmi mereka.",
  alternates: { canonical: "/tim" },
};

export const revalidate = 300;

export default async function TeamsPage() {
  const projects = await loadProjects();
  const rows = teams.map((team) => ({
    team,
    count: projects.filter((project) => project.teamSlug === team.slug).length,
  }));

  return (
    <>
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <PageHeader
          title="Tim & penerjemah"
          intro="Proyek terjemahan dikerjakan orang, bukan akun anonim. Halaman ini mencatat siapa di balik tiap proyek dan di mana karya mereka bisa diikuti."
          meta={
            <div className="text-right">
              <p className="font-display text-[3.5rem] leading-none tracking-[-0.03em]">
                {String(rows.length).padStart(2, "0")}
              </p>
              <p className="caps mt-2 text-muted">Tim</p>
            </div>
          }
        />
      </div>

      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <ul className="mt-2 border-t-2 border-ink">
          {rows.map(({ team, count }, index) => (
            <li key={team.slug}>
              <Link
                href={`/tim/${team.slug}`}
                className="group grid grid-cols-[44px_minmax(0,1fr)] items-start gap-4 border-b border-line py-5 transition-colors hover:bg-ink hover:text-paper md:grid-cols-[64px_minmax(0,1fr)_120px_44px] md:items-center md:gap-6"
              >
                <span className="font-mono text-[11px] text-muted group-hover:text-paper/50">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <div className="min-w-0">
                  <h2 className="text-lg font-semibold tracking-[-0.01em] decoration-1 underline-offset-4 group-hover:underline">
                    {team.name}
                  </h2>
                  <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted group-hover:text-paper/55">
                    {team.description}
                  </p>
                </div>

                <p className="col-start-2 font-mono text-[11px] uppercase tracking-[0.08em] text-muted group-hover:text-paper/55 md:col-start-auto md:text-right">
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
            className="font-semibold text-ink decoration-1 underline-offset-4 hover:text-accent-deep hover:underline"
          >
            kirim patch
          </Link>
          .
        </p>
      </div>
    </>
  );
}
