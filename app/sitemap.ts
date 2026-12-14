import type { MetadataRoute } from "next";
import { loadProjects, loadTeams } from "@/lib/data";
import { site } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = site.url.replace(/\/$/, "");

  const [projects, teams] = await Promise.all([
    loadProjects(),
    loadTeams(),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/patch`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/panduan`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/tim`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/tentang`, changeFrequency: "yearly", priority: 0.5 },
    { url: `${base}/kirim`, changeFrequency: "yearly", priority: 0.2 },
  ];

  const projectRoutes: MetadataRoute.Sitemap = projects.map((project) => ({
    url: `${base}/patch/${project.slug}`,
    lastModified: project.updatedAt,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const teamRoutes: MetadataRoute.Sitemap = teams.map((team) => ({
    url: `${base}/tim/${team.slug}`,
    changeFrequency: "monthly",
    priority: 0.4,
  }));

  return [...staticRoutes, ...projectRoutes, ...teamRoutes];
}
