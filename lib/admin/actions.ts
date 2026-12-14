"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { platforms } from "@/content/platforms";
import { teams as seedTeams } from "@/content/teams";
import { hostFromUrl } from "@/lib/format";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { InstallGuide, ProjectScreenshot } from "@/lib/types";
import {
  projectInputSchema,
  type ProjectInput,
} from "@/lib/admin/schema";
import {
  fieldErrorsFrom,
  MAX_SCREENSHOT_BYTES,
  SCREENSHOT_TYPES,
  type SaveState,
} from "@/lib/admin/shared";
import { isLocalAdminMode } from "@/lib/admin/local-store";
import {
  deleteProjectLocalAction,
  saveProjectLocalAction,
  signInLocalAction,
  signOutLocalAction,
} from "@/lib/admin/local-actions";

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

async function requireWritableClient() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      supabase: null,
      error:
        "Supabase belum dikonfigurasi. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY dulu.",
    };
  }
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    return {
      supabase: null,
      error: "Sesi berakhir. Masuk ulang sebelum menyimpan.",
    };
  }
  return { supabase, error: null };
}

async function resolvePlatformId(
  supabase: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>,
  slug: string,
): Promise<{ id: number | null; error: string | null }> {
  const { data } = await supabase
    .from("platforms")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();

  if (data?.id) return { id: data.id as number, error: null };

  const definition = platforms.find((platform) => platform.slug === slug);
  if (!definition) {
    return { id: null, error: `Platform "${slug}" tidak dikenal.` };
  }

  const { data: inserted, error } = await supabase
    .from("platforms")
    .upsert(
      {
        slug: definition.slug,
        name: definition.name,
        short: definition.short,
        family: definition.family,
        default_format: definition.defaultFormat,
      },
      { onConflict: "slug" },
    )
    .select("id")
    .single();

  if (error || !inserted) {
    return {
      id: null,
      error: `Gagal menyiapkan platform: ${error?.message ?? "tidak diketahui"}`,
    };
  }
  return { id: inserted.id as number, error: null };
}

async function resolveTeamId(
  supabase: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>,
  teamSlug: string,
  teamName?: string,
): Promise<{ id: number | null; error: string | null }> {
  if (!teamSlug) return { id: null, error: null };

  const { data } = await supabase
    .from("teams")
    .select("id")
    .eq("slug", teamSlug)
    .maybeSingle();

  if (data?.id) return { id: data.id as number, error: null };

  const name = teamName?.trim() || seedTeams.find((team) => team.slug === teamSlug)?.name;
  if (!name) {
    return {
      id: null,
      error: `Tim "${teamSlug}" belum ada. Pilih tim lain atau isi nama tim baru.`,
    };
  }

  const { data: inserted, error } = await supabase
    .from("teams")
    .insert({ slug: teamSlug, name, description: "" })
    .select("id")
    .single();

  if (error || !inserted) {
    return {
      id: null,
      error: `Gagal membuat tim: ${error?.message ?? "tidak diketahui"}`,
    };
  }
  return { id: inserted.id as number, error: null };
}

