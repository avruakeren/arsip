-- Seed awal: proyek Summon Night dari catatan pipeline asli.
-- Jalankan setelah schema.sql. Aman diulang.

insert into public.platforms (slug, name, short, family, default_format) values
  ('gba', 'Game Boy Advance', 'GBA', 'Nintendo', 'ips'),
  ('snes', 'Super Nintendo', 'SNES', 'Nintendo', 'bps'),
  ('nds', 'Nintendo DS', 'NDS', 'Nintendo', 'xdelta'),
  ('psp', 'PlayStation Portable', 'PSP', 'Sony', 'xdelta'),
  ('ps1', 'PlayStation', 'PS1', 'Sony', 'ppf'),
  ('pc', 'Windows / PC', 'PC', 'PC', 'other')
on conflict (slug) do nothing;

insert into public.teams (slug, name, description, links) values
  (
    'proyek-summon-night-id',
    'Proyek Summon Night ID',
    'Proyek terjemahan perorangan untuk Summon Night: Swordcraft Story (GBA). Fokus pada dialog, dengan catatan teknis terbuka dan patch yang bisa diverifikasi.',
    '[]'::jsonb
  )
on conflict (slug) do nothing;

insert into public.projects (
  slug, catalog_no, title_en, title_jp, platform_id, team_id,
  developer, publisher, release_year, genres, status, progress_pct,
  progress_note, dialogue_done, dialogue_total, dialogue_unit,
  summary, description, tone, featured, is_sample, updated_at
)
select
  'summon-night-swordcraft-story',
  'AP-001',
  'Summon Night: Swordcraft Story',
  'サモンナイト クラフトソード物語',
  (select id from public.platforms where slug = 'gba'),
  (select id from public.teams where slug = 'proyek-summon-night-id'),
  'Flight-Plan',
  'Banpresto / Atlus',
  2003,
  array['RPG', 'Action'],
  'in_progress',
  1.2,
  'Baru dialog. Menu, nama item, dan teks sistem belum diterjemahkan.',
  371,
  29796,
  'baris',
  'Terjemahan dialog Summon Night: Swordcraft Story (GBA) ke bahasa Indonesia. Rilis bertahap, patch IPS, tanpa ROM.',
  array[
    'Proyek perorangan yang menerjemahkan dialog Summon Night: Swordcraft Story versi USA ke bahasa Indonesia. Nada terjemahan dibuat santai dan mengikuti Rasho sebagai protagonis laki-laki.',
    'Patch masih tahap awal: 371 dari 29.796 baris dialog sudah diterjemahkan, tersebar di 26 blok. Teks di luar dialog belum disentuh, jadi menu dan nama item masih bahasa Inggris.',
    'ROM sumber tidak ikut dibagikan. Patch IPS hanya bisa dipakai pada dump ROM USA yang sah, dengan SHA-1 yang tercantum di bawah. Setiap rilis melewati pemeriksaan ukuran blok, batas 36 karakter per baris, dan pembacaan ulang hasil rebuild.'
  ],
  'moss',
  true,
  false,
  '2026-12-14'
where not exists (
  select 1 from public.projects where slug = 'summon-night-swordcraft-story'
);

insert into public.releases (
  project_id, version, released_at, patch_format, filesize_bytes,
  base_rom_region, base_rom_sha1, summary, notes, requirements
)
select
  p.id,
  'v0.1',
  '2026-12-14',
  'ips',
  234387,
  'USA',
  '3FA7E703D48E070D9C762C2404E91A566A50166E',
  'Rilis uji: 26 blok dialog pertama. Pipeline penuh sudah lolos verifikasi.',
  array[
    '371 baris dialog diterjemahkan (26 blok).',
    'Ukuran ROM tidak berubah; tiap blok dikompresi ulang di slot aslinya.',
    'verify.py lolos: jumlah blok, LZ77 round-trip, batas 36 karakter per baris, dan pembacaan ulang terjemahan.',
    'Nama karakter dan istilah dunia tetap bahasa Inggris. Proyek ini memakai protagonis laki-laki (Rasho).'
  ],
  array[
    'Dump ROM Summon Night: Swordcraft Story (USA), 8.388.608 byte.',
    'SHA-1 ROM: 3FA7E703D48E070D9C762C2404E91A566A50166E.',
    'Aplikator IPS: Flips, Lunar IPS, atau UniPatcher di Android.'
  ]
from public.projects p
where p.slug = 'summon-night-swordcraft-story'
  and not exists (
    select 1 from public.releases r
    where r.project_id = p.id and r.version = 'v0.1'
  );

insert into public.release_links (release_id, label, url, host, verified, sort_order)
select
  r.id,
  'Tautan belum dipublikasikan',
  null,
  '—',
  false,
  0
from public.releases r
join public.projects p on p.id = r.project_id
where p.slug = 'summon-night-swordcraft-story'
  and r.version = 'v0.1'
  and not exists (
    select 1 from public.release_links l where l.release_id = r.id
  );

insert into public.project_updates (project_id, date, title, body)
select
  p.id,
  '2026-12-14',
  'v0.1: pipeline terbukti end-to-end',
  'Ekstraksi 29.796 baris, rekompresi LZ77 per blok, rebuild, verifikasi, dan pembuatan IPS berjalan tanpa error. 26 blok pertama sudah masuk ke patch.'
from public.projects p
where p.slug = 'summon-night-swordcraft-story'
  and not exists (
    select 1 from public.project_updates u
    where u.project_id = p.id and u.title = 'v0.1: pipeline terbukti end-to-end'
  );

insert into public.project_updates (project_id, date, title, body)
select
  p.id,
  '2026-12-10',
  'Batas 36 karakter per baris',
  'Kotak dialog hanya muat 36 karakter. Semua batch divalidasi terhadap batas itu sebelum digabung, jadi tidak ada teks yang terpotong.'
from public.projects p
where p.slug = 'summon-night-swordcraft-story'
  and not exists (
    select 1 from public.project_updates u
    where u.project_id = p.id and u.title = 'Batas 36 karakter per baris'
  );
