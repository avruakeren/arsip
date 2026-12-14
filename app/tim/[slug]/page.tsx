import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowSquareOut } from "@phosphor-icons/react/dist/ssr";
import { PageHeader } from "@/components/page-header";
import { ProjectRow } from "@/components/project-row";
import { teams as seedTeams } from "@/content/teams";
import { loadProjects, loadTeams } from "@/lib/data";
import { projectsForTeam } from "@/lib/catalog";

export const revalidate = 300;

export function generateStaticParams() {
  return seedTeams.map((team) => ({ slug: team.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const teams = await loadTeams();
  const team = teams.find((item) => item.slug === slug);
  if (!team) return { title: "Tim tidak ditemukan" };

  return {
    title: team.name,
    description: team.description,
    alternates: { canonical: `/tim/${team.slug}` },
  };
}

export default async function TeamPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [teams, projects] = await Promise.all([
    loadTeams(),
    loadProjects(),
  ]);
  const team = teams.find((item) => item.slug === slug);
  if (!team) notFound();

  const list = projectsForTeam(projects, team.slug);

  return (
    <>
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <Link
          href="/tim"
          className="mt-6 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft size={14} weight="bold" aria-hidden />
          Semua tim
        </Link>

        <PageHeader
          className="pt-6"
          title={team.name}
          intro={team.description}
          meta={<p className="caps text-muted">{String(list.length).padStart(2, "0")} proyek</p>}
        />

        {team.members?.length ? (
          <p className="mt-5 text-sm text-ink-2">
            <span className="caps text-muted">Anggota</span>{" "}
            {team.members.join(", ")}
          </p>
        ) : null}

        {team.links.length > 0 ? (
          <ul className="mt-4 flex flex-wrap gap-2">
            {team.links.map((link) => (
              <li key={link.url}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="inline-flex items-center gap-1.5 rounded-md border border-line px-3 py-1.5 text-xs font-medium text-ink-2 transition-colors hover:border-accent hover:text-accent"
                >
                  {link.label}
                  <ArrowSquareOut size={12} weight="bold" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
            Belum ada tautan resmi yang dicatat
          </p>
        )}
      </div>

      <section
        aria-labelledby="proyek"
        className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6"
      >
        <div className="flex items-baseline justify-between gap-6 border-t border-line pt-4">
          <h2
            id="proyek"
            className="text-lg font-semibold leading-none tracking-[-0.02em]"
          >
            Proyek
          </h2>
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
            {list.length} entri
          </p>
        </div>

        {list.length > 0 ? (
          <div className="mt-6 border-t border-line">
            {list.map((project) => (
              <ProjectRow key={project.slug} project={project} />
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-muted">
            Tim ini belum punya proyek di katalog.
          </p>
        )}
      </section>
    </>
  );
}
