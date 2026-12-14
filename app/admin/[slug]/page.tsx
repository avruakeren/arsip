import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { DeleteProjectButton } from "@/components/admin/delete-project";
import { ProjectForm } from "@/components/admin/project-form";
import { getAdminProject, listTeamOptions } from "@/lib/admin/data";

export const metadata: Metadata = {
  title: "Edit entri",
  robots: { index: false, follow: false },
};

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getAdminProject(slug);

  if (!project) notFound();

  const teams = await listTeamOptions();
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <Link
          href={`/patch/${project.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.06em] text-muted transition-colors hover:text-ink"
        >
          Lihat halaman publik
          <ArrowUpRight size={12} weight="bold" aria-hidden />
        </Link>
        <DeleteProjectButton slug={project.slug} />
      </div>

      <ProjectForm
        project={project}
        teams={teams}
        defaultCatalogNo={project.catalogNo}
        today={today}
      />
    </div>
  );
}
