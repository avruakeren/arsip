import type { Metadata } from "next";
import { ProjectForm } from "@/components/admin/project-form";
import { listTeamOptions, nextCatalogNo } from "@/lib/admin/data";

export const metadata: Metadata = {
  title: "Entri baru",
  robots: { index: false, follow: false },
};

export default async function NewProjectPage() {
  const [teams, catalogNo] = await Promise.all([
    listTeamOptions(),
    nextCatalogNo(),
  ]);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <ProjectForm
      project={null}
      teams={teams}
      defaultCatalogNo={catalogNo}
      today={today}
    />
  );
}
