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
      className="group block border-b border-line transition-colors hover:border-line-2 focus-visible:outline-offset-[-2px]"
    >
      <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2.5 py-5 lg:grid-cols-[68px_minmax(0,1fr)_130px_150px_104px_86px] lg:gap-x-6">
        <span className="order-1 col-span-2 font-mono text-[10px] uppercase tracking-[0.06em] text-muted lg:order-none lg:col-span-1">
          {project.catalogNo}
        </span>

        <div className="order-2 col-span-2 min-w-0 lg:order-none lg:col-span-1">
          <h3 className="text-[15px] font-semibold leading-snug tracking-[-0.01em] transition-colors group-hover:text-accent sm:text-base">
            {project.titleEn}
          </h3>
          <p className="mt-1 truncate text-xs text-muted">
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
          <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-ink-2">
            {platform?.short ?? project.platform}
            {release ? ` · ${patchFormatLabels[release.format]}` : ""}
          </p>
        </div>

        <div className="order-5 col-span-2 flex items-center gap-3 lg:order-none lg:col-span-1">
          {project.progressPct != null ? (
            <>
              <ProgressBar
                value={project.progressPct}
                label={`Progres ${project.titleEn}`}
                className="flex-1"
              />
              <span className="w-10 shrink-0 text-right font-mono text-[10px] text-muted">
                {formatPercent(project.progressPct)}
              </span>
            </>
          ) : (
            <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
              Progres belum dicatat
            </span>
          )}
        </div>

        <div className="order-4 flex items-center gap-2.5 justify-self-end lg:order-none lg:justify-self-start">
          {project.isSample ? <SampleBadge /> : null}
          <StatusBadge status={project.status} />
        </div>

        <span className="order-6 col-span-2 font-mono text-[10px] uppercase tracking-[0.06em] text-muted lg:order-none lg:col-span-1 lg:text-right">
          <span className="lg:hidden">Diperbarui </span>
          {formatDate(project.updatedAt)}
        </span>
      </div>
    </Link>
  );
}
