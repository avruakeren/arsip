import type { Project } from "@/lib/types";

/**
 * Template entri katalog. Tidak diimpor aplikasi — salin objek ini ke
 * content/projects.ts, ganti isinya, lalu hapus komentar yang tidak perlu.
 * Field opsional boleh dihilangkan; section terkait otomatis tidak dirender.
 */
export const projectTemplate: Project = {
  slug: "judul-game",
  catalogNo: "AP-006",
  titleEn: "Game Title",
  titleJp: "ゲームタイトル",
  platform: "snes",
  teamSlug: "slug-tim",
  developer: "Developer",
  publisher: "Publisher",
  year: 1995,
  genres: ["RPG"],
  status: "in_progress",
  progressPct: 12.5,
  progressNote: "Bagian yang sudah selesai dan yang masih tersisa.",
  dialogue: { done: 120, total: 2400, unit: "baris" },

  // Opsional: taruh file asli di public/tangkapan/, jangan hasil generate.
  screenshots: [
    {
      src: "/tangkapan/judul-game-01.webp",
      width: 1280,
      height: 853,
      alt: "Dialog pembuka dengan teks bahasa Indonesia.",
      caption: "Dialog pembuka, bab 1",
    },
  ],

  // Opsional: rincian per kategori, angka harus bisa dijelaskan.
  coverage: [
    { label: "Dialog cerita", pct: 12.5, note: "120 dari 2.400 baris" },
    { label: "Menu dan UI", pct: 0, note: "Belum dimulai" },
  ],

  summary: "Satu kalimat untuk baris katalog.",
  description: ["Paragraf pertama.", "Paragraf kedua."],
  updatedAt: "2026-12-14",
  releases: [
    {
      version: "v0.1",
      releasedAt: "2026-12-14",
      format: "ips",
      filesizeBytes: 123456,
      baseRomRegion: "USA",
      baseRomSha1: "0000000000000000000000000000000000000000",
      summary: "Ringkasan rilis ini.",
      notes: ["Poin perubahan pertama."],
      requirements: ["Dump ROM region USA.", "Aplikator IPS: Flips."],
      install: {
        tool: "Flips",
        steps: [
          "Cadangkan ROM, lalu simpan salinan kerja terpisah.",
          "Cocokkan SHA-1 ROM dengan nilai di halaman rilis.",
          "Terapkan patch ke salinan ROM, bukan berkas asli.",
          "Uji di emulator atau perangkat sebelum dipakai.",
        ],
        notes: ["Catatan khusus rilis ini, mis. region yang didukung."],
      },
      links: [
        {
          label: "Unduh v0.1",
          url: null,
          host: "github.com",
          verified: false,
        },
      ],
    },
  ],
  updates: [
    {
      date: "2026-12-14",
      title: "Rilis v0.1",
      body: "Ringkasan perubahan rilis pertama.",
    },
  ],
};
