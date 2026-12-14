import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowSquareOut } from "@phosphor-icons/react/dist/ssr";
import { PageHeader } from "@/components/page-header";
import { ProjectRow } from "@/components/project-row";
import { teams } from "@/content/teams";
import { loadProjects } from "@/lib/data";
import { projectsForTeam } from "@/lib/catalog";

export const revalidate = 300;

export function generateStaticParams() {
  return teams.map((team) => ({ slug: team.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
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
  const team = teams.find((item) => item.slug === slug);
  if (!team) notFound();

  const projects = await loadProjects();
  const list = projectsForTeam(projects, team.slug);

  return (
    <>
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <Link
          href="/tim"
          className="mt-6 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-muted decoration-1 underline-offset-4 hover:text-ink hover:underline"
        >
          <ArrowLeft size={14} weight="bold" aria-hidden />
          Semua tim
        </Link>

        <PageHeader
          className="pt-6"
          title={team.name}
          intro={team.description}
          meta={
            <div className="text-right">
              <p className="font-display text-[3.5rem] leading-none tracking-[-0.03em]">
                {String(list.length).padStart(2, "0")}
              </p>
              <p className="caps mt-2 text-muted">Proyek</p>
            </div>
          }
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
                  className="inline-flex items-center gap-1.5 border-2 border-ink px-2.5 py-1.5 text-xs font-semibold transition-colors hover:bg-ink hover:text-paper"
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
        className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6"
      >
        <div className="flex items-baseline justify-between gap-6 border-t-2 border-ink pt-3">
          <h2
            id="proyek"
            className="font-display text-2xl leading-none tracking-[-0.02em]"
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
