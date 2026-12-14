/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import { useActionState, useMemo, useState } from "react";
import {
  ArrowLeft,
  FloppyDisk,
  Plus,
  Trash,
  WarningCircle,
} from "@phosphor-icons/react";
import { platforms } from "@/content/platforms";
import { saveProjectAction } from "@/lib/admin/actions";
import {
  initialSaveState,
  MAX_SCREENSHOT_BYTES,
  SCREENSHOT_TYPES,
  type AdminTeamOption,
} from "@/lib/admin/shared";
import type { Project, ProjectStatus } from "@/lib/types";
import { patchFormatLabels, statusLabels } from "@/lib/types";
import {
  CheckboxField,
  Field,
  errorClass,
  hintClass,
  inputClass,
  selectClass,
  textareaClass,
} from "./fields";

type DialogueDraft = {
  enabled: boolean;
  done: string;
  total: string;
  unit: string;
};

type CoverageDraft = {
  label: string;
  pct: string;
  note: string;
};

type ShotDraft = {
  key: string;
  src: string;
  preview: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
};

type LinkDraft = {
  label: string;
  url: string;
  verified: boolean;
};

type InstallDraft = {
  tool: string;
  steps: string;
  notes: string;
};

type ReleaseDraft = {
  version: string;
  releasedAt: string;
  format: keyof typeof patchFormatLabels;
  filesize: string;
  baseRomRegion: string;
  baseRomSha1: string;
  summary: string;
  notes: string;
  requirements: string;
  install: InstallDraft;
  links: LinkDraft[];
};

type UpdateDraft = {
  date: string;
  title: string;
  body: string;
};

type Draft = {
  slug: string;
  catalogNo: string;
  titleEn: string;
  titleJp: string;
  platform: string;
  teamChoice: string;
  newTeamName: string;
  developer: string;
  publisher: string;
  year: string;
  genres: string;
  status: ProjectStatus;
  progressPct: string;
  progressNote: string;
  dialogue: DialogueDraft;
  summary: string;
  description: string;
  screenshots: ShotDraft[];
  coverage: CoverageDraft[];
  featured: boolean;
  isSample: boolean;
  releases: ReleaseDraft[];
  updates: UpdateDraft[];
};

const formatOptions = Object.entries(patchFormatLabels) as [
  keyof typeof patchFormatLabels,
  string,
][];

const statusOptions: ProjectStatus[] = [
  "released",
  "in_progress",
  "hiatus",
  "cancelled",
];

function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

