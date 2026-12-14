import type { Project } from "@/lib/types";

/**
 * Katalog fase 1. Sumber utama halaman: file ini, kecuali env Supabase diisi
 * (lihat lib/data.ts). Entri bertanda isSample hanya untuk contoh tata letak.
 */
export const projects: Project[] = [
  {
    slug: "summon-night-swordcraft-story",
    catalogNo: "AP-001",
    titleEn: "Summon Night: Swordcraft Story",
    titleJp: "サモンナイト クラフトソード物語",
    platform: "gba",
    teamSlug: "proyek-summon-night-id",
    developer: "Flight-Plan",
    publisher: "Banpresto / Atlus",
    year: 2003,
    genres: ["RPG", "Action"],
    status: "in_progress",
    progressPct: 1.2,
    progressNote:
      "Baru dialog. Menu, nama item, dan teks sistem belum diterjemahkan.",
    dialogue: { done: 371, total: 29796, unit: "baris" },
    coverage: [
      {
        label: "Dialog cerita",
        pct: 1.2,
        note: "371 dari 29.796 baris, tersebar di 26 blok.",
      },
      {
        label: "Menu, item, dan grafis",
        pct: 0,
        note: "Belum dimulai.",
      },
    ],
    summary:
      "Terjemahan dialog Summon Night: Swordcraft Story (GBA) ke bahasa Indonesia. Rilis bertahap, patch IPS, tanpa ROM.",
    description: [
      "Proyek perorangan yang menerjemahkan dialog Summon Night: Swordcraft Story versi USA ke bahasa Indonesia. Nada terjemahan dibuat santai dan mengikuti Rasho sebagai protagonis laki-laki.",
      "Patch masih tahap awal: 371 dari 29.796 baris dialog sudah diterjemahkan, tersebar di 26 blok. Teks di luar dialog belum disentuh, jadi menu dan nama item masih bahasa Inggris.",
      "ROM sumber tidak ikut dibagikan. Patch IPS hanya bisa dipakai pada dump ROM USA yang sah, dengan SHA-1 yang tercantum di bawah. Setiap rilis melewati pemeriksaan ukuran blok, batas 36 karakter per baris, dan pembacaan ulang hasil rebuild.",
    ],
    featured: true,
    updatedAt: "2026-12-14",
    releases: [
      {
        version: "v0.1",
        releasedAt: "2026-12-14",
        format: "ips",
        filesizeBytes: 234387,
        baseRomRegion: "USA",
        baseRomSha1: "3FA7E703D48E070D9C762C2404E91A566A50166E",
        summary:
          "Rilis uji: 26 blok dialog pertama. Pipeline penuh sudah lolos verifikasi.",
        notes: [
          "371 baris dialog diterjemahkan (26 blok).",
          "Ukuran ROM tidak berubah; tiap blok dikompresi ulang di slot aslinya.",
          "verify.py lolos: jumlah blok, LZ77 round-trip, batas 36 karakter per baris, dan pembacaan ulang terjemahan.",
          "Nama karakter dan istilah dunia tetap bahasa Inggris. Proyek ini memakai protagonis laki-laki (Rasho).",
        ],
        requirements: [
          "Dump ROM Summon Night: Swordcraft Story (USA), 8.388.608 byte.",
          "Aplikator IPS: Flips, Lunar IPS, atau UniPatcher di Android.",
        ],
        install: {
          tool: "Flips, Lunar IPS, atau UniPatcher",
          steps: [
            "Cadangkan ROM USA 8.388.608 byte, lalu simpan salinan kerja terpisah dari berkas asli.",
            "Cocokkan SHA-1 ROM dengan nilai yang tercantum di rilis ini.",
            "Terapkan patch IPS ke salinan ROM. Berkas asli jangan disentuh.",
            "Uji di emulator: buka dialog awal dan pastikan teks tidak terpotong.",
          ],
          notes: [
            "Patch hanya cocok untuk ROM USA. Region lain akan menghasilkan teks rusak.",
            "Ukuran ROM tidak berubah setelah ditambal; tiap blok ditulis di slot aslinya.",
          ],
        },
        links: [
          {
            label: "Tautan belum dipublikasikan",
            url: null,
            host: "—",
            verified: false,
          },
        ],
      },
    ],
    updates: [
      {
        date: "2026-12-14",
        title: "v0.1: pipeline terbukti end-to-end",
        body: "Ekstraksi 29.796 baris, rekompresi LZ77 per blok, rebuild, verifikasi, dan pembuatan IPS berjalan tanpa error. 26 blok pertama sudah masuk ke patch.",
      },
      {
        date: "2026-12-10",
        title: "Batas 36 karakter per baris",
        body: "Kotak dialog hanya muat 36 karakter. Semua batch divalidasi terhadap batas itu sebelum digabung, jadi tidak ada teks yang terpotong.",
      },
    ],
  },
  {
    slug: "live-a-live",
    catalogNo: "AP-002",
    titleEn: "Live A Live",
    titleJp: "ライブ・ア・ライブ",
    platform: "snes",
    teamSlug: "tim-contoh",
    developer: "Square",
    publisher: "Square",
    year: 1994,
    genres: ["RPG", "Tactical"],
    status: "released",
    progressPct: 100,
    summary:
      "Entri contoh proyek yang sudah selesai. Dipakai untuk memperlihatkan status rilis penuh di katalog.",
    description: [
      "Entri contoh. Halaman ini memperlihatkan bagaimana proyek berstatus rilis penuh ditampilkan, termasuk rilis terakhir dan catatan pemasangan.",
      "Bukan rilis nyata. Tidak ada tautan unduh, dan seluruh angka di sini hanya ilustrasi tata letak.",
    ],
    isSample: true,
    updatedAt: "2026-11-02",
    releases: [
      {
        version: "v1.0",
        releasedAt: "2026-10-28",
        format: "bps",
        filesizeBytes: 184320,
        baseRomRegion: "Japan",
        baseRomSha1: null,
        summary: "Contoh rilis penuh.",
        notes: ["Entri contoh: seluruh isi rilis ini fiktif."],
        requirements: ["Dump ROM region Japan.", "Aplikator BPS: Flips atau UniPatcher."],
        links: [
          { label: "Tautan contoh", url: null, host: "—", verified: false },
        ],
      },
    ],
    updates: [],
  },
  {
    slug: "the-world-ends-with-you",
    catalogNo: "AP-003",
    titleEn: "The World Ends with You",
    titleJp: "すばらしきこのせかい",
    platform: "nds",
    teamSlug: "tim-contoh",
    developer: "Jupiter",
    publisher: "Square Enix",
    year: 2007,
    genres: ["RPG", "Action"],
    status: "hiatus",
    progressPct: 42,
    progressNote: "Proyek berhenti sementara. Berkas mentah tetap diarsipkan.",
    summary:
      "Entri contoh proyek hiatus, untuk memperlihatkan bagaimana status jeda ditampilkan.",
    description: [
      "Entri contoh. Status hiatus dipakai ketika proyek berhenti sementara tetapi berkas dan catatannya tetap disimpan.",
      "Bukan rilis nyata. Tidak ada tautan unduh.",
    ],
    isSample: true,
    updatedAt: "2026-10-19",
    releases: [
      {
        version: "v0.4",
        releasedAt: "2026-08-30",
        format: "xdelta",
        filesizeBytes: 2516582,
        baseRomRegion: "USA",
        baseRomSha1: null,
        summary: "Contoh rilis parsial.",
        notes: ["Entri contoh: seluruh isi rilis ini fiktif."],
        requirements: ["Dump ROM region USA.", "xdelta3 atau UniPatcher."],
        links: [],
      },
    ],
    updates: [],
  },
  {
    slug: "persona-3-portable",
    catalogNo: "AP-004",
    titleEn: "Persona 3 Portable",
    titleJp: "ペルソナ3 ポータブル",
    platform: "psp",
    teamSlug: "tim-contoh",
    developer: "Atlus",
    publisher: "Atlus",
    year: 2009,
    genres: ["RPG"],
    status: "in_progress",
    progressPct: 8,
    progressNote: "Alur awal dan menu sistem sudah masuk. Dialog bebas belum.",
    summary:
      "Entri contoh proyek baru berjalan, untuk memperlihatkan progres rendah di katalog.",
    description: [
      "Entri contoh. Dipakai untuk menguji tampilan progres kecil dan format xdelta pada platform PSP.",
      "Bukan rilis nyata. Tidak ada tautan unduh.",
    ],
    isSample: true,
    updatedAt: "2026-12-01",
    releases: [
      {
        version: "v0.2",
        releasedAt: "2026-11-21",
        format: "xdelta",
        filesizeBytes: 1153434,
        baseRomRegion: "USA",
        baseRomSha1: null,
        summary: "Contoh rilis awal.",
        notes: ["Entri contoh: seluruh isi rilis ini fiktif."],
        requirements: ["Dump ISO USA.", "xdelta3 atau UniPatcher."],
        links: [],
      },
    ],
    updates: [],
  },
  {
    slug: "cave-story",
    catalogNo: "AP-005",
    titleEn: "Cave Story",
    platform: "pc",
    teamSlug: "tim-contoh",
    developer: "Studio Pixel",
    publisher: "Studio Pixel",
    year: 2004,
    genres: ["Action", "Platformer"],
    status: "released",
    progressPct: 100,
    summary:
      "Entri contoh platform PC: patch berbasis berkas data, bukan image ROM.",
    description: [
      "Entri contoh untuk platform PC. Patch PC umumnya berupa berkas data atau paket instalasi, bukan image ROM.",
      "Bukan rilis nyata. Tidak ada tautan unduh.",
    ],
    isSample: true,
    updatedAt: "2026-09-12",
    releases: [
      {
        version: "v1.0",
        releasedAt: "2026-09-12",
        format: "other",
        filesizeBytes: 51200,
        baseRomRegion: "DRM-free",
        baseRomSha1: null,
        summary: "Contoh paket data untuk versi PC.",
        notes: ["Entri contoh: seluruh isi rilis ini fiktif."],
        requirements: ["Salinan Cave Story versi gratis dari situs resmi."],
        links: [],
      },
    ],
    updates: [],
  },
];

export const seedProjects = projects;
