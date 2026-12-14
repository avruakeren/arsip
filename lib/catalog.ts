import { platforms } from "@/content/platforms";
import { teams as seedTeams } from "@/content/teams";
import type { PatchFormat, Project, ProjectStatus, Team } from "./types";

export type SortKey = "updated" | "released" | "progress" | "title";

export type CatalogQuery = {
  q: string;
  platform: string;
  status: string;
  format: string;
  sort: SortKey;
};

export function getPlatform(slug: string) {
  return platforms.find((platform) => platform.slug === slug);
}

export function getTeam(slug: string, teams: Team[] = seedTeams) {
  return teams.find((team) => team.slug === slug);
}

export function sortByUpdated(list: Project[]): Project[] {
  return [...list].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function latestRelease(project: Project) {
  return [...project.releases].sort((a, b) =>
    b.releasedAt.localeCompare(a.releasedAt),
  )[0];
}

export function latestReleaseDate(project: Project): string {
  return latestRelease(project)?.releasedAt ?? project.updatedAt;
}

export function parseCatalogQuery(
  params: Record<string, string | string[] | undefined>,
): CatalogQuery {
  const read = (key: string) => {
    const value = params[key];
    return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
  };

  const sort = read("sort");
  return {
    q: read("q"),
    platform: read("platform"),
    status: read("status"),
    format: read("format"),
    sort: (["updated", "released", "progress", "title"] as const).includes(
      sort as SortKey,
    )
      ? (sort as SortKey)
      : "updated",
  };
}

function matchesTerm(
  project: Project,
  term: string,
  teams: Team[],
): boolean {
  const haystack = [
    project.titleEn,
    project.titleJp ?? "",
    project.slug,
    project.developer,
    project.publisher,
    getTeam(project.teamSlug, teams)?.name ?? "",
    project.genres.join(" "),
  ]
    .join(" ")
    .toLowerCase();

  return term
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

export function filterProjects(
  list: Project[],
  query: CatalogQuery,
  teams: Team[] = seedTeams,
): Project[] {
  const result = list.filter((project) => {
    if (query.platform && project.platform !== query.platform) return false;
    if (query.status && project.status !== query.status) return false;
    if (
      query.format &&
      !project.releases.some(
        (release) => release.format === (query.format as PatchFormat),
      )
    ) {
      return false;
    }
    if (query.q && !matchesTerm(project, query.q, teams)) return false;
    return true;
  });

  switch (query.sort) {
    case "released":
      return result.sort((a, b) =>
        latestReleaseDate(b).localeCompare(latestReleaseDate(a)),
      );
    case "progress":
      return result.sort(
        (a, b) => (b.progressPct ?? 0) - (a.progressPct ?? 0),
      );
    case "title":
      return result.sort((a, b) =>
        a.titleEn.localeCompare(b.titleEn, "en", { sensitivity: "base" }),
      );
    default:
      return sortByUpdated(result);
  }
}

export function catalogStats(list: Project[]) {
  return {
    projects: list.length,
    platforms: new Set(list.map((project) => project.platform)).size,
    releases: list.reduce(
      (total, project) => total + project.releases.length,
      0,
    ),
    lines: list.reduce(
      (total, project) => total + (project.dialogue?.total ?? 0),
      0,
    ),
  };
}

export function countByPlatform(list: Project[]) {
  return platforms.map((platform) => ({
    ...platform,
    count: list.filter((project) => project.platform === platform.slug).length,
  }));
}

export function countByStatus(list: Project[]) {
  const statuses: ProjectStatus[] = ["released", "in_progress", "hiatus"];
  return statuses.map((status) => ({
    status,
    count: list.filter((project) => project.status === status).length,
  }));
}

export function projectsForTeam(list: Project[], teamSlug: string) {
  return sortByUpdated(list.filter((project) => project.teamSlug === teamSlug));
}
