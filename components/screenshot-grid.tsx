import Image from "next/image";
import type { ProjectScreenshot } from "@/lib/types";

export function ScreenshotGrid({ shots }: { shots: ProjectScreenshot[] }) {
  return (
    <ul className="mt-6 grid gap-x-6 gap-y-8 sm:grid-cols-2">
      {shots.map((shot) => (
        <li key={shot.src}>
          <figure>
            <div className="overflow-hidden rounded-md border border-line bg-surface">
              <Image
                src={shot.src}
                alt={shot.alt}
                width={shot.width}
                height={shot.height}
                sizes="(min-width: 640px) 50vw, 100vw"
                className="h-auto w-full"
              />
            </div>
            {shot.caption ? (
              <figcaption className="mt-2 font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
                {shot.caption}
              </figcaption>
            ) : null}
          </figure>
        </li>
      ))}
    </ul>
  );
}
