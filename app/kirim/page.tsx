import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle, Clock } from "@phosphor-icons/react/dist/ssr";

export const metadata: Metadata = {
  title: "Kirim patch",
  description:
    "Rencana formulir pengiriman patch untuk Arsip Patch ID. Masih fase berikutnya; ini daftar data yang perlu disiapkan.",
  alternates: { canonical: "/kirim" },
};

const requirements = [
  "Judul game versi Inggris dan Jepang, plus platform dan tahun rilis.",
  "Nama tim atau penerjemah yang harus dikreditkan.",
  "Versi patch, tanggal rilis, dan format berkas (IPS, BPS, xdelta, PPF, atau khusus PC).",
  "Region ROM dasar dan SHA-1 berkas sumber.",
  "Tautan unduh dari host yang lazim dipakai komunitas, bukan lampiran surel.",
  "Status pengerjaan dan progres yang bisa dipertanggungjawabkan.",
  "Catatan pemasangan khusus, kalau ada langkah yang tidak umum.",
];

export default function SubmitPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-16">
        <div>
          <header className="max-w-2xl">
            <span className="inline-flex items-center gap-2 border border-line px-2 py-1 label-mono text-muted">
              <Clock size={13} weight="bold" aria-hidden />
              Fase berikutnya
            </span>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
              Kirim patch
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted">
              Formulir pengiriman belum dibuka. Fase pertama sengaja read-only:
              semua entri diperiksa manual dulu, jadi belum ada akun atau
              antrean moderasi.
            </p>
          </header>

          <section aria-labelledby="siapkan" className="mt-10">
            <h2
              id="siapkan"
              className="flex items-baseline gap-3 border-b border-line pb-2 text-xl font-semibold tracking-tight"
            >
              <span className="label-mono text-muted">01</span>
              Yang perlu disiapkan
            </h2>
            <ul className="mt-5 space-y-2.5">
              {requirements.map((item) => (
                <li
                  key={item}
                  className="grid grid-cols-[18px_1fr] gap-2.5 text-sm leading-relaxed text-ink-soft"
                >
                  <CheckCircle
                    size={16}
                    weight="regular"
                    aria-hidden
                    className="mt-0.5 text-accent"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="aturan" className="mt-10">
            <h2
              id="aturan"
              className="flex items-baseline gap-3 border-b border-line pb-2 text-xl font-semibold tracking-tight"
            >
              <span className="label-mono text-muted">02</span>
              Aturan pengiriman
            </h2>
            <ul className="mt-5 space-y-3 text-sm leading-relaxed text-ink-soft">
              <li>
                Kirim tautan patch, bukan ROM atau ISO. Berkas game tidak akan
                pernah diterima, bahkan sebagai lampiran.
              </li>
              <li>
                Sertakan checksum ROM dasar. Entri tanpa checksum akan diberi
                tanda “belum terverifikasi”.
              </li>
              <li>
                Kalau patch memakai terjemahan orang lain, sebutkan izin dan
                kreditnya. Arsip tidak menengahi sengketa kepemilikan.
              </li>
              <li>
                Progres harus bisa dijelaskan. Angka bulat tanpa dasar akan
                ditolak.
              </li>
            </ul>
          </section>

          <section aria-labelledby="sementara" className="mt-10">
            <h2
              id="sementara"
              className="flex items-baseline gap-3 border-b border-line pb-2 text-xl font-semibold tracking-tight"
            >
              <span className="label-mono text-muted">03</span>
              Sementara ini
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
              Penambahan proyek dilakukan manual oleh pengelola arsip. Struktur
              data untuk formulir, akun, dan moderasi sudah disiapkan, jadi
              fase berikutnya tidak perlu membongkar katalog.
            </p>
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="border border-line bg-paper-deep/30 p-4">
            <p className="label-mono text-muted">Status</p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Formulir belum menerima kiriman. Tidak ada alamat surel atau kanal
              kontak resmi yang bisa dipakai saat ini.
            </p>
            <Link
              href="/patch"
              className="mt-4 flex h-10 items-center justify-center border border-line text-sm font-medium text-ink-soft hover:border-ink/40 hover:text-ink"
            >
              Lihat katalog yang ada
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
