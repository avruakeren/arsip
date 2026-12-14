import Link from "next/link";
import { ArrowRight, Database } from "@phosphor-icons/react/dist/ssr";

const steps = [
  {
    title: "Buat project Supabase",
    body: "Butuh satu project gratis. Salin Project URL dan anon public key dari Settings → API.",
  },
  {
    title: "Jalankan skema dan seed",
    body: "Buka SQL Editor, jalankan supabase/schema.sql lalu supabase/seed.sql. Seed wajib supaya lima entri lama tetap ada setelah database jadi sumber utama.",
  },
  {
    title: "Buat akun admin",
    body: "Authentication → Users → Add user. Isi email dan password, lalu matikan pendaftaran publik.",
  },
  {
    title: "Siapkan bucket gambar",
    body: "Storage → New bucket bernama screenshots, public read. Policy tulis untuk authenticated sudah ada di schema.sql.",
  },
  {
    title: "Isi environment",
    body: "Tambahkan NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di .env.local dan di Vercel, lalu build ulang.",
  },
];

export function SetupNotice() {
  return (
    <div className="mx-auto max-w-[760px] px-4 py-14 sm:px-6 sm:py-20">
      <p className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.06em] text-accent">
        <Database size={13} weight="bold" aria-hidden />
        Admin belum aktif
      </p>
      <h1 className="text-balance-tight mt-4 text-[clamp(1.8rem,4vw,2.6rem)] font-semibold leading-[1.05]">
        Sambungkan Supabase dulu.
      </h1>
      <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted">
        Formulir admin menulis ke database, jadi butuh Supabase. Situs publik
        tetap jalan dari seed lokal selama env dikosongkan.
      </p>

      <ol className="mt-8 border-t border-line">
        {steps.map((step, index) => (
          <li
            key={step.title}
            className="grid grid-cols-[28px_1fr] gap-4 border-b border-line py-4"
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-accent">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div>
              <p className="text-sm font-medium text-ink">{step.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                {step.body}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <p className="mt-6 text-xs leading-relaxed text-muted">
        Langkah lengkap ada di <code className="text-ink-2">CONTENT.md</code>.
        Setelah env terisi, halaman ini berganti jadi form masuk.
      </p>

      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-accent transition-colors hover:text-ink"
      >
        Kembali ke beranda
        <ArrowRight size={15} weight="bold" aria-hidden />
      </Link>
    </div>
  );
}
