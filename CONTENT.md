# Mengelola konten

Situs ini punya dua sumber data. Tanpa konfigurasi apa pun, katalog dibaca dari
`content/projects.ts`. Kalau env Supabase diisi, katalog dibaca dari database.

## 1. Menambah proyek tanpa Supabase

Edit `content/projects.ts`, tambahkan satu objek `Project`. Salinan lengkap
dengan komentar ada di `content/_template.ts` — tinggal disalin, tidak diimpor
aplikasi.

| Field | Isi |
| --- | --- |
| `slug` | URL halaman, huruf kecil dan tanda hubung. |
| `catalogNo` | Nomor katalog, lanjutkan urutan `AP-00x`. |
| `titleEn` / `titleJp` | Judul resmi. `titleJp` opsional. |
| `platform` | Slug platform: `gba`, `snes`, `nds`, `psp`, `ps1`, `pc`. |
| `teamSlug` | Slug dari `content/teams.ts`. Tambahkan timnya dulu. |
| `developer`, `publisher`, `year`, `genres` | Informasi game. |
| `status` | `released`, `in_progress`, `hiatus`, atau `cancelled`. |
| `progressPct` | 0–100. Harus mencerminkan bagian yang benar-benar selesai. |
| `dialogue` | Opsional: `{ done, total, unit }` untuk hitungan baris/bab. |
| `summary` | Satu kalimat untuk kartu katalog. |
| `description` | Array paragraf untuk halaman proyek. |
| `screenshots` | Opsional: `{ src, width, height, alt, caption? }`. File di `public/tangkapan/`. |
| `coverage` | Opsional: `{ label, pct, note? }` per kategori terjemahan. |
| `isSample` | `true` hanya untuk entri contoh. Badge "Contoh" akan muncul. |
| `updatedAt` | Tanggal ISO `YYYY-MM-DD`, dipakai untuk urutan dan sitemap. |
| `releases` | Array rilis. Lihat di bawah. |
| `updates` | Array catatan perubahan: `{ date, title, body }`. |

Satu rilis berisi `version`, `releasedAt`, `format` (`ips`, `bps`, `xdelta`,
`ppf`, `other`), `filesizeBytes`, `baseRomRegion`, `baseRomSha1`, `notes`,
`requirements`, dan `links`. Opsional: `install` berisi `{ tool?, steps, notes? }`
untuk petunjuk pemasangan khusus rilis itu. Langkah pertama yang `verified`
pada rilis terbaru otomatis jadi tombol unduh utama; sisanya tampil sebagai
baris tautan.

Link unduh wajib memakai `https` dan mengarah ke penyimpanan pembuat patch:

```ts
links: [
  {
    label: "GitHub Releases v0.1",
    url: "https://github.com/<user>/<repo>/releases/tag/v0.1",
    host: "github.com",
    verified: true,
  },
]
```

- `verified: true` hanya kalau kamu sudah memeriksa isi tautan.
- Host di luar daftar `TRUSTED_HOSTS` (`lib/format.ts`) tetap tampil, tetapi
  ditandai "host belum terverifikasi".
- Kalau tautan belum ada, kirim `url: null`. UI akan menampilkan "belum
  tersedia" tanpa tautan palsu.

Tim ditambahkan di `content/teams.ts`. Platform baru ditambahkan di
`content/platforms.ts` lalu dipakai sebagai `platform.slug`.

## 2. Menyambungkan Supabase

1. Buat project gratis di <https://supabase.com>.
2. Buka SQL Editor, jalankan isi `supabase/schema.sql`, lalu `supabase/seed.sql`.
3. Salin **Project URL** dan **anon public key** dari Settings → API.
4. Isi env lokal (`.env.local`):

```bash
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxxx
```

5. Tambahkan dua env yang sama di Vercel → Project → Settings → Environment
   Variables, lalu redeploy.

Situs membaca view `public.projects_full`, yang mengembalikan JSON dengan bentuk
sama seperti tipe `Project`. Kalau query gagal, situs jatuh ke seed lokal dan
mencetak satu peringatan di log — bukan halaman error.

Semua tabel memakai RLS read-only untuk `anon`. Penulisan dilakukan lewat
Supabase Studio (Table Editor) atau service role. Jangan menaruh service role
key di env `NEXT_PUBLIC_*`.

## 3. Menambah rilis baru

1. Tambah baris di `releases` (atau array `releases` pada seed).
2. Perbarui `progress_pct`, `dialogue_done`, dan `updated_at` proyek.
3. Tambah link di `release_links` dengan `verified = true` setelah diperiksa.
4. Tambah catatan di `project_updates` supaya riwayat proyek terlihat.
5. Perbarui `coverage` dan `install` kalau rincian atau langkahnya berubah.

`updated_at` juga otomatis diisi tanggal hari ini oleh trigger setiap kali baris
proyek diubah.

## 4. Aturan konten

- Jangan pernah mengunggah ROM, ISO, atau berkas patch ke repo ini. Hanya
  tautan.
- Setiap rilis sebaiknya punya `baseRomSha1`. Tanpa checksum, pengguna tidak
  bisa memastikan dump yang benar.
- Progres harus bisa dijelaskan. Jangan membulatkan 1,2% menjadi 2%.
- Entri contoh wajib `isSample: true`, dan tidak boleh diberi tautan unduh.
- Screenshot harus tangkapan asli karyamu sendiri, disimpan di
  `public/tangkapan/` sebagai webp, dengan `alt` yang menjelaskan isi. Jangan
  memakai mockup atau gambar hasil generate.
- `coverage` diisi per kategori dan angkanya harus bisa dijelaskan. Kalau satu
  kategori belum disentuh, tulis `pct: 0` dengan catatan "Belum dimulai".
- Kalau memakai terjemahan orang lain, cantumkan izin dan kredit di deskripsi.

## 5. Deploy

```bash
npm run build
npm run start
```

Di Vercel: import repo, framework terdeteksi otomatis, isi `NEXT_PUBLIC_SITE_URL`
dengan domain final. Tidak ada build step tambahan.

## 6. Fase berikutnya

Struktur sekarang sengaja read-only. Untuk fase 2, tabel yang perlu ditambah:
`profiles`, `comments`, `ratings`, `submissions`, dan `download_events`. Halaman
`/kirim` sudah menyiapkan daftar data yang harus dikumpulkan sebelum formulir
dibuka.
