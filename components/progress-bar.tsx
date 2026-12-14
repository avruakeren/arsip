const segmentMask =
  "repeating-linear-gradient(to right, #000 0 7px, transparent 7px 8px)";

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
  const width = clamped > 0 ? Math.max(clamped, 1.2) : 0;
  const fill =
    tone === "muted" ? "bg-muted" : tone === "ink" ? "bg-current" : "bg-accent";

  return (
    <div
      className={`relative h-2.5 w-full border border-current/35 ${className}`}
      role="progressbar"
      aria-label={label}
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        aria-hidden
        className="absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "repeating-linear-gradient(to right, currentColor 0 1px, transparent 1px 8px)",
        }}
      />
      <div className="relative h-full" style={{ width: `${width}%` }}>
        <div
          className={`h-full ${fill}`}
          style={{ WebkitMaskImage: segmentMask, maskImage: segmentMask }}
        />
      </div>
    </div>
  );
}
