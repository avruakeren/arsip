# Mengelola konten

Ada dua jalur admin: **mode lokal** (tanpa Supabase, jalan di PC pengelola)
dan **Supabase** (jalan di mana saja). Situs publik selalu read-only.

## 1a. Mode lokal (tanpa Supabase, disarankan untuk mulai)

Kalau anon key Supabase dikosongkan dan `ADMIN_LOCAL=1`, panel `/admin`
berjalan penuh di mesin yang menjalankan `npm run dev` / `npm run start`:

1. Isi `.env.local`: `ADMIN_LOCAL=1` dan `ADMIN_PASSWORD=<password pilihanmu>`.
2. Buka `/masuk` di localhost, login dengan password itu (cookie 30 hari).
3. Submit entri seperti biasa. Data ditulis ke `content/local-db.json`,
   screenshot ke `public/tangkapan/<slug>/`.
4. Commit dan push file-file itu — Vercel membaca `local-db.json` yang sama,
   jadi entri langsung tayang setelah deploy.
5. Mengisi anon key Supabase otomatis mematikan mode lokal (Supabase menang).

Mode ini hanya untuk satu PC yang menjalankan server. Jangan aktifkan
`ADMIN_LOCAL` di Vercel: filesystem serverless tidak persisten.

## 1. Menyiapkan Supabase dan panel admin

1. Buat project gratis di <https://supabase.com>.
2. Buka SQL Editor, jalankan `supabase/schema.sql`, lalu `supabase/seed.sql`.
   Seed wajib supaya lima entri lama tetap ada setelah database jadi sumber
   utama.
3. Authentication → Users → **Add user**. Isi email dan password. Lalu matikan
   pendaftaran publik di Authentication → Providers → Email.
4. Bucket `screenshots` dibuat otomatis oleh `schema.sql` (public read, tulis
   hanya untuk authenticated). Kalau project sudah lama, jalankan ulang skema;
   semua perintahnya idempoten.
5. Salin **Project URL** dan **anon public key** dari Settings → API, lalu isi
   `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxxx
```

6. Jalankan `npm run dev`, buka `/masuk`, dan login dengan akun langkah 3.
7. Tambahkan dua env yang sama di Vercel → Settings → Environment Variables,
   lalu redeploy.

Catatan keamanan:

- Semua user `authenticated` dianggap admin karena pendaftaran publik dimatikan.
  Jangan buat akun untuk orang yang tidak boleh menulis.
- Jangan pernah menaruh service role key di env `NEXT_PUBLIC_*`.
- `/admin` dan `/masuk` tidak ditautkan dari navigasi publik dan diblok di
  `robots.txt`, tetapi bukan pengganti autentikasi.

Kalau env kosong, situs tetap jalan dari seed dan `/admin` menampilkan panduan
setup. Formulir tidak aktif.

## 2. Menambah atau mengedit entri lewat `/admin`

- `/admin` — daftar entri, status, tanggal update, dan tombol hapus.
- `/admin/baru` — formulir entri kosong. Nomor katalog diisi otomatis.
- `/admin/[slug]` — edit entri yang sudah ada.

Bagian formulir:

1. **Identitas** — judul, slug, nomor katalog, platform, tim, status, tahun,
   developer, publisher, genre. Kalau tim belum ada, pilih “Tim baru…” dan isi
   namanya; tim dibuat otomatis.
2. **Progres** — persen total, catatan, hitungan dialog, dan cakupan per
   kategori.
3. **Deskripsi** — ringkasan satu kalimat dan paragraf (satu paragraf per baris).
4. **Tangkapan layar** — unggah JPG/PNG/WebP maksimal 5 MB. Berkas masuk ke
   bucket `screenshots`, bukan repo. Alt wajib; caption opsional. Ukuran gambar
   dibaca otomatis oleh browser.
5. **Rilis & tautan** — bisa ditambah dan dihapus. Satu rilis berisi versi,
   tanggal, format, ukuran byte, region ROM, SHA-1, catatan perubahan,
   kebutuhan, langkah pemasangan, dan beberapa tautan mirror.
6. **Riwayat** — catatan perubahan proyek.

Aturan teknis:

- SHA-1 wajib 40 karakter hex; disimpan huruf besar.
- Tautan wajib `https://`. Kosongkan URL kalau belum ada; jangan mengarang.
- `verified` hanya dicentang setelah kamu memeriksa isi tautan sendiri.
- Slug dikunci saat mengedit supaya URL lama tidak mati.
- Nomor katalog harus unik dengan format `AP-000`.
- Gambar yang dihapus dari formulir tidak otomatis dihapus dari Storage; hapus
  manual di dashboard Supabase kalau perlu.
- Tidak ada status draf. Sekali simpan, entri langsung tayang.
- Menghapus entri juga menghapus rilis, tautan, riwayat, dan gambar di folder
  Storage slug tersebut.

## 3. Menambah proyek tanpa Supabase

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
| `progressPct` | Opsional: 0–100 bila sudah dicatat. Kosongkan bila belum ada data. |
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

## 4. Menambah rilis baru lewat database

Kalau tidak memakai `/admin`, cara manualnya:

1. Tambah baris di `releases` (atau array `releases` pada seed).
2. Tambah link di `release_links` dengan `verified = true` setelah diperiksa.
3. Perbarui `progress_pct`, `dialogue_done`, `coverage`, dan `install` proyek.
4. Tambah catatan di `project_updates` supaya riwayat proyek terlihat.

`updated_at` otomatis diisi tanggal hari ini oleh trigger setiap kali baris
proyek diubah. Setelah menulis langsung ke database, halaman publik memakai
`revalidate = 300`, jadi perubahan muncul paling lambat lima menit atau setelah
simpan lewat `/admin`.

## 5. Aturan konten

- Jangan pernah mengunggah ROM, ISO, atau berkas patch ke repo maupun Storage.
  Hanya tautan.
- Setiap rilis sebaiknya punya `baseRomSha1`. Tanpa checksum, pengguna tidak
  bisa memastikan dump yang benar.
- Progres harus bisa dijelaskan. Jangan membulatkan 1,2% menjadi 2%.
- Entri contoh wajib `isSample: true`, dan tidak boleh diberi tautan unduh.
- Screenshot harus tangkapan asli karyamu sendiri. Lewat admin, berkas masuk ke
  bucket `screenshots`. Untuk seed manual, simpan sebagai webp di
  `public/tangkapan/`. Jangan memakai mockup atau gambar hasil generate.
- `coverage` diisi per kategori dan angkanya harus bisa dijelaskan. Kalau satu
  kategori belum disentuh, tulis `pct: 0` dengan catatan "Belum dimulai".
- Kalau memakai terjemahan orang lain, cantumkan izin dan kredit di deskripsi.

## 6. Deploy

```bash
npm run build
npm run start
```

Di Vercel: import repo, framework terdeteksi otomatis, isi `NEXT_PUBLIC_SITE_URL`
dengan domain final dan dua env Supabase. Tidak ada build step tambahan.

## 7. Fase berikutnya

Panel `/admin` hanya untuk pengelola. Kalau nanti orang lain boleh mengirim,
jangan langsung tayang: tambah tabel `submissions` dengan status `pending`,
formulir publik tanpa akun, rate limit, dan persetujuan manual. Tabel lain yang
masih ditunda: `profiles`, `comments`, `ratings`, dan `download_events`.
