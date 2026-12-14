import { teams as seedTeams } from "@/content/teams";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AdminTeamOption } from "@/lib/admin/shared";
import type { Project, ProjectStatus } from "@/lib/types";

export type AdminSession =
  | { status: "unconfigured"; supabase: null; user: null }
  | { status: "signed-out"; supabase: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>; user: null }
  | { status: "ready"; supabase: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>; user: { id: string; email?: string } };

export async function getAdminSession(): Promise<AdminSession> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { status: "unconfigured", supabase: null, user: null };

  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    return { status: "signed-out", supabase, user: null };
  }

  return {
    status: "ready",
    supabase,
    user: { id: data.user.id, email: data.user.email ?? undefined },
  };
}

export async function getAdminUser() {
  const session = await getAdminSession();
  if (session.status !== "ready") return null;
  return session.user;
}

export type AdminProjectRow = {
  slug: string;
  catalog_no: string;
  title_en: string;
  status: ProjectStatus;
  updated_at: string;
  is_sample: boolean;
};

export async function listAdminProjects(): Promise<{
  projects: AdminProjectRow[];
  error: string | null;
}> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { projects: [], error: "unconfigured" };

  const { data, error } = await supabase
    .from("projects")
    .select("slug, catalog_no, title_en, status, updated_at, is_sample")
    .order("updated_at", { ascending: false });

  if (error) {
    return { projects: [], error: error.message };
  }

  return { projects: (data ?? []) as AdminProjectRow[], error: null };
}

export async function getAdminProject(slug: string): Promise<Project | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("projects_full")
    .select("doc")
    .eq("doc->>slug", slug)
    .maybeSingle();

  if (!error && data) {
    return (data as { doc: Project }).doc;
  }

  // Cadangan kalau filter JSON tidak didukung versi PostgREST tertentu.
  const fallback = await supabase.from("projects_full").select("doc");
  if (fallback.error) {
    console.warn("[arsip-patch] Gagal membaca proyek admin.", fallback.error);
    return null;
  }
  const rows = (fallback.data ?? []) as { doc: Project }[];
  return rows.find((row) => row.doc?.slug === slug)?.doc ?? null;
}

export async function listTeamOptions(): Promise<AdminTeamOption[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return seedTeams.map(({ slug, name }) => ({ slug, name }));
  }

  const { data, error } = await supabase
    .from("teams")
    .select("slug, name")
    .order("name");

  if (error || !data || data.length === 0) {
    return seedTeams.map(({ slug, name }) => ({ slug, name }));
  }

  return data as AdminTeamOption[];
}

export async function nextCatalogNo(): Promise<string> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return "AP-001";

  const { data } = await supabase.from("projects").select("catalog_no");
  const numbers = (data ?? [])
    .map((row) => Number.parseInt(String(row.catalog_no).replace(/\D/g, ""), 10))
    .filter((value) => Number.isFinite(value));
  const next = (numbers.length ? Math.max(...numbers) : 0) + 1;
  return `AP-${String(next).padStart(3, "0")}`;
}
