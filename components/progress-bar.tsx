export function ProgressBar({
  value,
  label = "Progres terjemahan",
  tone = "accent",
  className = "",
}: {
  value: number;
  label?: string;
  tone?: "accent" | "muted" | "ink";
  className?: string;
}) {
  const clamped = Math.min(100, Math.max(0, value));
  const width = clamped > 0 ? Math.max(clamped, 1) : 0;
  const fill =
    tone === "muted" ? "bg-muted" : tone === "ink" ? "bg-ink" : "bg-accent";

  return (
    <div
      className={`h-0.5 w-full overflow-hidden bg-line ${className}`}
      role="progressbar"
      aria-label={label}
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className={`h-full ${fill}`} style={{ width: `${width}%` }} />
    </div>
  );
}
