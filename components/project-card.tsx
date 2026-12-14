import Link from "next/link";
import { CoverPlate } from "@/components/cover-plate";
import { SampleBadge, StatusBadge } from "@/components/badges";
import { ProgressBar } from "@/components/progress-bar";
import { formatDate, formatPercent } from "@/lib/format";
import { getPlatform, latestRelease } from "@/lib/catalog";
import { patchFormatLabels, type Project } from "@/lib/types";

export function ProjectCard({ project }: { project: Project }) {
  const platform = getPlatform(project.platform);
  const release = latestRelease(project);

  return (
    <Link
      href={`/patch/${project.slug}`}
      className="group flex h-full flex-col border border-line bg-paper-deep/25 transition-colors hover:border-ink/35 focus-visible:outline-offset-2"
    >
      <CoverPlate project={project} link={false} />
      <div className="flex flex-1 flex-col gap-3 border-t border-line p-4">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={project.status} />
          {project.isSample ? <SampleBadge /> : null}
        </div>

        <h3 className="min-h-[2.75em] text-lg font-semibold leading-snug tracking-tight decoration-1 underline-offset-4 group-hover:underline">
          {project.titleEn}
        </h3>

        <p className="line-clamp-2 text-sm leading-relaxed text-muted">
          {project.summary}
        </p>

        <div className="mt-auto pt-3">
          <ProgressBar
            value={project.progressPct}
            tone={project.status === "hiatus" ? "muted" : "accent"}
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            <span>
              {formatPercent(project.progressPct)} ·{" "}
              {platform?.short ?? project.platform}
              {release ? ` · ${patchFormatLabels[release.format]}` : ""}
            </span>
            <span>Diperbarui {formatDate(project.updatedAt)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
