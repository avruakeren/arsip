import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle } from "@phosphor-icons/react/dist/ssr";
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

export default function PanduanPage() {
  return (
    <div className="mx-auto max-w-6xl px-5">
      <div className="grid gap-12 py-12 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-16">
        <div>
          <header className="max-w-2xl">
            <p className="label-mono text-muted">Panduan</p>
            <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-balance-tight sm:text-4xl">
              Cara memasang patch tanpa merusak ROM.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
              Empat hal yang perlu dicek sebelum patch: region, revisi, hash,
              dan format. Sisanya urusan tool.
            </p>
          </header>

          <section aria-labelledby="urutan" className="mt-12">
            <h2
              id="urutan"
              className="flex items-baseline gap-3 border-b border-line pb-2 text-xl font-semibold tracking-tight"
            >
              <span className="label-mono text-muted">01</span>
              Urutan yang aman
            </h2>
            <ol className="mt-5 space-y-3">
              {safeOrder.map((step, index) => (
                <li
                  key={step}
                  className="grid grid-cols-[28px_1fr] gap-3 text-sm leading-relaxed text-ink-soft"
                >
                  <span className="pt-0.5 font-mono text-[11px] text-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>

            <div className="mt-6 border border-line bg-paper-deep/30 p-4">
              <p className="label-mono text-muted">Menghitung SHA-1</p>
              <pre className="mt-2 overflow-x-auto font-mono text-xs leading-relaxed text-ink-soft">
                <code>{`# PowerShell (Windows)
Get-FileHash .\\rom.gba -Algorithm SHA1

# macOS / Linux
shasum -a 1 rom.gba`}</code>
              </pre>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                PowerShell menulis hash dengan huruf besar. Huruf besar dan
                kecil dianggap sama saat membandingkan.
              </p>
            </div>
          </section>

          <section aria-labelledby="format" className="mt-12">
            <h2
              id="format"
              className="flex items-baseline gap-3 border-b border-line pb-2 text-xl font-semibold tracking-tight"
            >
              <span className="label-mono text-muted">02</span>
              Format patch
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
              Format menentukan tool yang dipakai. Jangan mengganti ekstensi
              berkas untuk memaksa tool tertentu.
            </p>

            <div className="mt-5 space-y-3">
              {installGuideList.map((guide, index) => (
                <details
                  key={guide.format}
                  className="border border-line bg-paper"
                  open={index === 0}
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 marker:content-none">
                    <span className="font-medium tracking-tight">
                      {guide.title}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                      {guide.tools.length} alat
                    </span>
                  </summary>
                  <div className="border-t border-line px-4 py-4">
                    <ol className="space-y-2.5">
                      {guide.steps.map((step, stepIndex) => (
                        <li
                          key={step}
                          className="grid grid-cols-[22px_1fr] gap-2 text-sm leading-relaxed text-ink-soft"
                        >
                          <span className="pt-0.5 font-mono text-[10px] text-muted">
                            {String(stepIndex + 1).padStart(2, "0")}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>

                    <p className="label-mono mt-5 text-muted">Alat</p>
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {guide.tools.map((tool) => (
                        <li
                          key={tool.name}
                          className="border border-line px-2 py-1 text-xs text-ink-soft"
                        >
                          {tool.name}
                          <span className="text-muted"> · {tool.platform}</span>
                        </li>
                      ))}
                    </ul>

                    {guide.caveat ? (
                      <p className="mt-4 border-l-2 border-warn/50 pl-3 text-xs leading-relaxed text-muted">
                        {guide.caveat}
                      </p>
                    ) : null}
                  </div>
                </details>
              ))}
            </div>
          </section>

          <section aria-labelledby="etika" className="mt-12">
            <h2
              id="etika"
              className="flex items-baseline gap-3 border-b border-line pb-2 text-xl font-semibold tracking-tight"
            >
              <span className="label-mono text-muted">03</span>
              Etika dan legalitas
            </h2>
            <ul className="mt-5 space-y-3">
              {[
                "Patch hanya untuk ROM atau ISO yang kamu miliki sendiri. Arsip ini tidak menyediakan berkas game.",
                "Jangan mengunggah ulang ROM yang sudah dipatch. Itu sama dengan menyebarkan salinan game.",
                "Jangan menjual patch buatan orang lain. Sebagian besar proyek komunitas dibuat gratis.",
                "Sertakan kredit penerjemah saat membagikan ulang tautan, dan jangan mengubah isi patch tanpa izin.",
              ].map((item) => (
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

          <section aria-labelledby="masalah" className="mt-12">
            <h2
              id="masalah"
              className="flex items-baseline gap-3 border-b border-line pb-2 text-xl font-semibold tracking-tight"
            >
              <span className="label-mono text-muted">04</span>
              Masalah umum
            </h2>
            <div className="mt-5 space-y-3">
              {commonProblems.map((item) => (
                <details key={item.question} className="border border-line bg-paper">
                  <summary className="cursor-pointer list-none px-4 py-3 text-sm font-medium marker:content-none">
                    {item.question}
                  </summary>
                  <p className="border-t border-line px-4 py-3 text-sm leading-relaxed text-muted">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>

          <div className="mt-12 flex flex-wrap gap-3">
            <Link
              href="/patch"
              className="inline-flex h-10 items-center gap-2 bg-ink px-4 text-sm font-medium text-paper hover:bg-ink-soft"
            >
              Buka katalog patch
              <ArrowRight size={14} weight="bold" aria-hidden />
            </Link>
            <Link
              href="/tentang"
              className="inline-flex h-10 items-center border border-line px-4 text-sm font-medium text-ink-soft hover:border-ink/40 hover:text-ink"
            >
              Kebijakan arsip
            </Link>
          </div>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-24 border border-line bg-paper-deep/25 p-4">
            <p className="label-mono text-muted">Di halaman ini</p>
            <nav aria-label="Daftar isi panduan" className="mt-3">
              <ul className="space-y-2 text-sm">
                {[
                  { href: "#urutan", label: "Urutan yang aman" },
                  { href: "#format", label: "Format patch" },
                  { href: "#etika", label: "Etika dan legalitas" },
                  { href: "#masalah", label: "Masalah umum" },
                ].map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className="text-ink-soft decoration-1 underline-offset-4 hover:text-ink hover:underline"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <p className="mt-4 border-t border-line pt-3 text-xs leading-relaxed text-muted">
              Tidak ada tautan unduh tool di halaman ini. Ambil dari situs resmi
              masing-masing tool.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
