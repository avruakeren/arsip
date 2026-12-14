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
    <footer className="mt-28 border-t border-line">
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="flex items-center gap-2.5 text-sm font-semibold">
              <span aria-hidden className="size-2 bg-accent" />
              Arsip Patch ID
            </p>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
              Katalog patch terjemahan bahasa Indonesia lintas platform. Format,
              region ROM, dan hash sumber dicatat agar tiap rilis bisa
              diverifikasi.
            </p>
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-muted">
              Tidak ada ROM, ISO, atau berkas patch yang di-host di sini.
            </p>
          </div>

          <nav aria-label="Tautan footer">
            <p className="caps text-muted">Jelajahi</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {footerNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-ink-2 transition-colors hover:text-accent"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="caps text-muted">Catatan</p>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Arsip komunitas, bukan toko. Tautan unduh mengarah ke penyimpanan
              pembuat patch. Tidak berafiliasi dengan pemegang hak cipta game
              mana pun.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-line pt-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {site.name}
          </p>
          <p className="font-mono uppercase tracking-[0.08em]">
            Next.js · Supabase opsional
          </p>
        </div>
      </div>
    </footer>
  );
}
