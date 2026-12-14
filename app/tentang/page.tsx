import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { legalNote, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Tentang arsip",
  description:
    "Kebijakan Arsip Patch ID: apa yang dicatat, apa yang tidak disimpan, dan batasan arsip fase pertama.",
  alternates: { canonical: "/tentang" },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <header className="max-w-2xl">
        <h1 className="text-3xl font-semibold leading-tight tracking-tight text-balance-tight sm:text-4xl">
          Arsip kecil untuk sesuatu yang cepat hilang.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted">
          Patch terjemahan Indonesia biasanya hidup di unggahan forum, folder
          drive pribadi, atau tautan yang mati setelah beberapa tahun. Halaman
          proyek di sini menyimpan informasi yang membuat patch masih bisa
          dikenali dan diverifikasi.
        </p>
      </header>

      <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
        <section aria-labelledby="dicatat">
          <h2
            id="dicatat"
            className="flex items-baseline gap-3 border-b border-line pb-2 text-xl font-semibold tracking-tight"
          >
            <span className="label-mono text-muted">01</span>
            Yang dicatat
          </h2>
          <dl className="mt-5 space-y-4 text-sm leading-relaxed">
            {[
              {
                term: "Identitas proyek",
                detail:
                  "Judul versi Inggris dan Jepang, platform, pengembang, tahun, genre, dan tim penerjemah.",
              },
              {
                term: "Rilis",
                detail:
                  "Versi, tanggal, format patch, ukuran berkas, dan catatan perubahan.",
              },
              {
                term: "Sumber",
                detail:
                  "Region ROM dasar dan SHA-1, supaya patch bisa dicocokkan dengan dump yang benar.",
              },
              {
                term: "Status",
                detail:
                  "Progres dialog atau bab yang benar-benar selesai, termasuk kalau proyek berhenti.",
              },
            ].map((item) => (
              <div key={item.term} className="border-l-2 border-line pl-4">
                <dt className="font-semibold">{item.term}</dt>
                <dd className="mt-1 text-muted">{item.detail}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="tidak">
          <h2
            id="tidak"
            className="flex items-baseline gap-3 border-b border-line pb-2 text-xl font-semibold tracking-tight"
          >
            <span className="label-mono text-muted">02</span>
            Yang tidak dilakukan
          </h2>
          <ul className="mt-5 space-y-4 text-sm leading-relaxed">
            {[
              "Tidak menyimpan ROM, ISO, atau berkas patch. Semua unduhan mengarah ke penyimpanan pembuat patch.",
              "Tidak menjual patch atau menaruh iklan di halaman unduh.",
              "Tidak mengklaim hak atas terjemahan yang bukan milik pengelola arsip.",
              "Tidak menampilkan progres sebagai angka yang lebih tinggi dari yang bisa dibuktikan.",
            ].map((item) => (
              <li key={item} className="flex gap-3">
                <span aria-hidden className="mt-2 size-1.5 shrink-0 bg-accent" />
                <span className="text-ink-soft">{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 border border-line bg-paper-deep/30 p-4">
            <p className="label-mono text-muted">Disclaimer</p>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              {legalNote} {site.name} tidak berafiliasi dengan pemegang hak
              cipta game mana pun.
            </p>
          </div>
        </section>
      </div>

      <section aria-labelledby="batasan" className="mt-12 max-w-3xl">
        <h2
          id="batasan"
          className="flex items-baseline gap-3 border-b border-line pb-2 text-xl font-semibold tracking-tight"
        >
          <span className="label-mono text-muted">03</span>
          Batasan fase pertama
        </h2>
        <div className="mt-4 space-y-3 text-sm leading-relaxed text-muted">
          <p>
            Arsip ini masih read-only. Belum ada akun, komentar, rating, atau
            formulir pengiriman. Penambahan proyek masih dilakukan manual oleh
            pengelola supaya setiap entri bisa diperiksa dulu.
          </p>
          <p>
            Beberapa entri bertanda “Contoh” hanya memperlihatkan tata letak
            multi-platform. Entri itu tidak punya rilis nyata. Semua proyek yang
            tidak bertanda contoh berasal dari catatan pembuat patch.
          </p>
          <p>
            Data bisa disimpan di berkas seed di dalam repo atau di Supabase.
            Tanpa konfigurasi Supabase, situs tetap berjalan penuh dari seed
            lokal.
          </p>
        </div>
      </section>

      <section aria-labelledby="teknis" className="mt-12 max-w-3xl">
        <h2
          id="teknis"
          className="flex items-baseline gap-3 border-b border-line pb-2 text-xl font-semibold tracking-tight"
        >
          <span className="label-mono text-muted">04</span>
          Teknis &amp; kredit
        </h2>
        <ul className="mt-4 space-y-2 text-sm leading-relaxed text-muted">
          <li>Next.js 16, React 19, Tailwind CSS 4, TypeScript.</li>
          <li>Supabase opsional untuk katalog; tanpa itu, data dibaca dari seed lokal.</li>
          <li>Ikon dari Phosphor Icons. Tipografi Instrument Sans dan JetBrains Mono.</li>
          <li>
            Data proyek Summon Night berasal dari catatan pipeline terjemahan
            milik pembuat patch, termasuk checksum dan hasil verifikasi.
          </li>
        </ul>
      </section>

      <div className="mt-12 flex flex-wrap gap-3">
        <Link
          href="/patch"
          className="inline-flex h-10 items-center gap-2 bg-ink px-4 text-sm font-medium text-paper hover:bg-ink-soft"
        >
          Jelajahi katalog
          <ArrowRight size={14} weight="bold" aria-hidden />
        </Link>
        <Link
          href="/kirim"
          className="inline-flex h-10 items-center border border-line px-4 text-sm font-medium text-ink-soft hover:border-ink/40 hover:text-ink"
        >
          Kirim patch
        </Link>
      </div>
    </div>
  );
}
