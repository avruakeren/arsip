import {
  ArrowSquareOut,
  SealCheck,
  WarningCircle,
} from "@phosphor-icons/react/dist/ssr";
import { hostFromUrl, isTrustedHost } from "@/lib/format";
import type { ReleaseLink } from "@/lib/types";

export function ReleaseLinkRow({ link }: { link: ReleaseLink }) {
  if (!link.url) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 border border-dashed border-line px-4 py-3">
        <span className="text-sm text-muted">{link.label}</span>
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
          Belum tersedia
        </span>
      </div>
    );
  }

  const host =
    link.host && link.host !== "—" ? link.host : hostFromUrl(link.url);
  const trusted = link.verified && isTrustedHost(link.url);

  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer nofollow"
      className="group flex flex-wrap items-center justify-between gap-2 border-2 border-ink px-4 py-3 transition-colors hover:bg-ink hover:text-paper active:translate-y-px"
    >
      <span className="inline-flex items-center gap-2 text-sm font-semibold">
        <ArrowSquareOut size={15} weight="bold" aria-hidden />
        {link.label}
      </span>
      <span className="inline-flex items-center gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted group-hover:text-paper/60">
          {host}
        </span>
        {trusted ? (
          <>
            <SealCheck
              size={14}
              weight="fill"
              aria-hidden
              className="text-accent"
            />
            <span className="sr-only">Host terverifikasi</span>
          </>
        ) : (
          <>
            <WarningCircle
              size={14}
              weight="fill"
              aria-hidden
              className="text-accent"
            />
            <span className="sr-only">Host belum terverifikasi</span>
          </>
        )}
      </span>
    </a>
  );
}
