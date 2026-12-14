import type { MetadataRoute } from "next";
import { seedProjects } from "@/content/projects";
import { teams } from "@/content/teams";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = site.url.replace(/\/$/, "");

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/patch`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/panduan`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/tim`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/tentang`, changeFrequency: "yearly", priority: 0.5 },
    { url: `${base}/kirim`, changeFrequency: "yearly", priority: 0.2 },
  ];

  const projectRoutes: MetadataRoute.Sitemap = seedProjects.map((project) => ({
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