async function uploadScreenshots(
  supabase: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>,
  project: ProjectInput,
  formData: FormData,
): Promise<{ shots: ProjectScreenshot[]; error: string | null }> {
  const shots: ProjectScreenshot[] = [];

  for (const [index, shot] of project.screenshots.entries()) {
    let src = shot.src.trim();
    const file = asFile(formData.get(`shot_file_${shot.key}`));

    if (file && file.size > 0) {
      if (!SCREENSHOT_TYPES.includes(file.type as (typeof SCREENSHOT_TYPES)[number])) {
        return {
          shots: [],
          error: `Gambar ${index + 1}: format harus JPG, PNG, atau WebP.`,
        };
      }
      if (file.size > MAX_SCREENSHOT_BYTES) {
        return {
          shots: [],
          error: `Gambar ${index + 1}: ukuran maksimal 5 MB.`,
        };
      }

      const extension = EXT_BY_TYPE[file.type] ?? "webp";
      const path = `${project.slug}/${Date.now()}-${crypto.randomUUID()}.${extension}`;
      const { error } = await supabase.storage
        .from("screenshots")
        .upload(path, file, {
          contentType: file.type,
          cacheControl: "31536000",
          upsert: false,
        });

      if (error) {
        return {
          shots: [],
          error: `Unggah gambar ${index + 1} gagal: ${error.message}. Pastikan bucket "screenshots" sudah dibuat.`,
        };
      }

      src = supabase.storage.from("screenshots").getPublicUrl(path).data
        .publicUrl;
    }

    if (!src) {
      return {
        shots: [],
        error: `Gambar ${index + 1}: pilih berkas atau hapus kartunya.`,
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

  return { shots, error: null };
}

function installOrDefault(
  install: ProjectInput["releases"][number]["install"],
): InstallGuide | null {
  if (!install) return null;
  const steps = install.steps.filter(Boolean);
  const notes = (install.notes ?? []).filter(Boolean);
  if (!install.tool && steps.length === 0 && notes.length === 0) return null;
  return {
    tool: install.tool,
    steps,
    notes,
  };
}

export async function signInAction(
  _previous: SaveState,
  formData: FormData,
): Promise<SaveState> {
  if (isLocalAdminMode()) return signInLocalAction(_previous, formData);

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { status: "error", message: "Email dan password wajib diisi." };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      status: "error",
      message: "Supabase belum dikonfigurasi. Isi dua env Supabase dulu.",
    };
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return { status: "error", message: "Email atau password salah." };
  }

  redirect("/admin");
}

export async function signOutAction() {
  if (isLocalAdminMode()) return signOutLocalAction();

  const supabase = await createSupabaseServerClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect("/masuk");
}

export async function saveProjectAction(
  _previous: SaveState,
  formData: FormData,
): Promise<SaveState> {
  if (isLocalAdminMode()) return saveProjectLocalAction(_previous, formData);

  const { supabase, error: authError } = await requireWritableClient();
  if (!supabase) {
    return { status: "error", message: authError ?? "Tidak bisa menyimpan." };
  }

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

  const project = parsed.data;

  if (originalSlug && originalSlug !== project.slug) {
    return {
      status: "error",
      message: "Slug tidak boleh diubah setelah entri dibuat.",
      fieldErrors: { slug: "Slug dikunci saat mengedit." },
    };
  }

  const platform = await resolvePlatformId(supabase, project.platform);
  if (!platform.id) {
    return {
      status: "error",
      message: platform.error ?? "Platform tidak valid.",
      fieldErrors: { platform: platform.error ?? "Platform tidak valid." },
    };
  }

  const team = await resolveTeamId(supabase, project.teamSlug, project.teamName);
  if (team.error) {
    return {
      status: "error",
      message: team.error,
      fieldErrors: { teamSlug: team.error },
    };
  }

  const uploaded = await uploadScreenshots(supabase, project, formData);
  if (uploaded.error) {
    return {
      status: "error",
      message: uploaded.error,
      fieldErrors: { screenshots: uploaded.error },
    };
  }

  const row = {
    slug: project.slug,
    catalog_no: project.catalogNo,
    title_en: project.titleEn,
    title_jp: project.titleJp ?? null,
    platform_id: platform.id,
    team_id: team.id,
    developer: project.developer,
    publisher: project.publisher,
    release_year: project.year,
    genres: project.genres,
    status: project.status,
    progress_pct: project.progressPct ?? 0,
    progress_note: project.progressNote ?? null,
    dialogue_done: project.dialogue?.done ?? null,
    dialogue_total: project.dialogue?.total ?? null,
    dialogue_unit: project.dialogue?.unit ?? "baris",
    summary: project.summary,
    description: project.description,
    screenshots: uploaded.shots,
    coverage: project.coverage.map((item) => ({
      label: item.label,
      pct: item.pct,
      note: item.note,
    })),
    featured: project.featured,
    is_sample: project.isSample,
  };

  let projectId: number | null = null;

  if (originalSlug) {
    const { data: updated, error } = await supabase
      .from("projects")
      .update(row)
      .eq("slug", originalSlug)
      .select("id")
      .maybeSingle();

    if (error || !updated) {
      return {
        status: "error",
        message: projectErrorMessage(error?.message),
      };
    }
    projectId = updated.id as number;
  } else {
    const { data: inserted, error } = await supabase
      .from("projects")
      .insert(row)
      .select("id")
      .single();

    if (error || !inserted) {
      return {
        status: "error",
        message: projectErrorMessage(error?.message),
      };
    }
    projectId = inserted.id as number;
  }

  const { error: deleteReleasesError } = await supabase
    .from("releases")
    .delete()
    .eq("project_id", projectId);
  if (deleteReleasesError) {
    return {
      status: "error",
      message: `Gagal memperbarui rilis: ${deleteReleasesError.message}`,
    };
  }

  for (const release of project.releases) {
    const install = installOrDefault(release.install);
    const { data: savedRelease, error } = await supabase
      .from("releases")
      .insert({
        project_id: projectId,
        version: release.version,
        released_at: release.releasedAt,
        patch_format: release.format,
        filesize_bytes: release.filesizeBytes,
        base_rom_region: release.baseRomRegion,
        base_rom_sha1: release.baseRomSha1,
        summary: release.summary ?? null,
        notes: release.notes.filter(Boolean),
        requirements: release.requirements.filter(Boolean),
        install,
      })
      .select("id")
      .single();

    if (error || !savedRelease) {
      return {
        status: "error",
        message: `Gagal menyimpan rilis ${release.version}: ${
          error?.message ?? "tidak diketahui"
        }`,
      };
    }

    if (release.links.length > 0) {
      const links = release.links.map((link, index) => ({
        release_id: savedRelease.id,
        label: link.label,
        url: link.url,
        host: link.url ? hostFromUrl(link.url) : "—",
        verified: link.url ? link.verified : false,
        sort_order: index,
      }));
      const { error: linkError } = await supabase
        .from("release_links")
        .insert(links);
      if (linkError) {
        return {
          status: "error",
          message: `Gagal menyimpan tautan rilis ${release.version}: ${linkError.message}`,
        };
      }
    }
  }

  const { error: deleteUpdatesError } = await supabase
    .from("project_updates")
    .delete()
    .eq("project_id", projectId);
  if (deleteUpdatesError) {
    return {
      status: "error",
      message: `Gagal memperbarui riwayat: ${deleteUpdatesError.message}`,
    };
  }

  const updates = project.updates
    .filter((update) => update.title)
    .map((update) => ({
      project_id: projectId,
      date: update.date,
      title: update.title,
      body: update.body,
    }));

  if (updates.length > 0) {
    const { error } = await supabase.from("project_updates").insert(updates);
    if (error) {
      return {
        status: "error",
        message: `Gagal menyimpan riwayat: ${error.message}`,
      };
    }
  }

  revalidatePath("/", "layout");
  redirect(`/admin?tersimpan=${encodeURIComponent(project.slug)}`);
}

export async function deleteProjectAction(
  _previous: SaveState,
  formData: FormData,
): Promise<SaveState> {
  if (isLocalAdminMode())
    return deleteProjectLocalAction(_previous, formData);

  const { supabase, error: authError } = await requireWritableClient();
  if (!supabase) {
    return { status: "error", message: authError ?? "Tidak bisa menghapus." };
  }

  const slug = String(formData.get("slug") ?? "").trim();
  if (!slug) {
    return { status: "error", message: "Slug tidak valid." };
  }

  const { error } = await supabase.from("projects").delete().eq("slug", slug);
  if (error) {
    return { status: "error", message: `Gagal menghapus: ${error.message}` };
  }

  // Bersihkan gambar di Storage; kalau gagal, entri tetap terhapus.
  const { data: files } = await supabase.storage.from("screenshots").list(slug);
  if (files && files.length > 0) {
    await supabase.storage
      .from("screenshots")
      .remove(files.map((file) => `${slug}/${file.name}`));
  }

  revalidatePath("/", "layout");
  redirect("/admin?dihapus=1");
}

function projectErrorMessage(message?: string): string {
  if (!message) return "Gagal menyimpan entri.";
  if (message.includes("catalog_no")) {
    return "Nomor katalog sudah dipakai entri lain. Ganti nomornya.";
  }
  if (message.includes("projects_slug_key")) {
    return "Slug sudah dipakai entri lain. Ganti slug-nya.";
  }
  return `Gagal menyimpan: ${message}`;
}
