import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle, Database, WarningCircle } from "@phosphor-icons/react/dist/ssr";
import { SampleBadge } from "@/components/badges";
import { listAdminProjects } from "@/lib/admin/data";
import { formatDate } from "@/lib/format";
import { statusLabels } from "@/lib/types";

export const metadata: Metadata = {
  title: "Entri katalog",
  robots: { index: false, follow: false },
};

export default async function AdminIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ tersimpan?: string; dihapus?: string }>;
}) {
  const params = await searchParams;
  const { projects, error } = await listAdminProjects();
  const saved = projects.find((project) => project.slug === params.tersimpan);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em]">
            Entri katalog
          </h1>
          <p className="mt-1 text-xs text-muted">
            {projects.length} entri di database. Edit langsung tayang setelah
            disimpan.
          </p>
        </div>
        <Link
          href="/admin/baru"
          className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-4 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-deep active:translate-y-px"
        >
          Entri baru
          <ArrowRight size={14} weight="bold" aria-hidden />
        </Link>
      </div>

      {params.tersimpan ? (
        <div className="mt-5 flex items-start gap-2.5 rounded-md border border-line bg-surface px-4 py-3 text-sm text-ink-2">
          <CheckCircle size={16} weight="bold" aria-hidden className="mt-0.5 text-accent" />
          <p>
            Tersimpan:{" "}
            <Link
              href={`/admin/${params.tersimpan}`}
              className="font-medium text-ink underline decoration-line-2 underline-offset-4 hover:decoration-accent"
            >
              {saved?.title_en ?? params.tersimpan}
            </Link>
            . Perubahan sudah masuk katalog publik.
          </p>
        </div>
      ) : null}

      {params.dihapus ? (
        <div className="mt-5 flex items-start gap-2.5 rounded-md border border-line bg-surface px-4 py-3 text-sm text-ink-2">
          <CheckCircle size={16} weight="bold" aria-hidden className="mt-0.5 text-accent" />
          <p>Entri sudah dihapus dari database.</p>
        </div>
      ) : null}

      {error && error !== "unconfigured" ? (
        <div className="mt-5 flex items-start gap-2.5 rounded-md border border-[#6b2b2b] bg-[#1c1012] px-4 py-3 text-sm text-[#ffb4b4]">
          <WarningCircle size={16} weight="bold" aria-hidden className="mt-0.5" />
          <div>
            <p className="font-medium">Database tidak bisa dibaca.</p>
            <p className="mt-1 text-xs leading-relaxed text-[#e59a9a]">
              {error}. Pastikan supabase/schema.sql sudah dijalankan dan policy
              baca untuk authenticated tidak dicabut.
            </p>
          </div>
        </div>
      ) : null}

      {projects.length === 0 ? (
        <div className="mt-8 rounded-lg border border-dashed border-line-2 px-5 py-10 text-center">
          <Database size={22} weight="bold" aria-hidden className="mx-auto text-muted" />
          <p className="mt-3 text-sm font-medium text-ink">
            Database masih kosong.
          </p>
          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-muted">
            Jalankan supabase/seed.sql untuk memindahkan lima entri lama, atau
            mulai dari entri baru. Situs publik akan fallback ke seed selama
            tabel kosong.
          </p>
          <Link
            href="/admin/baru"
            className="mt-5 inline-flex h-9 items-center gap-2 rounded-md border border-line px-3 text-xs font-medium text-ink-2 transition-colors hover:border-accent hover:text-accent"
          >
            Buat entri pertama
            <ArrowRight size={13} weight="bold" aria-hidden />
          </Link>
        </div>
      ) : (
        <ul className="mt-8 border-t border-line">
          {projects.map((project) => (
            <li key={project.slug} className="border-b border-line">
              <Link
                href={`/admin/${project.slug}`}
                className="group grid gap-2 py-3.5 transition-colors hover:bg-surface sm:grid-cols-[70px_minmax(0,1fr)_130px_110px_70px] sm:items-center sm:gap-4 sm:px-2"
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
                  {project.catalog_no}
                </span>
                <span className="flex min-w-0 flex-wrap items-center gap-2">
                  <span className="truncate text-sm font-medium text-ink">
                    {project.title_en}
                  </span>
                  {project.is_sample ? <SampleBadge /> : null}
                </span>
                <span className="text-xs text-muted">
                  {statusLabels[project.status]}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
                  {formatDate(project.updated_at)}
                </span>
                <span className="hidden items-center gap-1 text-xs font-medium text-accent sm:inline-flex">
                  Edit
                  <ArrowRight size={12} weight="bold" aria-hidden className="transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
