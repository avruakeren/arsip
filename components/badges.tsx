import {
  patchFormatLabels,
  statusLabels,
  statusShortLabels,
  type PatchFormat,
  type ProjectStatus,
} from "@/lib/types";

const statusStyles: Record<ProjectStatus, { dot: string; text: string }> = {
  released: { dot: "bg-ink-2", text: "text-ink-2" },
  in_progress: { dot: "bg-accent", text: "text-accent" },
  hiatus: { dot: "bg-muted", text: "text-muted" },
  cancelled: { dot: "bg-line-2", text: "text-muted" },
};

export function StatusBadge({
  status,
  long = false,
  className = "",
}: {
  status: ProjectStatus;
  long?: boolean;
  className?: string;
}) {
  const style = statusStyles[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap text-[11px] font-medium leading-none ${style.text} ${className}`}
      title={statusLabels[status]}
    >
      <span aria-hidden className={`size-1.5 rounded-full ${style.dot}`} />
      {long ? statusLabels[status] : statusShortLabels[status]}
    </span>
  );
}

export function SampleBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={`whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.08em] text-muted ${className}`}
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
      className={`whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.08em] text-muted ${className}`}
    >
      {patchFormatLabels[format]}
    </span>
  );
}
