export function ProgressBar({
  value,
  label = "Progres terjemahan",
  tone = "accent",
}: {
  value: number;
  label?: string;
  tone?: "accent" | "muted";
}) {
  const clamped = Math.min(100, Math.max(0, value));
  const width = clamped > 0 ? Math.max(clamped, 1.5) : 0;

  return (
    <div
      className="h-2 w-full overflow-hidden border border-line bg-paper-deep/70"
      role="progressbar"
      aria-label={label}
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={tone === "accent" ? "h-full bg-accent" : "h-full bg-muted"}
        style={{ width: `${width}%` }}
      />
    </div>
  );
}