function newKey(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `shot-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function emptyRelease(today: string): ReleaseDraft {
  return {
    version: "",
    releasedAt: today,
    format: "ips",
    filesize: "",
    baseRomRegion: "USA",
    baseRomSha1: "",
    summary: "",
    notes: "",
    requirements: "",
    install: { tool: "", steps: "", notes: "" },
    links: [],
  };
}

function toDraft(project: Project | null, catalogNo: string): Draft {
  if (!project) {
    return {
      slug: "",
      catalogNo,
      titleEn: "",
      titleJp: "",
      platform: "gba",
      teamChoice: "",
      newTeamName: "",
      developer: "",
      publisher: "",
      year: "",
      genres: "",
      status: "in_progress",
      progressPct: "",
      progressNote: "",
      dialogue: { enabled: false, done: "0", total: "", unit: "baris" },
      summary: "",
      description: "",
      screenshots: [],
      coverage: [],
      featured: false,
      isSample: false,
      releases: [],
      updates: [],
    };
  }

  return {
    slug: project.slug,
    catalogNo: project.catalogNo,
    titleEn: project.titleEn,
    titleJp: project.titleJp ?? "",
    platform: project.platform,
    teamChoice: project.teamSlug,
    newTeamName: "",
    developer: project.developer,
    publisher: project.publisher,
    year: String(project.year),
    genres: project.genres.join(", "),
    status: project.status,
    progressPct:
      project.progressPct == null ? "" : String(project.progressPct),
    progressNote: project.progressNote ?? "",
    dialogue: {
      enabled: Boolean(project.dialogue),
      done: String(project.dialogue?.done ?? 0),
      total: String(project.dialogue?.total ?? ""),
      unit: project.dialogue?.unit ?? "baris",
    },
    summary: project.summary,
    description: project.description.join("\n"),
    screenshots: (project.screenshots ?? []).map((shot, index) => ({
      key: `saved-${index}`,
      src: shot.src,
      preview: "",
      width: shot.width,
      height: shot.height,
      alt: shot.alt,
      caption: shot.caption ?? "",
    })),
    coverage: (project.coverage ?? []).map((item) => ({
      label: item.label,
      pct: String(item.pct),
      note: item.note ?? "",
    })),
    featured: Boolean(project.featured),
    isSample: Boolean(project.isSample),
    releases: project.releases.map((release) => ({
      version: release.version,
      releasedAt: release.releasedAt,
      format: release.format,
      filesize:
        release.filesizeBytes === null ? "" : String(release.filesizeBytes),
      baseRomRegion: release.baseRomRegion,
      baseRomSha1: release.baseRomSha1 ?? "",
      summary: release.summary ?? "",
      notes: release.notes.join("\n"),
      requirements: release.requirements.join("\n"),
      install: {
        tool: release.install?.tool ?? "",
        steps: release.install?.steps.join("\n") ?? "",
        notes: release.install?.notes?.join("\n") ?? "",
      },
      links: release.links.map((link) => ({
        label: link.label,
        url: link.url ?? "",
        verified: link.verified,
      })),
    })),
    updates: project.updates.map((update) => ({
      date: update.date,
      title: update.title,
      body: update.body,
    })),
  };
}

function lines(value: string): string[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function buildPayload(state: Draft) {
  return {
    slug: state.slug.trim(),
    catalogNo: state.catalogNo.trim(),
    titleEn: state.titleEn.trim(),
    titleJp: state.titleJp.trim(),
    platform: state.platform,
    teamSlug:
      state.teamChoice === "__new__"
        ? slugify(state.newTeamName)
        : state.teamChoice,
    teamName:
      state.teamChoice === "__new__" ? state.newTeamName.trim() : undefined,
    developer: state.developer.trim(),
    publisher: state.publisher.trim(),
    year: state.year,
    genres: state.genres
      .split(",")
      .map((genre) => genre.trim())
      .filter(Boolean),
    status: state.status,
    progressPct: state.progressPct,
    progressNote: state.progressNote.trim() || undefined,
    dialogue: state.dialogue.enabled
      ? {
          done: state.dialogue.done,
          total: state.dialogue.total,
          unit: state.dialogue.unit.trim() || "baris",
        }
      : null,
    summary: state.summary.trim(),
    description: lines(state.description),
    screenshots: state.screenshots.map((shot) => ({
      key: shot.key,
      src: shot.src,
      width: shot.width,
      height: shot.height,
      alt: shot.alt.trim(),
      caption: shot.caption.trim() || undefined,
    })),
    coverage: state.coverage.map((item) => ({
      label: item.label.trim(),
      pct: item.pct,
      note: item.note.trim() || undefined,
    })),
    featured: state.featured,
    isSample: state.isSample,
    releases: state.releases.map((release) => ({
      version: release.version.trim(),
      releasedAt: release.releasedAt,
      format: release.format,
      filesizeBytes:
        release.filesize.trim() === "" ? null : release.filesize.trim(),
      baseRomRegion: release.baseRomRegion.trim(),
      baseRomSha1: release.baseRomSha1.trim(),
      summary: release.summary.trim() || undefined,
      notes: lines(release.notes),
      requirements: lines(release.requirements),
      install:
        release.install.tool.trim() ||
        lines(release.install.steps).length ||
        lines(release.install.notes).length
          ? {
              tool: release.install.tool.trim() || undefined,
              steps: lines(release.install.steps),
              notes: lines(release.install.notes),
            }
          : undefined,
      links: release.links.map((link) => ({
        label: link.label.trim(),
        url: link.url.trim(),
        verified: link.verified,
      })),
    })),
    updates: state.updates.map((update) => ({
      date: update.date,
      title: update.title.trim(),
      body: update.body.trim(),
    })),
  };
}

function readImageSize(
  file: File,
): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      resolve({ width: image.naturalWidth, height: image.naturalHeight });
      URL.revokeObjectURL(url);
    };
    image.onerror = () => {
      resolve(null);
      URL.revokeObjectURL(url);
    };
    image.src = url;
  });
}

function Section({
  title,
  meta,
  description,
  children,
}: {
  title: string;
  meta: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border border-line bg-surface p-5 sm:p-6">
      <div className="flex items-baseline justify-between gap-4 border-b border-line pb-3">
        <h2 className="text-base font-semibold tracking-[-0.01em]">{title}</h2>
        <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
          {meta}
        </span>
      </div>
      {description ? (
        <p className={`mt-3 text-xs leading-relaxed text-muted`}>
          {description}
        </p>
      ) : null}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function AddButton({
  onClick,
  children,
}: {
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line px-3 text-xs font-medium text-ink-2 transition-colors hover:border-accent hover:text-accent"
    >
      <Plus size={13} weight="bold" aria-hidden />
      {children}
    </button>
  );
}

function RemoveButton({
  onClick,
  label,
}: {
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="inline-flex size-8 items-center justify-center rounded-md border border-line text-muted transition-colors hover:border-[#6b2b2b] hover:text-[#ff9b9b]"
    >
      <Trash size={14} aria-hidden />
    </button>
  );
}

export function ProjectForm({
  project,
  teams,
  defaultCatalogNo,
  today,
}: {
  project: Project | null;
  teams: AdminTeamOption[];
  defaultCatalogNo: string;
  today: string;
}) {
  const [state, setState] = useState<Draft>(() =>
    toDraft(project, defaultCatalogNo),
  );
  const [slugTouched, setSlugTouched] = useState(Boolean(project));
  const [banner, setBanner] = useState<string | null>(null);
  const [actionState, formAction, pending] = useActionState(
    saveProjectAction,
    initialSaveState,
  );

  const payload = useMemo(() => JSON.stringify(buildPayload(state)), [state]);
  const errors = actionState.fieldErrors ?? {};
  const err = (key: string) => errors[key];

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setState((current) => ({ ...current, [key]: value }));
  }

  function updateTitle(value: string) {
    setState((current) => ({
      ...current,
      titleEn: value,
      slug:
        !project && !slugTouched ? slugify(value) : current.slug,
    }));
  }

  function updateCoverage(index: number, patch: Partial<CoverageDraft>) {
    setState((current) => ({
      ...current,
      coverage: current.coverage.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item,
      ),
    }));
  }

  function updateRelease(index: number, patch: Partial<ReleaseDraft>) {
    setState((current) => ({
      ...current,
      releases: current.releases.map((release, releaseIndex) =>
        releaseIndex === index ? { ...release, ...patch } : release,
      ),
    }));
  }

  function updateInstall(index: number, patch: Partial<InstallDraft>) {
    setState((current) => ({
      ...current,
      releases: current.releases.map((release, releaseIndex) =>
        releaseIndex === index
          ? { ...release, install: { ...release.install, ...patch } }
          : release,
      ),
    }));
  }

  function updateLink(
    releaseIndex: number,
    linkIndex: number,
    patch: Partial<LinkDraft>,
  ) {
    setState((current) => ({
      ...current,
      releases: current.releases.map((release, index) =>
        index === releaseIndex
          ? {
              ...release,
              links: release.links.map((link, itemIndex) =>
                itemIndex === linkIndex ? { ...link, ...patch } : link,
              ),
            }
          : release,
      ),
    }));
  }

  function updateUpdate(index: number, patch: Partial<UpdateDraft>) {
    setState((current) => ({
      ...current,
      updates: current.updates.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item,
      ),
    }));
  }

  function updateShot(key: string, patch: Partial<ShotDraft>) {
    setState((current) => ({
      ...current,
      screenshots: current.screenshots.map((shot) =>
        shot.key === key ? { ...shot, ...patch } : shot,
      ),
    }));
  }

  async function pickShotFile(key: string, file: File | undefined) {
    if (!file) return;
    setBanner(null);

    if (
      !SCREENSHOT_TYPES.includes(
        file.type as (typeof SCREENSHOT_TYPES)[number],
      )
    ) {
      setBanner("Gambar harus JPG, PNG, atau WebP.");
      return;
    }
    if (file.size > MAX_SCREENSHOT_BYTES) {
      setBanner("Ukuran gambar maksimal 5 MB.");
      return;
    }

    const size = await readImageSize(file);
    if (!size) {
      setBanner("Gambar tidak bisa dibaca. Coba berkas lain.");
      return;
    }

    updateShot(key, {
      preview: URL.createObjectURL(file),
      width: size.width,
      height: size.height,
    });
  }

  return (
    <form
      action={formAction}
      className="pb-4"
      onSubmit={(event) => {
        if (
          state.teamChoice === "__new__" &&
          state.newTeamName.trim().length === 0
        ) {
          event.preventDefault();
          setBanner("Isi nama tim baru atau pilih tim yang sudah ada.");
          return;
        }
        setBanner(null);
      }}
    >
      <input type="hidden" name="payload" value={payload} />
      <input
        type="hidden"
        name="originalSlug"
        value={project?.slug ?? ""}
      />

      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.06em] text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft size={12} weight="bold" aria-hidden />
            Daftar entri
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em]">
            {project ? project.titleEn : "Entri baru"}
          </h1>
          <p className="mt-1 text-xs text-muted">
            {project
              ? `Mengedit ${project.slug}. Perubahan langsung tayang setelah disimpan.`
              : "Entri langsung tayang setelah disimpan. Tidak ada status draf."}
          </p>
        </div>
      </div>

      {banner ? (
        <div
          role="alert"
          className="mb-5 flex items-start gap-3 rounded-md border border-[#6b2b2b] bg-[#1c1012] px-4 py-3 text-sm text-[#ffb4b4]"
        >
          <WarningCircle size={17} weight="bold" aria-hidden className="mt-0.5" />
          <p>{banner}</p>
        </div>
      ) : null}

      {actionState.status === "error" ? (
        <div
          role="alert"
          className="mb-5 flex items-start gap-3 rounded-md border border-[#6b2b2b] bg-[#1c1012] px-4 py-3 text-sm text-[#ffb4b4]"
        >
          <WarningCircle size={17} weight="bold" aria-hidden className="mt-0.5" />
          <div>
            <p className="font-medium">{actionState.message}</p>
            {Object.keys(errors).length > 0 ? (
              <p className="mt-1 text-xs text-[#e59a9a]">
                Isian yang bermasalah ditandai di bawah.
              </p>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="grid gap-5">
        <Section title="Identitas" meta="01">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Judul Inggris"
              htmlFor="titleEn"
              required
              error={err("titleEn")}
              className="sm:col-span-2"
            >
              <input
                id="titleEn"
                value={state.titleEn}
                onChange={(event) => updateTitle(event.target.value)}
                className={inputClass}
                placeholder="Summon Night: Swordcraft Story"
              />
            </Field>

            <Field
              label="Judul Jepang"
              htmlFor="titleJp"
              error={err("titleJp")}
              hint="Opsional — kosongkan bila tidak ada judul Jepang."
            >
              <input
                id="titleJp"
                value={state.titleJp}
                onChange={(event) => update("titleJp", event.target.value)}
                className={inputClass}
                placeholder="サモンナイト"
              />
            </Field>

            <Field
              label="Slug"
              htmlFor="slug"
              required
              error={err("slug")}
              hint={
                project
                  ? "Slug dikunci supaya tautan lama tetap hidup."
                  : "Dibuat otomatis dari judul; hanya huruf kecil, angka, tanda hubung."
              }
            >
              <input
                id="slug"
                value={state.slug}
                onChange={(event) => {
                  setSlugTouched(true);
                  update("slug", event.target.value);
                }}
                readOnly={Boolean(project)}
                className={`${inputClass} ${project ? "text-muted" : ""}`}
                placeholder="judul-game"
              />
            </Field>

            <Field
              label="Nomor katalog"
              htmlFor="catalogNo"
              required
              error={err("catalogNo")}
            >
              <input
                id="catalogNo"
                value={state.catalogNo}
                onChange={(event) => update("catalogNo", event.target.value)}
                className={inputClass}
                placeholder="AP-006"
              />
            </Field>

            <Field
              label="Platform"
              htmlFor="platform"
              required
              error={err("platform")}
            >
              <select
                id="platform"
                value={state.platform}
                onChange={(event) => update("platform", event.target.value)}
                className={selectClass}
              >
                {platforms.map((platform) => (
                  <option key={platform.slug} value={platform.slug}>
                    {platform.name} ({platform.short})
                  </option>
                ))}
              </select>
            </Field>

            <Field
              label="Tim"
              htmlFor="team"
              error={err("teamSlug")}
              hint={
                state.teamChoice === "__new__"
                  ? "Tim baru dibuat otomatis saat disimpan."
                  : undefined
              }
            >
              <select
                id="team"
                value={state.teamChoice}
                onChange={(event) => update("teamChoice", event.target.value)}
                className={selectClass}
              >
                <option value="">Tanpa tim</option>
                {teams.map((team) => (
                  <option key={team.slug} value={team.slug}>
                    {team.name}
                  </option>
                ))}
                <option value="__new__">+ Tim baru…</option>
              </select>
            </Field>

            {state.teamChoice === "__new__" ? (
              <Field
                label="Nama tim baru"
                htmlFor="newTeamName"
                required
                error={err("teamName")}
                hint="Slug tim dibuat otomatis dari nama ini."
              >
                <input
                  id="newTeamName"
                  value={state.newTeamName}
                  onChange={(event) =>
                    update("newTeamName", event.target.value)
                  }
                  className={inputClass}
                  placeholder="Proyek Terjemahan ID"
                />
              </Field>
            ) : null}

            <Field
              label="Status"
              htmlFor="status"
              required
              error={err("status")}
            >
              <select
                id="status"
                value={state.status}
                onChange={(event) =>
                  update("status", event.target.value as ProjectStatus)
                }
                className={selectClass}
              >
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {statusLabels[status]}
                  </option>
                ))}
              </select>
            </Field>

            <Field
              label="Tahun rilis game"
              htmlFor="year"
              required
              error={err("year")}
            >
              <input
                id="year"
                inputMode="numeric"
                value={state.year}
                onChange={(event) => update("year", event.target.value)}
                className={inputClass}
                placeholder="2003"
              />
            </Field>

            <Field
              label="Developer"
              htmlFor="developer"
              required
              error={err("developer")}
            >
              <input
                id="developer"
                value={state.developer}
                onChange={(event) => update("developer", event.target.value)}
                className={inputClass}
              />
            </Field>

            <Field
              label="Publisher"
              htmlFor="publisher"
              required
              error={err("publisher")}
            >
              <input
                id="publisher"
                value={state.publisher}
                onChange={(event) => update("publisher", event.target.value)}
                className={inputClass}
              />
            </Field>

            <Field
              label="Genre"
              htmlFor="genres"
              error={err("genres")}
              hint="Pisahkan dengan koma."
              className="sm:col-span-2"
            >
              <input
                id="genres"
                value={state.genres}
                onChange={(event) => update("genres", event.target.value)}
                className={inputClass}
                placeholder="RPG, Action"
              />
            </Field>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <CheckboxField
              label="Tampilkan sebagai unggulan"
              hint="Dipakai di beranda untuk sorotan."
              checked={state.featured}
              onChange={(checked) => update("featured", checked)}
            />
            <CheckboxField
              label="Entri contoh"
              hint="Beri badge Contoh dan jangan isi tautan unduh."
              checked={state.isSample}
              onChange={(checked) => update("isSample", checked)}
            />
          </div>
        </Section>

        <Section title="Progres" meta="02">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Progres total (%)"
              htmlFor="progressPct"
              error={err("progressPct")}
              hint="Opsional — kosongkan bila belum ada data progres. Jangan dibulatkan naik."
            >
              <input
                id="progressPct"
                inputMode="decimal"
                value={state.progressPct}
                onChange={(event) =>
                  update("progressPct", event.target.value)
                }
                className={inputClass}
                placeholder="Mis. 12,5"
              />
            </Field>

            <Field
              label="Catatan progres"
              htmlFor="progressNote"
              error={err("progressNote")}
            >
              <input
                id="progressNote"
                value={state.progressNote}
                onChange={(event) =>
                  update("progressNote", event.target.value)
                }
                className={inputClass}
                placeholder="Menu dan item belum disentuh."
              />
            </Field>
          </div>

          <div className="mt-4">
            <CheckboxField
              label="Ada hitungan baris dialog"
              hint="Muncul sebagai statistik tambahan di halaman game."
              checked={state.dialogue.enabled}
              onChange={(checked) =>
                setState((current) => ({
                  ...current,
                  dialogue: { ...current.dialogue, enabled: checked },
                }))
              }
            />
            {state.dialogue.enabled ? (
              <div className="mt-3 grid gap-4 sm:grid-cols-3">
                <Field
                  label="Selesai"
                  htmlFor="dialogueDone"
                  error={err("dialogue.done")}
                >
                  <input
                    id="dialogueDone"
                    inputMode="numeric"
                    value={state.dialogue.done}
                    onChange={(event) =>
                      setState((current) => ({
                        ...current,
                        dialogue: {
                          ...current.dialogue,
                          done: event.target.value,
                        },
                      }))
                    }
                    className={inputClass}
                  />
                </Field>
                <Field
                  label="Total"
                  htmlFor="dialogueTotal"
                  error={err("dialogue.total")}
                >
                  <input
                    id="dialogueTotal"
                    inputMode="numeric"
                    value={state.dialogue.total}
                    onChange={(event) =>
                      setState((current) => ({
                        ...current,
                        dialogue: {
                          ...current.dialogue,
                          total: event.target.value,
                        },
                      }))
                    }
                    className={inputClass}
                  />
                </Field>
                <Field
                  label="Satuan"
                  htmlFor="dialogueUnit"
                  error={err("dialogue.unit")}
                >
                  <input
                    id="dialogueUnit"
                    value={state.dialogue.unit}
                    onChange={(event) =>
                      setState((current) => ({
                        ...current,
                        dialogue: {
                          ...current.dialogue,
                          unit: event.target.value,
                        },
                      }))
                    }
                    className={inputClass}
                  />
                </Field>
              </div>
            ) : null}
          </div>

          <div className="mt-6 border-t border-line pt-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[12px] font-medium text-ink-2">
                Cakupan per kategori
              </p>
              <AddButton
                onClick={() =>
                  setState((current) => ({
                    ...current,
                    coverage: [
                      ...current.coverage,
                      { label: "", pct: "0", note: "" },
                    ],
                  }))
                }
              >
                Kategori
              </AddButton>
            </div>
            {state.coverage.length === 0 ? (
              <p className={hintClass}>
                Belum ada kategori. Bagian cakupan disembunyikan di halaman
                publik.
              </p>
            ) : (
              <div className="mt-3 space-y-3">
                {state.coverage.map((item, index) => (
                  <div
                    key={index}
                    className="grid gap-3 sm:grid-cols-[1fr_90px_1fr_auto]"
                  >
                    <div>
                      <input
                        value={item.label}
                        onChange={(event) =>
                          updateCoverage(index, { label: event.target.value })
                        }
                        className={inputClass}
                        placeholder="Dialog cerita"
                        aria-label={`Label kategori ${index + 1}`}
                      />
                      {err(`coverage.${index}.label`) ? (
                        <p className={errorClass}>
                          {err(`coverage.${index}.label`)}
                        </p>
                      ) : null}
                    </div>
                    <div>
                      <input
                        inputMode="decimal"
                        value={item.pct}
                        onChange={(event) =>
                          updateCoverage(index, { pct: event.target.value })
                        }
                        className={inputClass}
                        placeholder="0"
                        aria-label={`Persentase kategori ${index + 1}`}
                      />
                      {err(`coverage.${index}.pct`) ? (
                        <p className={errorClass}>
                          {err(`coverage.${index}.pct`)}
                        </p>
                      ) : null}
                    </div>
                    <input
                      value={item.note}
                      onChange={(event) =>
                        updateCoverage(index, { note: event.target.value })
                      }
                      className={inputClass}
                      placeholder="Catatan (opsional)"
                      aria-label={`Catatan kategori ${index + 1}`}
                    />
                    <RemoveButton
                      label={`Hapus kategori ${index + 1}`}
                      onClick={() =>
                        setState((current) => ({
                          ...current,
                          coverage: current.coverage.filter(
                            (_, itemIndex) => itemIndex !== index,
                          ),
                        }))
                      }
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </Section>

        <Section title="Deskripsi" meta="03">
          <div className="grid gap-4">
            <Field
              label="Ringkasan satu kalimat"
              htmlFor="summary"
              required
              error={err("summary")}
              hint="Dipakai di kartu katalog dan meta description."
            >
              <textarea
                id="summary"
                value={state.summary}
                onChange={(event) => update("summary", event.target.value)}
                className={`${textareaClass} min-h-16`}
              />
            </Field>
            <Field
              label="Paragraf deskripsi"
              htmlFor="description"
              required
              error={err("description")}
              hint="Satu paragraf per baris. Jangan pakai baris kosong."
            >
              <textarea
                id="description"
                value={state.description}
                onChange={(event) =>
                  update("description", event.target.value)
                }
                className={`${textareaClass} min-h-40`}
              />
            </Field>
          </div>
        </Section>

        <Section
          title="Tangkapan layar"
          meta="04"
          description="Pakai tangkapan asli, bukan mockup atau gambar hasil generate. Berkas disimpan ke bucket Supabase Storage."
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted">
              JPG, PNG, atau WebP · maksimal 5 MB per gambar.
            </p>
            <AddButton
              onClick={() =>
                setState((current) => ({
                  ...current,
                  screenshots: [
                    ...current.screenshots,
                    {
                      key: newKey(),
                      src: "",
                      preview: "",
                      width: 0,
                      height: 0,
                      alt: "",
                      caption: "",
                    },
                  ],
                }))
              }
            >
              Gambar
            </AddButton>
          </div>

          {state.screenshots.length === 0 ? (
            <p className={hintClass}>
              Belum ada gambar. Bagian tangkapan layar disembunyikan di halaman
              publik.
            </p>
          ) : (
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {state.screenshots.map((shot, index) => {
                const source = shot.preview || shot.src;
                return (
                  <div
                    key={shot.key}
                    className="rounded-md border border-line bg-paper p-3"
                  >
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
                        Gambar {String(index + 1).padStart(2, "0")}
                      </p>
                      <RemoveButton
                        label={`Hapus gambar ${index + 1}`}
                        onClick={() =>
                          setState((current) => ({
                            ...current,
                            screenshots: current.screenshots.filter(
                              (item) => item.key !== shot.key,
                            ),
                          }))
                        }
                      />
                    </div>

                    {source ? (
                      <img
                        src={source}
                        alt={shot.alt || "Pratinjau tangkapan layar"}
                        className="h-36 w-full rounded border border-line object-cover"
                      />
                    ) : (
                      <div className="flex h-36 items-center justify-center rounded border border-dashed border-line-2 text-xs text-muted">
                        Belum ada gambar
                      </div>
                    )}

                    <div className="mt-3">
                      <input
                        type="file"
                        name={`shot_file_${shot.key}`}
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(event) =>
                          void pickShotFile(
                            shot.key,
                            event.target.files?.[0],
                          )
                        }
                        className="block w-full text-xs text-muted file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-surface-2 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-ink-2 hover:file:text-ink"
                      />
                      {shot.width > 0 && shot.height > 0 ? (
                        <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
                          {shot.width} × {shot.height}
                        </p>
                      ) : err(`screenshots.${index}.width`) ? (
                        <p className={errorClass}>
                          {err(`screenshots.${index}.width`)}
                        </p>
                      ) : null}
                    </div>

                    <Field
                      label="Alt text"
                      htmlFor={`shot-alt-${shot.key}`}
                      required
                      error={err(`screenshots.${index}.alt`)}
                      className="mt-3"
                    >
                      <input
                        id={`shot-alt-${shot.key}`}
                        value={shot.alt}
                        onChange={(event) =>
                          updateShot(shot.key, { alt: event.target.value })
                        }
                        className={inputClass}
                        placeholder="Dialog pembuka dengan teks Indonesia."
                      />
                    </Field>

                    <Field
                      label="Caption"
                      htmlFor={`shot-caption-${shot.key}`}
                      error={err(`screenshots.${index}.caption`)}
                      className="mt-3"
                    >
                      <input
                        id={`shot-caption-${shot.key}`}
                        value={shot.caption}
                        onChange={(event) =>
                          updateShot(shot.key, { caption: event.target.value })
                        }
                        className={inputClass}
                        placeholder="Dialog pembuka, bab 1"
                      />
                    </Field>
                  </div>
                );
              })}
            </div>
          )}
          {err("screenshots") ? (
            <p className={errorClass}>{err("screenshots")}</p>
          ) : null}
        </Section>

        <Section
          title="Rilis & tautan"
          meta="05"
          description="Satu rilis bisa punya beberapa mirror. Hanya tautan yang sudah kamu cek sendiri yang boleh ditandai terverifikasi."
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted">
              Tautan asli penulis saja, bukan berkas patch atau ROM.
            </p>
            <AddButton
              onClick={() =>
                setState((current) => ({
                  ...current,
                  releases: [...current.releases, emptyRelease(today)],
                }))
              }
            >
              Rilis
            </AddButton>
          </div>

          {state.releases.length === 0 ? (
            <p className={hintClass}>
              Belum ada rilis. Entri tanpa rilis tetap bisa disimpan.
            </p>
          ) : (
            <div className="mt-3 space-y-5">
              {state.releases.map((release, index) => (
                <div
                  key={index}
                  className="rounded-md border border-line bg-paper p-4"
                >
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
                      Rilis {String(index + 1).padStart(2, "0")}
                    </p>
                    <RemoveButton
                      label={`Hapus rilis ${index + 1}`}
                      onClick={() =>
                        setState((current) => ({
                          ...current,
                          releases: current.releases.filter(
                            (_, releaseIndex) => releaseIndex !== index,
                          ),
                        }))
                      }
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Field
                      label="Versi"
                      htmlFor={`release-version-${index}`}
                      required
                      error={err(`releases.${index}.version`)}
                    >
                      <input
                        id={`release-version-${index}`}
                        value={release.version}
                        onChange={(event) =>
                          updateRelease(index, { version: event.target.value })
                        }
                        className={inputClass}
                        placeholder="v0.1"
                      />
                    </Field>
                    <Field
                      label="Tanggal"
                      htmlFor={`release-date-${index}`}
                      required
                      error={err(`releases.${index}.releasedAt`)}
                    >
                      <input
                        id={`release-date-${index}`}
                        type="date"
                        value={release.releasedAt}
                        onChange={(event) =>
                          updateRelease(index, {
                            releasedAt: event.target.value,
                          })
                        }
                        className={inputClass}
                      />
                    </Field>
                    <Field
                      label="Format"
                      htmlFor={`release-format-${index}`}
                      required
                      error={err(`releases.${index}.format`)}
                    >
                      <select
                        id={`release-format-${index}`}
                        value={release.format}
                        onChange={(event) =>
                          updateRelease(index, {
                            format: event.target
                              .value as ReleaseDraft["format"],
                          })
                        }
                        className={selectClass}
                      >
                        {formatOptions.map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field
                      label="Ukuran (byte)"
                      htmlFor={`release-size-${index}`}
                      error={err(`releases.${index}.filesizeBytes`)}
                    >
                      <input
                        id={`release-size-${index}`}
                        inputMode="numeric"
                        value={release.filesize}
                        onChange={(event) =>
                          updateRelease(index, { filesize: event.target.value })
                        }
                        className={inputClass}
                        placeholder="234387"
                      />
                    </Field>
                    <Field
                      label="Region ROM"
                      htmlFor={`release-region-${index}`}
                      required
                      error={err(`releases.${index}.baseRomRegion`)}
                    >
                      <input
                        id={`release-region-${index}`}
                        value={release.baseRomRegion}
                        onChange={(event) =>
                          updateRelease(index, {
                            baseRomRegion: event.target.value,
                          })
                        }
                        className={inputClass}
                        placeholder="USA"
                      />
                    </Field>
                    <Field
                      label="SHA-1 ROM"
                      htmlFor={`release-sha1-${index}`}
                      error={err(`releases.${index}.baseRomSha1`)}
                      hint="40 karakter hex, huruf besar."
                      className="sm:col-span-2 lg:col-span-3"
                    >
                      <input
                        id={`release-sha1-${index}`}
                        value={release.baseRomSha1}
                        onChange={(event) =>
                          updateRelease(index, {
                            baseRomSha1: event.target.value,
                          })
                        }
                        className={`${inputClass} font-mono text-xs`}
                        placeholder="3FA7E703D48E070D9C762C2404E91A566A50166E"
                      />
                    </Field>
                  </div>

                  <Field
                    label="Ringkasan rilis"
                    htmlFor={`release-summary-${index}`}
                    error={err(`releases.${index}.summary`)}
                    className="mt-4"
                  >
                    <input
                      id={`release-summary-${index}`}
                      value={release.summary}
                      onChange={(event) =>
                        updateRelease(index, { summary: event.target.value })
                      }
                      className={inputClass}
                    />
                  </Field>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <Field
                      label="Catatan perubahan"
                      htmlFor={`release-notes-${index}`}
                      error={err(`releases.${index}.notes`)}
                      hint="Satu poin per baris."
                    >
                      <textarea
                        id={`release-notes-${index}`}
                        value={release.notes}
                        onChange={(event) =>
                          updateRelease(index, { notes: event.target.value })
                        }
                        className={textareaClass}
                      />
                    </Field>
                    <Field
                      label="Perlu disiapkan"
                      htmlFor={`release-req-${index}`}
                      error={err(`releases.${index}.requirements`)}
                      hint="Satu kebutuhan per baris."
                    >
                      <textarea
                        id={`release-req-${index}`}
                        value={release.requirements}
                        onChange={(event) =>
                          updateRelease(index, {
                            requirements: event.target.value,
                          })
                        }
                        className={textareaClass}
                      />
                    </Field>
                  </div>

                  <div className="mt-4 rounded-md border border-line bg-surface p-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
                      Petunjuk pemasangan
                    </p>
                    <div className="mt-3 grid gap-4 sm:grid-cols-3">
                      <Field
                        label="Tool"
                        htmlFor={`release-tool-${index}`}
                        error={err(`releases.${index}.install.tool`)}
                      >
                        <input
                          id={`release-tool-${index}`}
                          value={release.install.tool}
                          onChange={(event) =>
                            updateInstall(index, { tool: event.target.value })
                          }
                          className={inputClass}
                          placeholder="Flips"
                        />
                      </Field>
                      <Field
                        label="Langkah"
                        htmlFor={`release-steps-${index}`}
                        error={err(`releases.${index}.install.steps`)}
                        hint="Satu langkah per baris."
                        className="sm:col-span-2"
                      >
                        <textarea
                          id={`release-steps-${index}`}
                          value={release.install.steps}
                          onChange={(event) =>
                            updateInstall(index, { steps: event.target.value })
                          }
                          className={`${textareaClass} min-h-20`}
                        />
                      </Field>
                    </div>
                    <Field
                      label="Catatan pemasangan"
                      htmlFor={`release-install-notes-${index}`}
                      error={err(`releases.${index}.install.notes`)}
                      hint="Satu catatan per baris."
                      className="mt-4"
                    >
                      <textarea
                        id={`release-install-notes-${index}`}
                        value={release.install.notes}
                        onChange={(event) =>
                          updateInstall(index, { notes: event.target.value })
                        }
                        className={`${textareaClass} min-h-16`}
                      />
                    </Field>
                  </div>

                  <div className="mt-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-[12px] font-medium text-ink-2">
                        Tautan unduh
                      </p>
                      <AddButton
                        onClick={() =>
                          updateRelease(index, {
                            links: [
                              ...release.links,
                              { label: "", url: "", verified: false },
                            ],
                          })
                        }
                      >
                        Tautan
                      </AddButton>
                    </div>
                    {release.links.length === 0 ? (
                      <p className={hintClass}>
                        Belum ada tautan. Rilis tetap tampil tanpa tombol unduh.
                      </p>
                    ) : (
                      <div className="mt-2 space-y-2">
                        {release.links.map((link, linkIndex) => (
                          <div
                            key={linkIndex}
                            className="grid gap-2 sm:grid-cols-[160px_1fr_auto_auto]"
                          >
                            <div>
                              <input
                                value={link.label}
                                onChange={(event) =>
                                  updateLink(index, linkIndex, {
                                    label: event.target.value,
                                  })
                                }
                                className={inputClass}
                                placeholder="Unduh v0.1"
                                aria-label={`Label tautan ${linkIndex + 1}`}
                              />
                              {err(
                                `releases.${index}.links.${linkIndex}.label`,
                              ) ? (
                                <p className={errorClass}>
                                  {err(
                                    `releases.${index}.links.${linkIndex}.label`,
                                  )}
                                </p>
                              ) : null}
                            </div>
                            <div>
                              <input
                                value={link.url}
                                onChange={(event) =>
                                  updateLink(index, linkIndex, {
                                    url: event.target.value,
                                  })
                                }
                                className={`${inputClass} font-mono text-xs`}
                                placeholder="https://…"
                                aria-label={`URL tautan ${linkIndex + 1}`}
                              />
                              {err(
                                `releases.${index}.links.${linkIndex}.url`,
                              ) ? (
                                <p className={errorClass}>
                                  {err(
                                    `releases.${index}.links.${linkIndex}.url`,
                                  )}
                                </p>
                              ) : null}
                            </div>
                            <label className="flex h-10 items-center gap-1.5 rounded-md border border-line px-2.5 text-[11px] text-muted">
                              <input
                                type="checkbox"
                                checked={link.verified}
                                onChange={(event) =>
                                  updateLink(index, linkIndex, {
                                    verified: event.target.checked,
                                  })
                                }
                                className="size-3.5 accent-[#cabaff]"
                              />
                              Terverifikasi
                            </label>
                            <RemoveButton
                              label={`Hapus tautan ${linkIndex + 1}`}
                              onClick={() =>
                                updateRelease(index, {
                                  links: release.links.filter(
                                    (_, itemIndex) =>
                                      itemIndex !== linkIndex,
                                  ),
                                })
                              }
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Section>

        <Section title="Riwayat" meta="06">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted">
              Catatan singkat perubahan atau tonggak proyek.
            </p>
            <AddButton
              onClick={() =>
                setState((current) => ({
                  ...current,
                  updates: [
                    ...current.updates,
                    { date: today, title: "", body: "" },
                  ],
                }))
              }
            >
              Riwayat
            </AddButton>
          </div>

          {state.updates.length === 0 ? (
            <p className={hintClass}>
              Belum ada riwayat. Bagian ini opsional.
            </p>
          ) : (
            <div className="mt-3 space-y-3">
              {state.updates.map((item, index) => (
                <div
                  key={index}
                  className="grid gap-3 rounded-md border border-line bg-paper p-3 sm:grid-cols-[140px_1fr_auto]"
                >
                  <div>
                    <input
                      type="date"
                      value={item.date}
                      onChange={(event) =>
                        updateUpdate(index, { date: event.target.value })
                      }
                      className={inputClass}
                      aria-label={`Tanggal riwayat ${index + 1}`}
                    />
                    {err(`updates.${index}.date`) ? (
                      <p className={errorClass}>
                        {err(`updates.${index}.date`)}
                      </p>
                    ) : null}
                  </div>
                  <div className="space-y-2">
                    <input
                      value={item.title}
                      onChange={(event) =>
                        updateUpdate(index, { title: event.target.value })
                      }
                      className={inputClass}
                      placeholder="Rilis v0.1"
                      aria-label={`Judul riwayat ${index + 1}`}
                    />
                    {err(`updates.${index}.title`) ? (
                      <p className={errorClass}>
                        {err(`updates.${index}.title`)}
                      </p>
                    ) : null}
                    <textarea
                      value={item.body}
                      onChange={(event) =>
                        updateUpdate(index, { body: event.target.value })
                      }
                      className={`${textareaClass} min-h-16`}
                      placeholder="Ringkasan perubahan."
                      aria-label={`Isi riwayat ${index + 1}`}
                    />
                  </div>
                  <RemoveButton
                    label={`Hapus riwayat ${index + 1}`}
                    onClick={() =>
                      setState((current) => ({
                        ...current,
                        updates: current.updates.filter(
                          (_, itemIndex) => itemIndex !== index,
                        ),
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          )}
        </Section>
      </div>

      <div className="sticky bottom-0 z-20 mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line bg-paper/95 py-3 backdrop-blur">
        <p className="text-xs text-muted">
          {project
            ? "Menyimpan akan mengganti rilis dan riwayat entri ini."
            : "Entri baru langsung tayang di katalog publik."}
        </p>
        <div className="flex items-center gap-2">
          <Link
            href="/admin"
            className="inline-flex h-10 items-center rounded-md border border-line px-4 text-sm text-ink-2 transition-colors hover:border-line-2 hover:text-ink"
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={pending}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-4 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-deep active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FloppyDisk size={15} weight="bold" aria-hidden />
            {pending ? "Menyimpan…" : "Simpan entri"}
          </button>
        </div>
      </div>
    </form>
  );
}
