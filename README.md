# Arsip Patch ID

Katalog patch terjemahan bahasa Indonesia lintas platform. Setiap entri mencatat
format patch, region ROM, SHA-1 sumber, status pengerjaan, dan tautan unduh
eksternal. Situs tidak menyimpan ROM atau berkas patch.

## Stack

- Next.js 16 (App Router, Server Components, ISR)
- React 19 + TypeScript
- Tailwind CSS 4
- Supabase (opsional) — katalog tetap jalan tanpa backend

## Menjalankan

```bash
npm install
cp .env.example .env.local   # opsional, lihat catatan di bawah
npm run dev
```

Buka <http://localhost:3000>.

```bash
npm run build
npm run lint
```

## Sumber data

- Default: `content/projects.ts` (+ `platforms.ts`, `teams.ts`).
- Dengan env Supabase: view `public.projects_full`.
- Kalau query Supabase gagal, situs kembali ke seed lokal.

Langkah lengkap ada di [CONTENT.md](./CONTENT.md), termasuk cara menambah proyek,
rilis, tautan, dan menyambungkan Supabase.

## Halaman

| Route | Isi |
| --- | --- |
| `/` | Ringkasan arsip, pencarian, proyek terbaru, proyek berjalan |
| `/patch` | Katalog dengan pencarian dan filter platform/status/format |
| `/patch/[slug]` | Lembar proyek: status, rilis, checksum, peta patch, riwayat |
| `/tim` | Daftar tim dan penerjemah |
| `/tim/[slug]` | Profil tim dan proyeknya |
| `/panduan` | Verifikasi ROM, format patch, etika, masalah umum |
| `/tentang` | Kebijakan arsip dan batasan fase 1 |
| `/kirim` | Rencana formulir pengiriman (belum dibuka) |

## Struktur

```
app/            rute dan metadata
components/     header, footer, baris katalog, filter, badge, peta patch
content/        seed katalog
lib/            tipe, query, data adapter, panduan, format
supabase/       schema.sql + seed.sql
```

## Peta patch

Halaman detail proyek bisa memperlihatkan peta blok byte dari berkas patch
sungguhan. Peta hanya menyimpan offset dan panjang blok, bukan isi ROM.

```bash
node scripts/parse-ips.mjs ../summon-night-id/build/swordcraft-id.ips \
  summon-night-swordcraft-story 8388608 \
  content/patch-maps/summon-night-swordcraft-story.json
```

Hasilnya dibaca oleh `lib/patch-map.ts`. Proyek tanpa peta tetap tampil normal.

## Prinsip

1. Patch, bukan ROM.
2. Setiap rilis mencantumkan region dan hash ROM dasar bila tersedia.
3. Progres dilaporkan apa adanya.
4. Entri contoh selalu diberi badge "Contoh" dan tanpa tautan unduh.

## Deploy

Vercel: import repo, isi `NEXT_PUBLIC_SITE_URL`, deploy. Variabel Supabase
opsional. Detail di [CONTENT.md](./CONTENT.md).
