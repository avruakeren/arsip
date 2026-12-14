"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { platforms } from "@/content/platforms";
import { hostFromUrl } from "@/lib/format";
import type { Project, Team } from "@/lib/types";
import { projectInputSchema, type ProjectInput } from "@/lib/admin/schema";
import {
  fieldErrorsFrom,
  MAX_SCREENSHOT_BYTES,
  SCREENSHOT_TYPES,
  slugify,
  type SaveState,
} from "@/lib/admin/shared";
import {
  clearLocalAdminCookie,
  ensureLocalStore,
  isLocalAdminAuthed,
  localProjects,
  localTeams,
  removeLocalProject,
  removeLocalScreenshot,
  saveLocalScreenshot,
  setLocalAdminCookie,
  upsertLocalProject,
} from "@/lib/admin/local-store";

const EXT_BY_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function asFile(value: FormDataEntryValue | null): File | null {
  if (
    typeof value === "object" &&
    value !== null &&
    "size" in value &&
    "type" in value &&
    "arrayBuffer" in value
  ) {
    return value as File;
  }
  return null;
}

async function requireLocal(): Promise<string | null> {
  if (await isLocalAdminAuthed()) return null;
  return "Sesi lokal berakhir. Masuk ulang sebelum menyimpan.";
}

export async function signInLocalAction(
  _previous: SaveState,
  formData: FormData,
): Promise<SaveState> {
  const password = String(formData.get("password") ?? "");

  if (!process.env.ADMIN_PASSWORD) {
    return {
      status: "error",
      message:
        "ADMIN_PASSWORD belum diatur di .env.local. Tambahkan password admin lokal dulu.",
    };
  }

  if (!password || password !== process.env.ADMIN_PASSWORD) {
    return { status: "error", message: "Password salah." };
  }

  await setLocalAdminCookie();
  redirect("/admin");
}

export async function signOutLocalAction() {
  await clearLocalAdminCookie();
  redirect("/masuk");
}

function buildProject(
  input: ProjectInput,
  shots: Project["screenshots"],
  teamSlug: string,
  today: string,
): Project {
  return {
    slug: input.slug,
    catalogNo: input.catalogNo,
    titleEn: input.titleEn,
    titleJp: input.titleJp,
    platform: input.platform,
    teamSlug,
    developer: input.developer,
    publisher: input.publisher,
    year: input.year,
    genres: input.genres,
    status: input.status,
    progressPct: input.progressPct,
    progressNote: input.progressNote,
    dialogue: input.dialogue ?? undefined,
    summary: input.summary,
    description: input.description,
    screenshots: shots,
    coverage: input.coverage.map((item) => ({
      label: item.label,
      pct: item.pct,
      note: item.note,
    })),
    featured: input.featured,
    isSample: input.isSample,
    updatedAt: today,
    releases: input.releases.map((release) => {
      const steps = release.install?.steps.filter(Boolean) ?? [];
      const notes = release.install?.notes?.filter(Boolean) ?? [];
      const hasInstall = Boolean(
        release.install?.tool || steps.length > 0 || notes.length > 0,
      );
      return {
        version: release.version,
        releasedAt: release.releasedAt,
        format: release.format,
        filesizeBytes: release.filesizeBytes,
        baseRomRegion: release.baseRomRegion,
        baseRomSha1: release.baseRomSha1,
        summary: release.summary,
        notes: release.notes.filter(Boolean),
        requirements: release.requirements.filter(Boolean),
        install: hasInstall
          ? { tool: release.install?.tool, steps, notes }
          : undefined,
        links: release.links.map((link) => ({
          label: link.label,
          url: link.url,
          host: link.url ? hostFromUrl(link.url) : "—",
          verified: link.url ? link.verified : false,
        })),
      };
    }),
    updates: input.updates
      .filter((update) => update.title)
      .map((update) => ({
        date: update.date,
        title: update.title,
        body: update.body,
      })),
  };
}

