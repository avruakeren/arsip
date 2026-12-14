export type PatchFormat = "ips" | "bps" | "xdelta" | "ppf" | "other";

export const patchFormatLabels: Record<PatchFormat, string> = {
  ips: "IPS",
  bps: "BPS",
  xdelta: "xdelta",
  ppf: "PPF",
  other: "Lainnya",
};

export type ProjectStatus = "released" | "in_progress" | "hiatus" | "cancelled";

export const statusLabels: Record<ProjectStatus, string> = {
  released: "Rilis penuh",
  in_progress: "Dalam pengerjaan",
  hiatus: "Hiatus",
  cancelled: "Dihentikan",
};

export const statusShortLabels: Record<ProjectStatus, string> = {
  released: "Rilis",
  in_progress: "WIP",
  hiatus: "Hiatus",
  cancelled: "Stop",
};

export type PlatformFamily = "Nintendo" | "Sony" | "PC" | "Lainnya";

export interface Platform {
  slug: string;
  name: string;
  short: string;
  family: PlatformFamily;
  defaultFormat: PatchFormat;
}

export interface TeamLink {
  label: string;
  url: string;
}

export interface Team {
  slug: string;
  name: string;
  description: string;
  members?: string[];
  links: TeamLink[];
}

export interface ReleaseLink {
  label: string;
  /** null berarti tautan belum dipublikasikan. */
  url: string | null;
  host: string;
  verified: boolean;
}

export interface InstallGuide {
  /** Aplikator yang dipakai, mis. "Flips atau Lunar IPS". */
  tool?: string;
  steps: string[];
  notes?: string[];
}

export interface ProjectScreenshot {
  /** Path lokal di public/, mis. "/tangkapan/slug-01.webp". */
  src: string;
  width: number;
  height: number;
  alt: string;
  caption?: string;
}

export interface CoverageItem {
  label: string;
  /** 0–100, sama seperti progressPct: jangan dibulatkan naik. */
  pct: number;
  note?: string;
}

export interface Release {
  version: string;
  releasedAt: string;
  format: PatchFormat;
  filesizeBytes: number | null;
  baseRomRegion: string;
  baseRomSha1: string | null;
  summary?: string;
  notes: string[];
  requirements: string[];
  install?: InstallGuide;
  links: ReleaseLink[];
}

export interface ProjectUpdate {
  date: string;
  title: string;
  body: string;
}

export interface DialogueProgress {
  done: number;
  total: number;
  unit: string;
}

export interface Project {
  slug: string;
  catalogNo: string;
  titleEn: string;
  titleJp?: string;
  platform: string;
  teamSlug: string;
  developer: string;
  publisher: string;
  year: number;
  genres: string[];
  status: ProjectStatus;
  /** Opsional: kosongkan bila progres belum dicatat. */
  progressPct?: number;
  progressNote?: string;
  dialogue?: DialogueProgress;
  summary: string;
  description: string[];
  screenshots?: ProjectScreenshot[];
  coverage?: CoverageItem[];
  featured?: boolean;
  /** Entri contoh untuk memperlihatkan tata letak, bukan rilis nyata. */
  isSample?: boolean;
  updatedAt: string;
  releases: Release[];
  updates: ProjectUpdate[];
}
