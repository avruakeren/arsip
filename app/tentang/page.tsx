import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { PageHeader, SectionTitle } from "@/components/page-header";
import { legalNote, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Tentang arsip",
  description:
    "Kebijakan Arsip Patch ID: apa yang dicatat, apa yang tidak disimpan, dan batasan arsip fase pertama.",
  alternates: { canonical: "/tentang" },
};

const recorded = [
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
];

const refused = [
  "Tidak menyimpan ROM, ISO, atau berkas patch. Semua unduhan mengarah ke penyimpanan pembuat patch.",
  "Tidak menjual patch atau menaruh iklan di halaman unduh.",
  "Tidak mengklaim hak atas terjemahan yang bukan milik pengelola arsip.",
  "Tidak menampilkan progres sebagai angka yang lebih tinggi dari yang bisa dibuktikan.",
];

const limits = [
  "Arsip ini masih read-only. Belum ada akun, komentar, rating, atau formulir pengiriman. Penambahan proyek masih dilakukan manual oleh pengelola supaya setiap entri bisa diperiksa dulu.",
  "Beberapa entri bertanda “Contoh” hanya memperlihatkan tata letak multi-platform. Entri itu tidak punya rilis nyata. Semua proyek yang tidak bertanda contoh berasal dari catatan pembuat patch.",
  "Data bisa disimpan di berkas seed di dalam repo atau di Supabase. Tanpa konfigurasi Supabase, situs tetap berjalan penuh dari seed lokal.",
];

export default function AboutPage() {
  return (
    <>
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <PageHeader
          title={
            <>
              Arsip kecil untuk
              <br />
              sesuatu yang cepat hilang.
            </>
          }
          intro="Patch terjemahan Indonesia biasanya hidup di unggahan forum, folder drive pribadi, atau tautan yang mati setelah beberapa tahun. Halaman proyek di sini menyimpan informasi yang membuat patch masih bisa dikenali dan diverifikasi."
          meta={
            <p className="max-w-[220px] text-xs leading-relaxed text-muted">
              Fase 1 · katalog baca-saja.
              <br />
              Tanpa akun, tanpa unggahan.
            </p>
          }
        />
      </div>

      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="grid gap-14 py-12 lg:grid-cols-2 lg:gap-16">
          <section aria-labelledby="dicatat">
            <SectionTitle id="dicatat" meta="01 · Isi arsip">
              Yang dicatat
            </SectionTitle>
            <dl className="mt-6 border-t border-line">
              {recorded.map((item) => (
                <div
                  key={item.term}
                  className="grid gap-1 border-b border-line py-4 sm:grid-cols-[150px_minmax(0,1fr)] sm:gap-6"
                >
                  <dt className="text-sm font-semibold tracking-[-0.01em]">
                    {item.term}
                  </dt>
                  <dd className="text-sm leading-relaxed text-muted">
                    {item.detail}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="tidak">
            <SectionTitle id="tidak" meta="02 · Batas keras">
              Yang tidak dilakukan
            </SectionTitle>
            <ul className="mt-6 space-y-3">
              {refused.map((item) => (
                <li
                  key={item}
                  className="grid grid-cols-[18px_1fr] gap-3 text-sm leading-relaxed text-ink-2"
                >
                  <span aria-hidden className="mt-1.5 size-1.5 shrink-0 bg-accent" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-7 rounded-md border border-line border-l-2 border-l-accent bg-surface px-5 py-4">
              <p className="caps text-muted">Disclaimer</p>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">
                {legalNote} {site.name} tidak berafiliasi dengan pemegang hak
                cipta game mana pun.
              </p>
            </div>
          </section>
        </div>

        <section aria-labelledby="batasan" className="mt-2">
          <SectionTitle id="batasan" meta="03 · Fase pertama">
            Batasan
          </SectionTitle>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {limits.map((item, index) => (
              <p
                key={item.slice(0, 24)}
                className="border-t border-line pt-3 text-sm leading-relaxed text-muted"
              >
                <span
                  aria-hidden
                  className="mb-2 block text-xl font-semibold leading-none text-accent"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                {item}
              </p>
            ))}
          </div>
        </section>

        <section aria-labelledby="teknis" className="mt-14">
          <SectionTitle id="teknis" meta="04 · Di balik layar">
            Teknis &amp; kredit
          </SectionTitle>
          <dl className="mt-6 grid gap-x-12 gap-y-4 border-t border-line pt-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { term: "Tumpukan", detail: "Next.js 16, React 19, Tailwind CSS 4, TypeScript." },
              { term: "Data", detail: "Supabase opsional; tanpa itu, katalog dibaca dari seed lokal." },
              { term: "Tipografi", detail: "Archivo dan IBM Plex Mono." },
              {
                term: "Sumber proyek",
                detail:
                  "Data Summon Night berasal dari catatan pipeline terjemahan pembuat patch, termasuk checksum dan verifikasi.",
              },
            ].map((item) => (
              <div key={item.term}>
                <dt className="caps text-muted">{item.term}</dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-ink-2">
                  {item.detail}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="mt-14 flex flex-wrap gap-3 border-t border-line pt-6">
          <Link
            href="/patch"
            className="inline-flex h-11 items-center gap-2 rounded-md bg-accent px-5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-deep active:translate-y-px"
          >
            Jelajahi katalog
            <ArrowRight size={14} weight="bold" aria-hidden />
          </Link>
          <Link
            href="/kirim"
            className="inline-flex h-11 items-center rounded-md border border-line px-5 text-sm font-medium text-ink-2 transition-colors hover:border-line-2 hover:text-ink active:translate-y-px"
          >
            Kirim patch
          </Link>
        </div>
      </div>
    </>
  );
}
