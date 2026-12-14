import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { ProgressBar } from "@/components/progress-bar";
import { PatchMapStrip } from "@/components/patch-map";
import { getPatchMap } from "@/lib/patch-map";
import { formatPercent } from "@/lib/format";
import type { Platform, Project } from "@/lib/types";

export function FeaturedPanel({
  project,
  platform,
  className = "",
}: {
  project: Project;
  platform?: Platform;
  className?: string;
}) {
  const map = getPatchMap(project.slug);

  return (
    <section
      aria-label="Berkas terbaru"
      className={`grid gap-8 border-t border-line pt-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-16 ${className}`}
    >
      <div>
        <p className="caps text-muted">
          Berkas terbaru
          <span aria-hidden> · </span>
          {project.catalogNo}
        </p>

        <h2 className="mt-3 text-[clamp(1.4rem,2.6vw,2rem)] font-semibold leading-tight tracking-[-0.025em]">
          <Link
            href={`/patch/${project.slug}`}
            className="transition-colors hover:text-accent"
          >
            {project.titleEn}
          </Link>
        </h2>
        {project.titleJp ? (
          <p className="mt-1 text-sm text-muted" lang="ja">
            {project.titleJp}
          </p>
        ) : null}

        <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
          {platform?.short ?? project.platform} · {project.year}
        </p>

        {project.progressPct != null ? (
          <div className="mt-7 max-w-sm">
            <div className="flex items-baseline justify-between font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
              <span>Progres</span>
              <span className="text-ink-2">
                {formatPercent(project.progressPct)}
              </span>
            </div>
            <ProgressBar
              value={project.progressPct}
              label={`Progres ${project.titleEn}`}
              className="mt-2.5"
            />
          </div>
        ) : null}

        <Link
          href={`/patch/${project.slug}`}
          className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-colors hover:text-ink"
        >
          Buka berkas
          <ArrowRight size={14} weight="bold" aria-hidden />
        </Link>
      </div>

      {map ? (
        <div className="self-end">
          <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
            Peta patch · {map.blocks.length} rentang
          </p>
          <PatchMapStrip map={map} className="mt-2 text-ink" />
        </div>
      ) : null}
    </section>
  );
}
