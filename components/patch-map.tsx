import { formatBytes } from "@/lib/format";
import { patchWindow, type PatchMap } from "@/lib/patch-map";

function hex(value: number) {
  return `0x${value.toString(16).toUpperCase().padStart(6, "0")}`;
}

function Bars({
  map,
  start,
  size,
  height,
}: {
  map: PatchMap;
  start: number;
  size: number;
  height: number;
}) {
  const width = 1000;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="mt-1.5 w-full"
      preserveAspectRatio="none"
      aria-hidden
    >
      <rect
        x="0.5"
        y="0.5"
        width={width - 1}
        height={height - 1}
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.35"
      />
      {Array.from({ length: 8 }, (_, index) => (
        <line
          key={index}
          x1={(index * width) / 8}
          y1={0}
          x2={(index * width) / 8}
          y2={height}
          stroke="currentColor"
          strokeOpacity="0.14"
        />
      ))}
      {map.blocks.map((block) => {
        const x = ((block.offset - start) / size) * width;
        const w = Math.max(1.4, (block.length / size) * width);
        return (
          <rect
            key={block.offset}
            x={x}
            y="2"
            width={w}
            height={height - 4}
            fill="var(--color-accent)"
          />
        );
      })}
    </svg>
  );
}

export function PatchMapFigure({
  map,
  className = "",
}: {
  map: PatchMap;
  className?: string;
}) {
  const window = patchWindow(map);

  return (
    <figure className={className}>
      <div className="flex items-baseline justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
        <span>Seluruh ROM</span>
        <span>{formatBytes(map.romSize)}</span>
      </div>
      <Bars map={map} start={0} size={map.romSize} height={22} />
      <div className="mt-1 flex justify-between font-mono text-[10px] text-muted">
        <span>{hex(0)}</span>
        <span>{hex(map.romSize)}</span>
      </div>

      <div className="mt-7 flex items-baseline justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
        <span>Jendela data dialog</span>
        <span>
          {formatBytes(window.size)} · {map.blocks.length} rentang
        </span>
      </div>
      <Bars map={map} start={window.start} size={window.size} height={34} />
      <div className="mt-1 flex justify-between font-mono text-[10px] text-muted">
        <span>{hex(window.start)}</span>
        <span>{hex(window.end)}</span>
      </div>

      <figcaption className="mt-4 max-w-xl text-xs leading-relaxed text-muted">
        Setiap blok oranye adalah rentang byte yang ditulis ulang patch IPS.
        Yang digambar hanya posisi dan panjangnya, bukan isi ROM.
      </figcaption>
    </figure>
  );
}

export function PatchMapStrip({
  map,
  className = "",
}: {
  map: PatchMap;
  className?: string;
}) {
  const window = patchWindow(map);

  return (
    <div className={className} aria-hidden>
      <Bars map={map} start={window.start} size={window.size} height={14} />
    </div>
  );
}
