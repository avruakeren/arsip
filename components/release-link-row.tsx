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
      <div className="flex flex-wrap items-center justify-between gap-2 border border-dashed border-line bg-paper px-3 py-2.5">
        <span className="text-sm text-muted">{link.label}</span>
        <span className="label-mono text-muted">Belum tersedia</span>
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
      className="group flex flex-wrap items-center justify-between gap-2 border border-line bg-paper px-3 py-2.5 transition-colors hover:border-ink/40 hover:bg-paper-deep/30"
    >
      <span className="inline-flex items-center gap-2 text-sm font-medium text-ink">
        <ArrowSquareOut
          size={15}
          weight="bold"
          aria-hidden
          className="text-muted group-hover:text-ink"
        />
        {link.label}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="label-mono text-muted">{host}</span>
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
              className="text-warn"
            />
            <span className="sr-only">Host belum terverifikasi</span>
          </>
        )}
      </span>
    </a>
  );
}
