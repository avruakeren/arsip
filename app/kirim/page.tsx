import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle, Clock } from "@phosphor-icons/react/dist/ssr";
import { PageHeader, SectionTitle } from "@/components/page-header";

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

const rules = [
  "Kirim tautan patch, bukan ROM atau ISO. Berkas game tidak akan pernah diterima, bahkan sebagai lampiran.",
  "Sertakan checksum ROM dasar. Entri tanpa checksum akan diberi tanda “belum terverifikasi”.",
  "Kalau patch memakai terjemahan orang lain, sebutkan izin dan kreditnya. Arsip tidak menengahi sengketa kepemilikan.",
  "Progres harus bisa dijelaskan. Angka bulat tanpa dasar akan ditolak.",
];

export default function SubmitPage() {
  return (
    <>
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <PageHeader
          title={
            <>
              Kirim patch.
              <br />
              Belum dibuka.
            </>
          }
          intro="Fase pertama sengaja read-only: semua entri diperiksa manual dulu, jadi belum ada akun atau antrean moderasi."
          meta={
            <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
              <Clock size={13} weight="bold" aria-hidden />
              Fase berikutnya
            </span>
          }
        />
      </div>

      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="grid gap-14 py-12 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-16">
          <div className="min-w-0">
            <section aria-labelledby="siapkan">
              <SectionTitle id="siapkan" meta="01 · Daftar periksa">
                Yang perlu disiapkan
              </SectionTitle>
              <ul className="mt-6 border-t border-line">
                {requirements.map((item) => (
                  <li
                    key={item}
                    className="grid grid-cols-[18px_1fr] gap-3 border-b border-line py-3 text-sm leading-relaxed text-ink-2"
                  >
                    <CheckCircle
                      size={16}
                      weight="bold"
                      aria-hidden
                      className="mt-0.5 text-accent"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="aturan" className="mt-14">
              <SectionTitle id="aturan" meta="02 · Syarat">
                Aturan pengiriman
              </SectionTitle>
              <ol className="mt-6 grid gap-x-10 gap-y-5 sm:grid-cols-2">
                {rules.map((item, index) => (
                  <li key={item.slice(0, 24)} className="border-t border-line pt-4">
                    <span
                      aria-hidden
                      className="text-xl font-semibold leading-none text-accent"
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <p className="mt-2 text-sm leading-relaxed text-ink-2">{item}</p>
                  </li>
                ))}
              </ol>
            </section>

            <section aria-labelledby="sementara" className="mt-14 max-w-2xl">
              <SectionTitle id="sementara" meta="03 · Untuk sekarang">
                Sementara ini
              </SectionTitle>
              <p className="mt-5 text-[15px] leading-relaxed text-muted">
                Penambahan proyek dilakukan oleh pengelola arsip lewat panel
                internal yang butuh login. Formulir publik belum dibuka, jadi
                belum ada akun, antrean moderasi, atau kanal kiriman untuk umum.
              </p>
            </section>
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-md border border-line bg-surface p-5">
              <p className="caps text-muted">Status</p>
              <p className="mt-3 text-sm leading-relaxed text-ink-2">
                Formulir belum menerima kiriman. Tidak ada alamat surel atau
                kanal kontak resmi yang bisa dipakai saat ini.
              </p>
              <p className="mt-4 border-t border-line pt-3 font-mono text-[10px] uppercase tracking-[0.08em] text-accent">
                Read-only · fase 1
              </p>
              <Link
                href="/patch"
                className="mt-5 flex h-10 items-center justify-center rounded-md border border-line text-sm font-medium text-ink-2 transition-colors hover:border-accent hover:text-accent active:translate-y-px"
              >
                Lihat katalog yang ada
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
