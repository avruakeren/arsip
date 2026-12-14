import { ProgressBar } from "@/components/progress-bar";
import { formatPercent } from "@/lib/format";
import type { CoverageItem } from "@/lib/types";

export function CoverageList({ items }: { items: CoverageItem[] }) {
  return (
    <ul className="mt-6 grid gap-x-12 gap-y-6 sm:grid-cols-2">
      {items.map((item) => (
        <li key={item.label}>
          <div className="flex items-baseline justify-between gap-4">
            <p className="text-sm text-ink-2">{item.label}</p>
            <p className="shrink-0 font-mono text-[11px] text-ink-2">
              {formatPercent(item.pct)}
            </p>
          </div>
          <ProgressBar
            value={item.pct}
            label={`Cakupan ${item.label}`}
            className="mt-2"
          />
          {item.note ? (
            <p className="mt-1.5 text-xs text-muted">{item.note}</p>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
