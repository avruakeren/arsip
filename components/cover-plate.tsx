import Link from "next/link";
import { getPlatform } from "@/lib/catalog";
import { statusShortLabels, type Project, type Tone } from "@/lib/types";

const tones: Record<Tone, string> = {
  moss: "bg-[#2f5d46] text-[#f3efe2]",
  ink: "bg-[#1d1b17] text-[#f3efe2]",
  rust: "bg-[#7a3e28] text-[#f7f2e6]",
  slate: "bg-[#31404b] text-[#f1f3ef]",
  olive: "bg-[#565f34] text-[#f4f2e4]",
  plum: "bg-[#4a3348] text-[#f6f0e8]",
};

export function CoverPlate({
  project,
  size = "card",
  className = "",
  link = true,
}: {
  project: Project;
  size?: "card" | "large";
  className?: string;
  link?: boolean;
}) {
  const platform = getPlatform(project.platform);
  const title = project.titleEn;

  return (
    <div
      className={`relative isolate overflow-hidden ${tones[project.tone]} ${className}`}
    >
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.13]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(135deg, currentColor 0 1px, transparent 1px 10px)",
        }}
      />
      <div
        aria-hidden
        className="absolute -bottom-16 -right-14 size-48 rounded-full border-[14px] border-current opacity-[0.12]"
      />

      <div
        className={`relative flex aspect-[4/3] flex-col justify-between ${
          size === "large" ? "p-6 sm:p-7" : "p-4 sm:p-5"
        }`}
      >
        <div className="flex items-start justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.18em] opacity-80">
          <span>
            {platform?.short ?? project.platform} · {project.year}
          </span>
          <span>{project.catalogNo}</span>
        </div>

        <div className="max-w-[92%]">
          <p
            className="font-mono text-[10px] uppercase tracking-[0.16em] opacity-55"
            lang="ja"
          >
            {project.titleJp ?? project.developer}
          </p>
          <p
            className={`mt-2 font-semibold leading-[1.05] tracking-tight text-balance-tight ${
              size === "large"
                ? "text-2xl sm:text-[1.9rem]"
                : "text-lg sm:text-xl"
            }`}
          >
            {title}
          </p>
        </div>

        <div className="flex items-end justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.16em]">
          <span className="opacity-80">b.indonesia</span>
          <span className="border border-current/30 px-1.5 py-0.5">
            {statusShortLabels[project.status]}
          </span>
        </div>
      </div>

      {link ? (
        <Link
          href={`/patch/${project.slug}`}
          className="absolute inset-0 focus-visible:outline-offset-[-4px]"
          aria-label={`Buka ${title}`}
        />
      ) : null}
    </div>
  );
}
