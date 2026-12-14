import Link from "next/link";
import { site } from "@/lib/site";

const footerNav = [
  { href: "/patch", label: "Katalog patch" },
  { href: "/panduan", label: "Panduan pemasangan" },
  { href: "/tim", label: "Tim & penerjemah" },
  { href: "/tentang", label: "Tentang arsip" },
  { href: "/kirim", label: "Kirim patch" },
];

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-line bg-paper-deep/50">
      <div className="mx-auto max-w-6xl px-5 py-12">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="flex items-center gap-2 font-mono text-[12px] font-semibold uppercase tracking-[0.14em]">
              <span className="inline-flex size-5 items-center justify-center border border-ink bg-ink text-[9px] font-bold text-paper">
                AP
              </span>
              Arsip Patch ID
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
              Katalog patch terjemahan bahasa Indonesia. Setiap entri mencatat
              format patch, region ROM, dan hash sumber supaya hasilnya bisa
              diverifikasi.
            </p>
          </div>

          <nav aria-label="Tautan footer">
            <p className="label-mono text-muted">Jelajahi</p>
            <ul className="mt-3 space-y-2 text-sm">
              {footerNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-ink-soft decoration-1 underline-offset-4 hover:text-ink hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="label-mono text-muted">Catatan</p>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Tidak ada ROM atau berkas patch yang di-host di sini. Semua tautan
              unduh mengarah ke penyimpanan milik pembuat patch.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Tidak berafiliasi dengan pemegang hak cipta game mana pun.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-line pt-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {site.name}. Arsip komunitas, bukan toko.</p>
          <p className="font-mono uppercase tracking-[0.14em]">
            Next.js · Supabase opsional
          </p>
        </div>
      </div>
    </footer>
  );
}
