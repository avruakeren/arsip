import {
  patchFormatLabels,
  statusLabels,
  type PatchFormat,
  type ProjectStatus,
} from "@/lib/types";

const statusStyles: Record<ProjectStatus, { className: string; dot: string }> = {
  released: {
    className: "border-accent/35 bg-accent-soft text-accent",
    dot: "bg-accent",
  },
  in_progress: {
    className: "border-warn/35 bg-warn-soft text-warn",
    dot: "bg-warn",
  },
  hiatus: {
    className: "border-line bg-paper text-muted",
    dot: "bg-muted/60",
  },
  cancelled: {
    className: "border-line bg-paper text-muted",
    dot: "bg-muted/40",
  },
};

export function StatusBadge({
  status,
  className = "",
}: {
  status: ProjectStatus;
  className?: string;
}) {
  const style = statusStyles[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] ${style.className} ${className}`}
    >
      <span className={`size-1.5 ${style.dot}`} aria-hidden />
      {statusLabels[status]}
    </span>
  );
}

export function SampleBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap border border-line bg-paper px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-muted ${className}`}
      title="Entri contoh untuk memperlihatkan tata letak, bukan rilis nyata"
    >
      Contoh
    </span>
  );
}

export function FormatBadge({
  format,
  className = "",
}: {
  format: PatchFormat;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap border border-line px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-soft ${className}`}
    >
      {patchFormatLabels[format]}
    </span>
  );
}
