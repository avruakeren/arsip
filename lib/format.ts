const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDate(iso: string): string {
  return dateFormatter.format(new Date(`${iso}T00:00:00Z`));
}

export function formatBytes(bytes: number | null): string {
  if (bytes === null) return "—";
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toLocaleString("id-ID", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  })} MB`;
}

const numberFormatter = new Intl.NumberFormat("id-ID");

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function formatPercent(value: number): string {
  return `${new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 1,
  }).format(value)}%`;
}

export function shortHash(hash: string): string {
  if (hash.length <= 18) return hash;
  return `${hash.slice(0, 10)}…${hash.slice(-6)}`;
}

export function hostFromUrl(url: string): string {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return "—";
  }
}

/** Host yang lazim dipakai komunitas. Host lain ditandai belum terverifikasi. */
export const TRUSTED_HOSTS = [
  "github.com",
  "objects.githubusercontent.com",
  "drive.google.com",
  "mega.nz",
  "mega.io",
  "mediafire.com",
  "itch.io",
  "romhacking.net",
  "archive.org",
];

export function isTrustedHost(url: string): boolean {
  const host = hostFromUrl(url);
  return TRUSTED_HOSTS.some(
    (trusted) => host === trusted || host.endsWith(`.${trusted}`),
  );
}
