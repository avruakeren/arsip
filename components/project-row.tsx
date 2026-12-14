import Link from "next/link";
import { StatusBadge, SampleBadge } from "@/components/badges";
import { ProgressBar } from "@/components/progress-bar";
import { formatDate, formatPercent } from "@/lib/format";
import { getPlatform, latestRelease } from "@/lib/catalog";
import { patchFormatLabels, type Project } from "@/lib/types";

export function ProjectRow({ project }: { project: Project }) {
  const platform = getPlatform(project.platform);
  const release = latestRelease(project);

  return (
    <Link
      href={`/patch/${project.slug}`}
      className="group block border-b border-line transition-colors hover:bg-ink hover:text-paper focus-visible:outline-offset-[-2px]"
    >
      <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-2 py-4 lg:grid-cols-[76px_minmax(0,1fr)_150px_150px_96px_92px] lg:gap-x-5">
        <span className="order-1 col-span-2 font-mono text-[11px] text-muted group-hover:text-paper/55 lg:order-none lg:col-span-1">
          {project.catalogNo}
        </span>

        <div className="order-2 col-span-2 min-w-0 lg:order-none lg:col-span-1">
          <h3 className="text-[17px] font-semibold leading-tight tracking-[-0.01em] decoration-1 underline-offset-4 group-hover:underline md:text-lg">
            {project.titleEn}
          </h3>
          <p className="mt-1 truncate text-xs text-muted group-hover:text-paper/55">
            {project.titleJp ? (
              <span lang="ja">{project.titleJp}</span>
            ) : (
              project.developer
            )}
            <span aria-hidden> · </span>
            {project.year}
          </p>
        </div>

        <div className="order-3 lg:order-none">
          <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-2 group-hover:text-paper/80">
            {platform?.short ?? project.platform}
            {release ? ` · ${patchFormatLabels[release.format]}` : ""}
          </p>
        </div>

        <div className="order-5 col-span-2 flex items-center gap-3 lg:order-none lg:col-span-1">
          <ProgressBar
            value={project.progressPct}
            label={`Progres ${project.titleEn}`}
            className="flex-1"
          />
          <span className="w-12 shrink-0 text-right font-mono text-[11px] text-muted group-hover:text-paper/55">
            {formatPercent(project.progressPct)}
          </span>
        </div>

        <div className="order-4 flex items-center justify-end gap-1.5 justify-self-end lg:order-none lg:justify-self-start">
          {project.isSample ? <SampleBadge /> : null}
          <StatusBadge status={project.status} />
        </div>

        <span className="order-6 col-span-2 font-mono text-[10px] uppercase tracking-[0.06em] text-muted group-hover:text-paper/55 lg:order-none lg:col-span-1 lg:text-right">
          <span className="lg:hidden">Diperbarui </span>
          {formatDate(project.updatedAt)}
        </span>
      </div>
    </Link>
  );
}