export async function saveProjectLocalAction(
  _previous: SaveState,
  formData: FormData,
): Promise<SaveState> {
  const authError = await requireLocal();
  if (authError) return { status: "error", message: authError };

  const originalSlug = String(formData.get("originalSlug") ?? "").trim();
  const raw = formData.get("payload");
  if (typeof raw !== "string" || raw.length === 0) {
    return { status: "error", message: "Formulir kosong. Muat ulang halaman." };
  }

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return { status: "error", message: "Data formulir tidak terbaca." };
  }

  const parsed = projectInputSchema.safeParse(json);
  if (!parsed.success) {
    return {
      status: "error",
      message: "Masih ada isian yang perlu diperbaiki.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }

  const input = parsed.data;

  if (!platforms.some((platform) => platform.slug === input.platform)) {
    return {
      status: "error",
      message: `Platform "${input.platform}" tidak dikenal.`,
      fieldErrors: { platform: "Platform tidak dikenal." },
    };
  }

  if (originalSlug && originalSlug !== input.slug) {
    return {
      status: "error",
      message: "Slug tidak boleh diubah setelah entri dibuat.",
      fieldErrors: { slug: "Slug dikunci saat mengedit." },
    };
  }

  const store = await ensureLocalStore();
  const existingProjects = localProjects(store);
  const existingTeams = localTeams(store);

  const duplicateCatalog = existingProjects.find(
    (project) =>
      project.catalogNo === input.catalogNo && project.slug !== input.slug,
  );
  if (duplicateCatalog) {
    return {
      status: "error",
      message: `Nomor katalog sudah dipakai "${duplicateCatalog.titleEn}".`,
      fieldErrors: { catalogNo: "Nomor katalog sudah dipakai entri lain." },
    };
  }

  // Tim: slug dari form, atau dibuat dari nama tim baru.
  let teamSlug = input.teamSlug.trim();
  let teamToSave: Team | undefined;
  if (!teamSlug && input.teamName) {
    teamSlug = slugify(input.teamName);
  }
  if (teamSlug) {
    const known = existingTeams.find((team) => team.slug === teamSlug);
    if (!known) {
      if (!input.teamName) {
        return {
          status: "error",
          message: `Tim "${teamSlug}" belum ada. Pilih tim lain atau isi nama tim baru.`,
          fieldErrors: { teamSlug: "Tim belum ada." },
        };
      }
      teamToSave = {
        slug: teamSlug,
        name: input.teamName,
        description: "",
        links: [],
      };
    }
  }

  // Screenshot: berkas baru ditulis ke public/tangkapan/<slug>/.
  const shots: NonNullable<Project["screenshots"]> = [];
  for (const [index, shot] of input.screenshots.entries()) {
    let src = shot.src.trim();
    const file = asFile(formData.get(`shot_file_${shot.key}`));

    if (file && file.size > 0) {
      if (
        !SCREENSHOT_TYPES.includes(
          file.type as (typeof SCREENSHOT_TYPES)[number],
        )
      ) {
        return {
          status: "error",
          message: `Gambar ${index + 1}: format harus JPG, PNG, atau WebP.`,
          fieldErrors: { screenshots: "Format gambar tidak didukung." },
        };
      }
      if (file.size > MAX_SCREENSHOT_BYTES) {
        return {
          status: "error",
          message: `Gambar ${index + 1}: ukuran maksimal 5 MB.`,
          fieldErrors: { screenshots: "Ukuran gambar melebihi 5 MB." },
        };
      }
      if (!EXT_BY_TYPE[file.type]) {
        return {
          status: "error",
          message: `Gambar ${index + 1}: format tidak dikenal.`,
        };
      }
      src = await saveLocalScreenshot(input.slug, file);
    }

    if (!src) {
      return {
        status: "error",
        message: `Gambar ${index + 1}: pilih berkas atau hapus kartunya.`,
        fieldErrors: { screenshots: "Ada gambar tanpa berkas." },
      };
    }

    shots.push({
      src,
      width: shot.width,
      height: shot.height,
      alt: shot.alt,
      caption: shot.caption,
    });
  }

  const today = new Date().toISOString().slice(0, 10);
  const project = buildProject(input, shots, teamSlug, today);

  try {
    await upsertLocalProject(project, teamToSave);
  } catch (error) {
    return {
      status: "error",
      message: `Gagal menulis ke content/local-db.json: ${
        error instanceof Error ? error.message : "tidak diketahui"
      }`,
    };
  }

  revalidatePath("/", "layout");
  redirect(`/admin?tersimpan=${encodeURIComponent(project.slug)}`);
}

export async function deleteProjectLocalAction(
  _previous: SaveState,
  formData: FormData,
): Promise<SaveState> {
  const authError = await requireLocal();
  if (authError) return { status: "error", message: authError };

  const slug = String(formData.get("slug") ?? "").trim();
  if (!slug) return { status: "error", message: "Slug tidak valid." };

  const store = await ensureLocalStore();
  const target = localProjects(store).find((project) => project.slug === slug);

  await removeLocalProject(slug);

  for (const shot of target?.screenshots ?? []) {
    await removeLocalScreenshot(shot.src);
  }

  revalidatePath("/", "layout");
  redirect("/admin?dihapus=1");
}
