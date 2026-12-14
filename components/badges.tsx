import {
  patchFormatLabels,
  statusLabels,
  statusShortLabels,
  type PatchFormat,
  type ProjectStatus,
} from "@/lib/types";

const statusStyles: Record<ProjectStatus, string> = {
  released: "border border-current text-current",
  in_progress: "border border-accent bg-accent text-accent-ink",
  hiatus: "border border-current text-current opacity-65",
  cancelled: "border border-muted bg-muted text-paper",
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
  return (
    <span
      className={`inline-flex h-6 items-center whitespace-nowrap px-2 font-mono text-[10px] font-medium uppercase tracking-[0.08em] ${statusStyles[status]} ${className}`}
      title={statusLabels[status]}
    >
      {long ? statusLabels[status] : statusShortLabels[status]}
    </span>
  );
}

export function SampleBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex h-6 items-center whitespace-nowrap border border-dashed border-current px-2 font-mono text-[10px] uppercase tracking-[0.08em] opacity-70 ${className}`}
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
      className={`inline-flex h-6 items-center whitespace-nowrap border border-current px-2 font-mono text-[10px] uppercase tracking-[0.08em] ${className}`}
    >
      {patchFormatLabels[format]}
    </span>
  );
}
