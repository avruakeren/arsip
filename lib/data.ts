import { seedProjects } from "@/content/projects";
import { teams as seedTeams } from "@/content/teams";
import { getSupabaseClient } from "./supabase/client";
import type { Project, Team } from "./types";

type ProjectsFullRow = { doc: Project };

let hasWarned = false;
let hasWarnedTeams = false;

/**
 * Sumber data katalog.
 * - Env Supabase lengkap -> view public.projects_full (database menang)
 * - Ada content/local-db.json (mode admin lokal) -> file lokal
 * - Selain itu -> seed di content/projects.ts
 */
async function localOrSeedProjects(): Promise<Project[]> {
  try {
    const { localProjects, readLocalStore } =
      await import("./admin/local-store");
    return localProjects(await readLocalStore());
  } catch {
    return seedProjects;
  }
}

async function localOrSeedTeams(): Promise<Team[]> {
  try {
    const { localTeams, readLocalStore } =
      await import("./admin/local-store");
    return localTeams(await readLocalStore());
  } catch {
    return seedTeams;
  }
}

export async function loadProjects(): Promise<Project[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return localOrSeedProjects();

  try {
    const { data, error } = await supabase
      .from("projects_full")
      .select("doc");

    if (error) throw error;

    const rows = (data ?? []) as ProjectsFullRow[];
    const list = rows
      .map((row) => row.doc)
      .filter((doc): doc is Project => Boolean(doc?.slug));

    return list.length > 0 ? list : localOrSeedProjects();
  } catch (error) {
    if (!hasWarned) {
      hasWarned = true;
      console.warn(
        "[arsip-patch] Supabase tidak bisa dibaca. Memakai data lokal.",
        error,
      );
    }
    return localOrSeedProjects();
  }
}

export async function loadProject(slug: string): Promise<Project | undefined> {
  const list = await loadProjects();
  return list.find((project) => project.slug === slug);
}

type TeamRow = {
  slug: string;
  name: string;
  description: string | null;
  members: string[] | null;
  links: { label: string; url: string }[] | null;
};

/**
 * Daftar tim untuk halaman publik.
 * - Env kosong  -> seed content/teams.ts
 * - Env terisi  -> baris public.teams, digabung dengan seed (database menang
 *   untuk slug yang sama) supaya tim lama tetap muncul sebelum seed.sql
 *   dijalankan, dan tim baru dari /admin langsung terlihat.
 */
export async function loadTeams(): Promise<Team[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return localOrSeedTeams();

  try {
    const { data, error } = await supabase
      .from("teams")
      .select("slug, name, description, members, links")
      .order("name");

    if (error) throw error;

    const rows = (data ?? []) as TeamRow[];
    if (rows.length === 0) return seedTeams;

    const bySlug = new Map(seedTeams.map((team) => [team.slug, team]));
    for (const row of rows) {
      if (!row.slug) continue;
      bySlug.set(row.slug, {
        slug: row.slug,
        name: row.name ?? row.slug,
        description: row.description ?? "",
        members: row.members ?? undefined,
        links: Array.isArray(row.links)
          ? row.links.filter(
              (link) =>
                link &&
                typeof link.label === "string" &&
                typeof link.url === "string",
            )
          : [],
      });
    }

    return [...bySlug.values()];
  } catch (error) {
    if (!hasWarnedTeams) {
      hasWarnedTeams = true;
      console.warn(
        "[arsip-patch] Tabel tim tidak bisa dibaca. Memakai data lokal.",
        error,
      );
    }
    return localOrSeedTeams();
  }
}
