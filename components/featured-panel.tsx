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
    <aside className={`relative bg-ink p-5 text-paper sm:p-6 ${className}`}>
      <div className="flex items-center justify-between gap-4">
        <span className="caps text-paper/45">Berkas terbaru</span>
        <span className="font-mono text-[11px] text-accent">
          {project.catalogNo}
        </span>
      </div>

      <p className="mt-7 font-mono text-[11px] uppercase tracking-[0.08em] text-paper/50">
        {platform?.short ?? project.platform} · {project.year}
      </p>
      <h2 className="mt-2 font-display text-[1.65rem] leading-[0.95] tracking-[-0.02em] sm:text-[1.9rem]">
        {project.titleEn}
      </h2>
      {project.titleJp ? (
        <p className="mt-1.5 text-xs text-paper/45" lang="ja">
          {project.titleJp}
        </p>
      ) : null}

      <div className="mt-7">
        <div className="flex items-baseline justify-between font-mono text-[10px] uppercase tracking-[0.08em] text-paper/50">
          <span>Progres</span>
          <span className="text-paper">{formatPercent(project.progressPct)}</span>
        </div>
        <ProgressBar
          value={project.progressPct}
          label={`Progres ${project.titleEn}`}
          className="mt-2"
        />
      </div>

      {map ? (
        <div className="mt-6 border-t border-paper/20 pt-4">
          <div className="flex items-baseline justify-between font-mono text-[10px] uppercase tracking-[0.08em] text-paper/45">
            <span>Peta patch</span>
            <span>{map.blocks.length} rentang</span>
          </div>
          <PatchMapStrip map={map} className="mt-2 text-paper" />
        </div>
      ) : null}

      <Link
        href={`/patch/${project.slug}`}
        className="mt-6 flex items-center justify-between border-t border-paper/20 pt-4 text-sm font-semibold transition-colors hover:text-accent"
      >
        Buka berkas
        <ArrowRight size={16} weight="bold" aria-hidden />
      </Link>
    </aside>
  );
}
