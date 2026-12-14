import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Plus, SignOut } from "@phosphor-icons/react/dist/ssr";
import { SetupNotice } from "@/components/admin/setup-notice";
import { signOutAction } from "@/lib/admin/actions";
import { signOutLocalAction } from "@/lib/admin/local-actions";
import { getAdminSession } from "@/lib/admin/data";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();

  if (session.status === "unconfigured") return <SetupNotice />;
  if (
    session.status === "signed-out" ||
    session.status === "local-signed-out"
  ) {
    redirect("/masuk");
  }

  const isLocal = session.status === "local-ready";

  return (
    <div className="mx-auto max-w-[1100px] px-4 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-accent">
            Admin
          </span>
          <span className="truncate text-xs text-muted">
            {session.user.email}
          </span>
        </div>

        <nav className="flex items-center gap-2" aria-label="Navigasi admin">
          <Link
            href="/admin"
            className="inline-flex h-9 items-center rounded-md px-2.5 text-xs text-ink-2 transition-colors hover:bg-surface hover:text-ink"
          >
            Daftar entri
          </Link>
          <Link
            href="/admin/baru"
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line px-2.5 text-xs font-medium text-ink-2 transition-colors hover:border-accent hover:text-accent"
          >
            <Plus size={12} weight="bold" aria-hidden />
            Entri baru
          </Link>
          <Link
            href="/"
            className="inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 text-xs text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft size={12} weight="bold" aria-hidden />
            Situs
          </Link>
          <form action={isLocal ? signOutLocalAction : signOutAction}>
            <button
              type="submit"
              className="inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 text-xs text-muted transition-colors hover:text-ink"
            >
              <SignOut size={12} weight="bold" aria-hidden />
              Keluar
            </button>
          </form>
        </nav>
      </div>

      <div className="py-7 sm:py-9">{children}</div>
    </div>
  );
}
