import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowRight, CheckCircle } from "@phosphor-icons/react/dist/ssr";
import { PageHeader, SectionTitle } from "@/components/page-header";
import { installGuideList } from "@/lib/guides";

export const metadata: Metadata = {
  title: "Panduan pemasangan",
  description:
    "Cara memeriksa region dan hash ROM, memilih tool yang benar, lalu menerapkan patch IPS, BPS, xdelta, atau PPF tanpa merusak berkas asli.",
  alternates: { canonical: "/panduan" },
};

const safeOrder = [
  "Cadangkan ROM atau ISO asli, lalu simpan di folder berbeda dari berkas kerja.",
  "Cocokkan region dan revisi dengan yang tercantum di halaman rilis. Jangan mengandalkan nama berkas.",
  "Hitung SHA-1 berkas sumber dan bandingkan dengan checksum di halaman proyek.",
  "Terapkan patch ke salinan, bukan ke cadangan. Simpan hasilnya sebagai berkas baru.",
  "Uji di emulator atau perangkat asli. Kalau gagal, ulangi dari cadangan, bukan dari hasil patch.",
];

const commonProblems = [
  {
    question: "Patch diterapkan, tapi game menampilkan layar putih.",
    answer:
      "Biasanya region atau header ROM tidak cocok. Patch IPS tidak menyimpan checksum, jadi kesalahan ini tidak terdeteksi oleh tool. Ulangi dari cadangan ROM dan pastikan SHA-1 sama dengan yang dicantumkan pembuat patch.",
  },
  {
    question: "Tool menolak menerapkan patch BPS atau xdelta.",
    answer:
      "Berarti isi berkas sumber berbeda dari yang dipakai saat patch dibuat. Cari dump dengan region dan revisi yang sama. Jangan mencoba memaksa tool, hasilnya hampir pasti rusak.",
  },
  {
    question: "Teks muncul sebagai karakter aneh atau kotak.",
    answer:
      "Biasanya font atau tabel glyph di ROM belum mendukung karakter yang dipakai patch. Itu urusan pembuat patch, bukan pengaturan emulator. Cek catatan rilis sebelum melaporkan.",
  },
  {
    question: "Save lama tidak terbaca setelah dipatch.",
    answer:
      "Patch teks umumnya tidak mengubah struktur save, tetapi save dari versi ROM yang berbeda bisa tidak kompatibel. Mulai save baru kalau ragu, dan jangan menimpa save lama.",
  },
  {
    question: "Patch IPS terlihat tidak mengubah apa pun.",
    answer:
      "Mungkin patch diterapkan ke ROM yang sudah pernah dipatch. Selalu mulai dari dump bersih dan periksa ukuran serta checksum hasil akhir.",
  },
];

const toc = [
  { href: "#urutan", label: "Urutan yang aman" },
  { href: "#format", label: "Format patch" },
  { href: "#etika", label: "Etika dan legalitas" },
  { href: "#masalah", label: "Masalah umum" },
];

