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
    <footer className="mt-24 border-t-2 border-ink bg-ink text-paper">
      <div className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6">
        <div className="grid gap-12 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <p className="font-display text-4xl leading-[0.9] tracking-[-0.03em] sm:text-5xl">
              Arsip
              <br />
              Patch ID
            </p>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-paper/70">
              Katalog patch terjemahan bahasa Indonesia lintas platform. Format,
              region ROM, dan hash sumber dicatat supaya tiap rilis bisa
              diperiksa.
            </p>
            <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.1em] text-accent">
              Arsip komunitas, bukan toko
            </p>
          </div>

          <nav aria-label="Tautan footer">
            <p className="caps text-paper/55">Jelajahi</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {footerNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-paper/80 decoration-1 underline-offset-4 transition-colors hover:text-accent hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="caps text-paper/55">Catatan</p>
            <p className="mt-4 text-sm leading-relaxed text-paper/70">
              Tidak ada ROM, ISO, atau berkas patch yang di-host di sini. Semua
              tautan unduh mengarah ke penyimpanan pembuat patch.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-paper/70">
              Tidak berafiliasi dengan pemegang hak cipta game mana pun.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-paper/20 pt-5 text-xs text-paper/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {site.name}. Arsip komunitas.
          </p>
          <p className="font-mono uppercase tracking-[0.1em]">
            Next.js · Supabase opsional
          </p>
        </div>
      </div>
    </footer>
  );
}
