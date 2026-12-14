import type { PatchFormat } from "./types";

export interface InstallGuide {
  format: PatchFormat;
  title: string;
  tools: { name: string; platform: string; note?: string }[];
  steps: string[];
  caveat?: string;
}

export const installGuides: Record<PatchFormat, InstallGuide> = {
  ips: {
    format: "ips",
    title: "Patch IPS",
    tools: [
      { name: "Flips", platform: "Windows, macOS, Linux", note: "Paling praktis, mendukung IPS dan BPS." },
      { name: "Lunar IPS", platform: "Windows" },
      { name: "UniPatcher", platform: "Android" },
      { name: "Delta", platform: "iOS" },
    ],
    steps: [
      "Salin dump ROM ke folder kerja dan simpan satu cadangan utuh sebelum apa pun diubah.",
      "Buka tool patch, pilih patch .ips, lalu pilih ROM sumber. Jangan menimpa cadangan; simpan hasilnya sebagai berkas baru.",
      "Cocokkan region dan ukuran ROM dengan yang tercantum di halaman rilis. IPS tidak menyimpan checksum, jadi region yang salah tetap bisa diterapkan dan hasilnya rusak.",
      "Uji hasil patch di emulator atau perangkat asli. Kalau layar putih atau teks kacau, ulangi dari cadangan ROM.",
    ],
    caveat:
      "IPS tidak punya checksum internal. Kalau SHA-1 ROM tidak cocok, jangan lanjut.",
  },
  bps: {
    format: "bps",
    title: "Patch BPS",
    tools: [
      { name: "Flips", platform: "Windows, macOS, Linux" },
      { name: "beat", platform: "Windows, macOS, Linux" },
      { name: "UniPatcher", platform: "Android" },
    ],
    steps: [
      "Simpan cadangan ROM asli di luar folder kerja.",
      "Buka patch .bps di Flips atau beat, lalu pilih ROM sumber.",
      "BPS menyimpan checksum sumber dan hasil. Kalau tool menolak, berarti ROM kamu bukan dump yang dipakai pembuat patch.",
      "Simpan hasil sebagai berkas baru, lalu uji di emulator.",
    ],
    caveat:
      "Penolakan checksum bukan bug patch. Cari dump dengan region dan revisi yang sama.",
  },
  xdelta: {
    format: "xdelta",
    title: "Patch xdelta",
    tools: [
      { name: "xdelta3", platform: "Windows, macOS, Linux", note: "Baris perintah." },
      { name: "Delta Patcher", platform: "Windows", note: "Antarmuka grafis untuk xdelta." },
      { name: "UniPatcher", platform: "Android" },
    ],
    steps: [
      "Simpan cadangan image ROM atau ISO asli.",
      "Lewat antarmuka: buka patch .xdelta, pilih berkas sumber, lalu tentukan nama berkas hasil.",
      "Lewat terminal: xdelta3 -d -s rom_asli.nds patch.xdelta hasil.nds",
      "Pastikan ukuran hasil sama dengan yang diharapkan, lalu uji sebelum memindahkannya ke perangkat.",
    ],
    caveat:
      "xdelta hanya menerima berkas sumber yang persis sama dengan saat patch dibuat. Versi ROM berbeda satu byte saja akan gagal.",
  },
  ppf: {
    format: "ppf",
    title: "Patch PPF",
    tools: [
      { name: "PPF-O-Matic", platform: "Windows" },
      { name: "UniPatcher", platform: "Android" },
    ],
    steps: [
      "Simpan cadangan ISO asli.",
      "Buka ISO di PPF-O-Matic, pilih patch .ppf, lalu terapkan.",
      "Simpan sebagai ISO baru kalau tool mengizinkan; jangan langsung menimpa cadangan.",
      "Uji di emulator dengan pengaturan CD/DVD yang sama seperti game asli.",
    ],
    caveat:
      "PPF umumnya untuk image CD. Pastikan format image (ISO/BIN/CUE) sesuai dengan yang dipakai pembuat patch.",
  },
  other: {
    format: "other",
    title: "Patch khusus PC",
    tools: [
      { name: "Arsip (7-Zip, WinRAR)", platform: "Windows" },
      { name: "Installer bawaan", platform: "Windows", note: "Ikuti README dari pembuat patch." },
    ],
    steps: [
      "Cadangkan folder game sebelum menyalin berkas apa pun.",
      "Baca README di dalam paket patch. Urutan penyalinan berkas biasanya penting.",
      "Salin berkas ke folder yang diminta, atau jalankan installer bila disediakan.",
      "Jalankan game dan cek versi di menu. Kalau gagal, kembalikan folder dari cadangan.",
    ],
    caveat:
      "Patch PC tidak selalu reversible. Cadangan folder game lebih penting daripada patch-nya.",
  },
};

export const installGuideList = Object.values(installGuides);
