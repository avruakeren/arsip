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
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-dashed border-line px-4 py-2.5">
        <span className="text-[13px] text-muted">{link.label}</span>
        <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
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
      className="group flex flex-wrap items-center justify-between gap-2 rounded-md border border-line px-4 py-2.5 transition-colors hover:border-accent hover:bg-surface"
    >
      <span className="inline-flex items-center gap-2 text-[13px] font-medium">
        <ArrowSquareOut size={14} weight="bold" aria-hidden />
        {link.label}
      </span>
      <span className="inline-flex items-center gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
          {host}
        </span>
        {trusted ? (
          <>
            <SealCheck
              size={13}
              weight="fill"
              aria-hidden
              className="text-accent"
            />
            <span className="sr-only">Host terverifikasi</span>
          </>
        ) : (
          <>
            <WarningCircle
              size={13}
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