export default function PanduanPage() {
  return (
    <>
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <PageHeader
          title={
            <>
              Pasang tanpa
              <br />
              merusak ROM.
            </>
          }
          intro="Empat hal yang perlu dicek sebelum patch: region, revisi, hash, dan format. Sisanya urusan tool."
          meta={
            <a
              href="#urutan"
              className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-muted hover:text-accent-deep"
            >
              Mulai dari urutan
              <ArrowDown size={14} weight="bold" aria-hidden />
            </a>
          }
        />
      </div>

      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="grid gap-14 py-12 lg:grid-cols-[minmax(0,1fr)_240px] lg:gap-16">
          <div className="min-w-0">
            <section aria-labelledby="urutan">
              <SectionTitle id="urutan" meta="01 · Sebelum menambal">
                Urutan yang aman
              </SectionTitle>

              <ol className="mt-6 border-t border-line">
                {safeOrder.map((step, index) => (
                  <li
                    key={step}
                    className="grid grid-cols-[44px_1fr] gap-4 border-b border-line py-4 text-[15px] leading-relaxed text-ink-2"
                  >
                    <span className="font-display text-xl leading-none text-accent">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>

              <div className="mt-7 bg-ink text-paper">
                <div className="flex items-center justify-between gap-4 border-b border-paper/20 px-4 py-2.5">
                  <p className="caps text-paper/50">Menghitung SHA-1</p>
                  <p className="font-mono text-[10px] text-accent">Terminal</p>
                </div>
                <pre className="overflow-x-auto px-4 py-4 font-mono text-[12px] leading-relaxed text-paper/90">
                  <code>{`# PowerShell (Windows)
Get-FileHash .\\rom.gba -Algorithm SHA1

# macOS / Linux
shasum -a 1 rom.gba`}</code>
                </pre>
                <p className="border-t border-paper/15 px-4 py-3 text-xs leading-relaxed text-paper/55">
                  PowerShell menulis hash dengan huruf besar. Huruf besar dan
                  kecil dianggap sama saat membandingkan.
                </p>
              </div>
            </section>

            <section aria-labelledby="format" className="mt-14">
              <SectionTitle id="format" meta="02 · Tool">
                Format patch
              </SectionTitle>
              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted">
                Format menentukan tool yang dipakai. Jangan mengganti ekstensi
                berkas untuk memaksa tool tertentu.
              </p>

              <div className="mt-6 border-t-2 border-ink">
                {installGuideList.map((guide, index) => (
                  <details
                    key={guide.format}
                    className="group border-b border-line"
                    open={index === 0}
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-3.5 marker:content-none">
                      <span className="flex items-baseline gap-4">
                        <span className="w-10 shrink-0 font-mono text-[10px] uppercase text-muted">
                          {guide.format}
                        </span>
                        <span className="text-base font-semibold tracking-[-0.01em] group-hover:text-accent-deep">
                          {guide.title}
                        </span>
                      </span>
                      <span className="flex items-center gap-3">
                        <span className="hidden font-mono text-[10px] uppercase tracking-[0.08em] text-muted sm:inline">
                          {guide.tools.length} alat
                        </span>
                        <span
                          aria-hidden
                          className="font-mono text-lg leading-none text-accent transition-transform group-open:rotate-45"
                        >
                          +
                        </span>
                      </span>
                    </summary>

                    <div className="pb-5 pl-0 sm:pl-14">
                      <ol className="space-y-2.5 border-l-2 border-accent/25 pl-4">
                        {guide.steps.map((step, stepIndex) => (
                          <li
                            key={step}
                            className="grid grid-cols-[24px_1fr] gap-2 text-sm leading-relaxed text-ink-2"
                          >
                            <span className="pt-0.5 font-mono text-[10px] text-muted">
                              {String(stepIndex + 1).padStart(2, "0")}
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>

                      <p className="caps mt-5 text-muted">Alat</p>
                      <ul className="mt-2 flex flex-wrap gap-1.5">
                        {guide.tools.map((tool) => (
                          <li
                            key={tool.name}
                            className="border border-line px-2 py-1 text-xs text-ink-2"
                          >
                            {tool.name}
                            <span className="text-muted"> · {tool.platform}</span>
                          </li>
                        ))}
                      </ul>

                      {guide.caveat ? (
                        <p className="mt-4 max-w-xl border-l-2 border-accent pl-3 text-xs leading-relaxed text-muted">
                          {guide.caveat}
                        </p>
                      ) : null}
                    </div>
                  </details>
                ))}
              </div>
            </section>

            <section aria-labelledby="etika" className="mt-14">
              <SectionTitle id="etika" meta="03 · Batas">
                Etika dan legalitas
              </SectionTitle>
              <ul className="mt-6 space-y-3">
                {[
                  "Patch hanya untuk ROM atau ISO yang kamu miliki sendiri. Arsip ini tidak menyediakan berkas game.",
                  "Jangan mengunggah ulang ROM yang sudah dipatch. Itu sama dengan menyebarkan salinan game.",
                  "Jangan menjual patch buatan orang lain. Sebagian besar proyek komunitas dibuat gratis.",
                  "Sertakan kredit penerjemah saat membagikan ulang tautan, dan jangan mengubah isi patch tanpa izin.",
                ].map((item) => (
                  <li
                    key={item}
                    className="grid grid-cols-[18px_1fr] gap-3 text-sm leading-relaxed text-ink-2"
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

            <section aria-labelledby="masalah" className="mt-14">
              <SectionTitle id="masalah" meta="04 · Kalau gagal">
                Masalah umum
              </SectionTitle>
              <div className="mt-6 border-t-2 border-ink">
                {commonProblems.map((item) => (
                  <details key={item.question} className="group border-b border-line">
                    <summary className="flex cursor-pointer list-none items-baseline justify-between gap-4 py-3.5 marker:content-none">
                      <span className="text-sm font-semibold leading-relaxed tracking-[-0.01em] group-hover:text-accent-deep">
                        {item.question}
                      </span>
                      <span
                        aria-hidden
                        className="shrink-0 font-mono text-lg leading-none text-accent transition-transform group-open:rotate-45"
                      >
                        +
                      </span>
                    </summary>
                    <p className="max-w-[68ch] pb-4 text-sm leading-relaxed text-muted">
                      {item.answer}
                    </p>
                  </details>
                ))}
              </div>
            </section>

            <div className="mt-12 flex flex-wrap gap-3">
              <Link
                href="/patch"
                className="inline-flex h-11 items-center gap-2 bg-ink px-5 text-sm font-semibold text-paper transition-colors hover:bg-accent hover:text-accent-ink active:translate-y-px"
              >
                Buka katalog patch
                <ArrowRight size={14} weight="bold" aria-hidden />
              </Link>
              <Link
                href="/tentang"
                className="inline-flex h-11 items-center border-2 border-ink px-5 text-sm font-semibold transition-colors hover:bg-ink hover:text-paper active:translate-y-px"
              >
                Kebijakan arsip
              </Link>
            </div>
          </div>

          <aside className="hidden lg:block">
            <div className="sticky top-24 border-t-2 border-ink pt-3">
              <p className="caps text-muted">Di halaman ini</p>
              <nav aria-label="Daftar isi panduan" className="mt-3">
                <ul className="space-y-2.5 text-sm">
                  {toc.map((item, index) => (
                    <li key={item.href}>
                      <a
                        href={item.href}
                        className="group flex items-baseline gap-2.5 text-ink-2 decoration-1 underline-offset-4 hover:text-accent-deep hover:underline"
                      >
                        <span
                          aria-hidden
                          className="font-mono text-[10px] text-muted group-hover:text-accent-deep"
                        >
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
              <p className="mt-5 border-t border-line pt-3 text-xs leading-relaxed text-muted">
                Tidak ada tautan unduh tool di halaman ini. Ambil dari situs
                resmi masing-masing tool.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
