import { createHash } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { cookies } from "next/headers";
import { seedProjects } from "@/content/projects";
import { teams as seedTeams } from "@/content/teams";
import { getSupabaseEnv } from "@/lib/supabase/env";
import type { Project, Team } from "@/lib/types";

/**
 * Mode lokal: panel admin tanpa Supabase, hanya untuk PC pengelola.
 * Aktif kalau ADMIN_LOCAL=1 dan Supabase belum lengkap (anon key kosong),
 * jadi mengisi anon key otomatis beralih ke mode Supabase.
 *
 * Data tersimpan di content/local-db.json (ikut ter-commit), screenshot di
 * public/tangkapan/. Halaman publik membaca file ini lewat lib/data.ts.
 */

export const LOCAL_COOKIE = "arsip_admin_local";

const STORE_PATH = path.join(process.cwd(), "content", "local-db.json");
const PUBLIC_DIR = path.join(process.cwd(), "public");

export type LocalStore = {
  projects: Project[];
  teams: Team[];
};

export function isLocalAdminMode(): boolean {
  if (process.env.ADMIN_LOCAL !== "1") return false;
  return !getSupabaseEnv();
}

function expectedToken(): string | null {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return null;
  return createHash("sha256").update(password).digest("hex");
}

export async function setLocalAdminCookie() {
  const token = expectedToken();
  const cookieStore = await cookies();
  if (token) {
    cookieStore.set(LOCAL_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }
}

export async function clearLocalAdminCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(LOCAL_COOKIE);
}

export async function isLocalAdminAuthed(): Promise<boolean> {
  const token = expectedToken();
  if (!token) return false;
  const cookieStore = await cookies();
  return cookieStore.get(LOCAL_COOKIE)?.value === token;
}

export async function readLocalStore(): Promise<LocalStore | null> {
  try {
    const raw = await readFile(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalStore>;
    if (!Array.isArray(parsed.projects) || !Array.isArray(parsed.teams)) {
      return null;
    }
    return { projects: parsed.projects, teams: parsed.teams };
  } catch {
    return null;
  }
}

export async function writeLocalStore(store: LocalStore): Promise<void> {
  await mkdir(path.dirname(STORE_PATH), { recursive: true });
  await writeFile(STORE_PATH, `${JSON.stringify(store, null, 2)}\n`, "utf8");
}

/** Store efektif untuk admin: file lokal kalau ada, selain itu seed. */
export async function ensureLocalStore(): Promise<LocalStore> {
  const existing = await readLocalStore();
  if (existing) return existing;
  return { projects: [...seedProjects], teams: [...seedTeams] };
}

export function localProjects(store: LocalStore | null): Project[] {
  return store && store.projects.length > 0 ? store.projects : seedProjects;
}

export function localTeams(store: LocalStore | null): Team[] {
  const bySlug = new Map(seedTeams.map((team) => [team.slug, team]));
  for (const team of store?.teams ?? []) {
    if (team?.slug) bySlug.set(team.slug, team);
  }
  return [...bySlug.values()];
}

export async function upsertLocalProject(
  project: Project,
  team?: Team,
): Promise<LocalStore> {
  const store = await ensureLocalStore();
  const index = store.projects.findIndex((item) => item.slug === project.slug);
  if (index >= 0) {
    store.projects[index] = project;
  } else {
    store.projects.push(project);
  }

  if (team) {
    const teamIndex = store.teams.findIndex((item) => item.slug === team.slug);
    if (teamIndex >= 0) {
      store.teams[teamIndex] = team;
    } else {
      store.teams.push(team);
    }
  }

  await writeLocalStore(store);
  return store;
}

export async function removeLocalProject(slug: string): Promise<LocalStore> {
  const store = await ensureLocalStore();
  store.projects = store.projects.filter((item) => item.slug !== slug);
  await writeLocalStore(store);
  return store;
}

/** Simpan berkas screenshot ke public/tangkapan/<slug>/. Mengembalikan src publik. */
export async function saveLocalScreenshot(
  slug: string,
  file: File,
): Promise<string> {
  const extension =
    file.type === "image/jpeg"
      ? "jpg"
      : file.type === "image/png"
        ? "png"
        : "webp";
  const filename = `${Date.now()}-${crypto.randomUUID()}.${extension}`;
  const dir = path.join(PUBLIC_DIR, "tangkapan", slug);
  await mkdir(dir, { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(dir, filename), buffer);
  return `/tangkapan/${slug}/${filename}`;
}

/** Hapus berkas lokal untuk src bentuk /tangkapan/... (tidak menyentuh URL jauh). */
export async function removeLocalScreenshot(src: string): Promise<void> {
  if (!src.startsWith("/tangkapan/")) return;
  const target = path.join(PUBLIC_DIR, src.replace(/^\//, ""));
  if (!target.startsWith(PUBLIC_DIR)) return;
  try {
    await unlink(target);
  } catch {
    // Berkas mungkin sudah hilang; abaikan.
  }
}

export function nextCatalogNoFrom(projects: Project[]): string {
  const numbers = projects
    .map((project) => Number.parseInt(project.catalogNo.replace(/\D/g, ""), 10))
    .filter((value) => Number.isFinite(value));
  const next = (numbers.length ? Math.max(...numbers) : 0) + 1;
  return `AP-${String(next).padStart(3, "0")}`;
}
