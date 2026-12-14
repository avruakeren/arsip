import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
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
    <div className="mx-auto max-w-6xl px-5 py-12">
      <header className="max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Tim &amp; penerjemah
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Proyek terjemahan dikerjakan orang, bukan akun anonim. Halaman ini
          mencatat siapa di balik tiap proyek dan di mana karya mereka bisa
          diikuti.
        </p>
      </header>

      <ul className="mt-8 divide-y divide-line border-y border-line">
        {rows.map(({ team, count }) => (
          <li key={team.slug} className="py-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-2xl">
                <h2 className="text-lg font-semibold tracking-tight">
                  <Link
                    href={`/tim/${team.slug}`}
                    className="decoration-1 underline-offset-4 hover:underline"
                  >
                    {team.name}
                  </Link>
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  {team.description}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                  {formatNumber(count)} proyek
                </p>
                <Link
                  href={`/tim/${team.slug}`}
                  aria-label={`Buka profil ${team.name}`}
                  className="inline-flex size-8 items-center justify-center border border-line text-muted hover:border-ink/40 hover:text-ink"
                >
                  <ArrowRight size={14} weight="bold" aria-hidden />
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted">
        Belum ada formulir pendaftaran tim. Kalau proyekmu belum tercatat,
        lihat halaman{" "}
        <Link
          href="/kirim"
          className="font-medium text-ink decoration-1 underline-offset-4 hover:underline"
        >
          kirim patch
        </Link>
        .
      </p>
    </div>
  );
}
