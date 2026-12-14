import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowSquareOut } from "@phosphor-icons/react/dist/ssr";
import { ProjectCard } from "@/components/project-card";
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
    <div className="mx-auto max-w-6xl px-5 py-12">
      <Link
        href="/tim"
        className="inline-flex items-center gap-2 text-sm text-muted decoration-1 underline-offset-4 hover:text-ink hover:underline"
      >
        <ArrowLeft size={14} weight="bold" aria-hidden />
        Semua tim
      </Link>

      <header className="mt-6 max-w-2xl">
        <p className="label-mono text-muted">
          {list.length} proyek tercatat
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          {team.name}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          {team.description}
        </p>

        {team.members?.length ? (
          <p className="mt-3 text-sm text-ink-soft">
            Anggota: {team.members.join(", ")}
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
                  className="inline-flex items-center gap-1.5 border border-line px-2.5 py-1.5 text-xs font-medium hover:border-ink/40"
                >
                  {link.label}
                  <ArrowSquareOut size={12} weight="bold" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-xs text-muted">
            Belum ada tautan resmi yang dicatat.
          </p>
        )}
      </header>

      <section aria-labelledby="proyek" className="mt-10">
        <h2
          id="proyek"
          className="border-b border-line pb-2 text-xl font-semibold tracking-tight"
        >
          Proyek
        </h2>

        {list.length > 0 ? (
          <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {list.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-muted">
            Tim ini belum punya proyek di katalog.
          </p>
        )}
      </section>
    </div>
  );
}
