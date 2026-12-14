import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { LoginForm } from "@/components/admin/login-form";
import { SetupNotice } from "@/components/admin/setup-notice";
import { getAdminSession } from "@/lib/admin/data";

export const metadata: Metadata = {
  title: "Masuk admin",
  description: "Akses pengelola Arsip Patch ID.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const session = await getAdminSession();

  if (session.status === "ready" || session.status === "local-ready") {
    redirect("/admin");
  }
  if (session.status === "unconfigured") return <SetupNotice />;

  const isLocal = session.status === "local-signed-out";

  return (
    <div className="mx-auto w-full max-w-[420px] px-4 py-16 sm:py-24">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.06em] text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft size={12} weight="bold" aria-hidden />
        Beranda
      </Link>

      <div className="mt-5 rounded-lg border border-line bg-surface p-5 sm:p-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-accent">
          Akses pengelola
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em]">
          Masuk
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-muted">
          {isLocal
            ? "Mode lokal di PC ini: pakai password ADMIN_PASSWORD dari .env.local. Kiriman disimpan ke file konten repo."
            : "Pakai akun yang dibuat di dashboard Supabase. Tidak ada pendaftaran publik dan tidak ada pemulihan password dari halaman ini."}
        </p>

        <div className="mt-6">
          <LoginForm variant={isLocal ? "local" : "supabase"} />
        </div>
      </div>

      <p className="mt-4 text-center text-[11px] leading-relaxed text-muted">
        Halaman ini tidak ditautkan dari navigasi publik dan diblok dari mesin
        pencari.
      </p>
    </div>
  );
}
