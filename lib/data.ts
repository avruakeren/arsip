import { seedProjects } from "@/content/projects";
import { getSupabaseClient } from "./supabase/client";
import type { Project } from "./types";

type ProjectsFullRow = { doc: Project };

let hasWarned = false;

/**
 * Sumber data katalog.
 * - Env Supabase kosong  -> seed lokal di content/projects.ts
 * - Env Supabase terisi  -> view public.projects_full
 * - Query gagal          -> fallback ke seed, sekali per proses
 */
export async function loadProjects(): Promise<Project[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return seedProjects;

  try {
    const { data, error } = await supabase
      .from("projects_full")
      .select("doc");

    if (error) throw error;

    const rows = (data ?? []) as ProjectsFullRow[];
    const list = rows
      .map((row) => row.doc)
      .filter((doc): doc is Project => Boolean(doc?.slug));

    return list.length > 0 ? list : seedProjects;
  } catch (error) {
    if (!hasWarned) {
      hasWarned = true;
      console.warn(
        "[arsip-patch] Supabase tidak bisa dibaca. Memakai seed lokal.",
        error,
      );
    }
    return seedProjects;
  }
}

export async function loadProject(slug: string): Promise<Project | undefined> {
  const list = await loadProjects();
  return list.find((project) => project.slug === slug);
}
