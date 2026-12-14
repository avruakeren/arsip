-- Arsip Patch ID — skema katalog
-- Jalankan di Supabase SQL Editor. Aman diulang.
-- Publik hanya membaca. Penulisan dilakukan lewat /admin oleh user authenticated.

create extension if not exists pg_trgm;

do $$
begin
  create type public.project_status as enum ('released', 'in_progress', 'hiatus', 'cancelled');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.patch_format as enum ('ips', 'bps', 'xdelta', 'ppf', 'other');
exception
  when duplicate_object then null;
end $$;

create table if not exists public.platforms (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  short text not null,
  family text not null,
  default_format public.patch_format not null default 'ips'
);

create table if not exists public.teams (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  description text not null default '',
  members text[] not null default '{}',
  links jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id bigint generated always as identity primary key,
  slug text not null unique,
  catalog_no text not null unique,
  title_en text not null,
  title_jp text,
  platform_id bigint not null references public.platforms (id),
  team_id bigint references public.teams (id),
  developer text not null,
  publisher text not null,
  release_year integer not null,
  genres text[] not null default '{}',
  status public.project_status not null default 'in_progress',
  progress_pct numeric(5, 2) not null default 0
    check (progress_pct >= 0 and progress_pct <= 100),
  progress_note text,
  dialogue_done integer,
  dialogue_total integer,
  dialogue_unit text default 'baris',
  summary text not null,
  description text[] not null default '{}',
  screenshots jsonb not null default '[]'::jsonb,
  coverage jsonb not null default '[]'::jsonb,
  tone text not null default 'moss',
  featured boolean not null default false,
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at date not null default current_date
);

create table if not exists public.releases (
  id bigint generated always as identity primary key,
  project_id bigint not null references public.projects (id) on delete cascade,
  version text not null,
  released_at date not null,
  patch_format public.patch_format not null,
  filesize_bytes bigint,
  base_rom_region text not null,
  base_rom_sha1 text,
  summary text,
  notes text[] not null default '{}',
  requirements text[] not null default '{}',
  install jsonb,
  created_at timestamptz not null default now(),
  unique (project_id, version)
);

create table if not exists public.release_links (
  id bigint generated always as identity primary key,
  release_id bigint not null references public.releases (id) on delete cascade,
  label text not null,
  url text,
  host text not null default '—',
  verified boolean not null default false,
  sort_order integer not null default 0
);

create table if not exists public.project_updates (
  id bigint generated always as identity primary key,
  project_id bigint not null references public.projects (id) on delete cascade,
  date date not null,
  title text not null,
  body text not null default ''
);

-- Kolom baru untuk template halaman rilis. Aman diulang di database lama.
alter table public.projects
  add column if not exists screenshots jsonb not null default '[]'::jsonb,
  add column if not exists coverage jsonb not null default '[]'::jsonb;
alter table public.releases
  add column if not exists install jsonb;

create index if not exists projects_platform_idx on public.projects (platform_id);
create index if not exists projects_status_idx on public.projects (status);
create index if not exists projects_updated_idx on public.projects (updated_at desc);
create index if not exists projects_title_trgm_idx
  on public.projects using gin (title_en gin_trgm_ops);
create index if not exists projects_title_jp_trgm_idx
  on public.projects using gin (title_jp gin_trgm_ops);
create index if not exists releases_project_idx
  on public.releases (project_id, released_at desc);
create index if not exists project_updates_project_idx
  on public.project_updates (project_id, date desc);

create or replace function public.touch_project_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := current_date;
  return new;
end;
$$;

drop trigger if exists projects_touch_updated_at on public.projects;
create trigger projects_touch_updated_at
  before update on public.projects
  for each row execute function public.touch_project_updated_at();

-- RLS: publik hanya boleh membaca.
alter table public.platforms enable row level security;
alter table public.teams enable row level security;
alter table public.projects enable row level security;
alter table public.releases enable row level security;
alter table public.release_links enable row level security;
alter table public.project_updates enable row level security;

drop policy if exists "platforms public read" on public.platforms;
create policy "platforms public read" on public.platforms
  for select to anon, authenticated using (true);

drop policy if exists "teams public read" on public.teams;
create policy "teams public read" on public.teams
  for select to anon, authenticated using (true);

drop policy if exists "projects public read" on public.projects;
create policy "projects public read" on public.projects
  for select to anon, authenticated using (true);

drop policy if exists "releases public read" on public.releases;
create policy "releases public read" on public.releases
  for select to anon, authenticated using (true);

drop policy if exists "release_links public read" on public.release_links;
create policy "release_links public read" on public.release_links
  for select to anon, authenticated using (true);

drop policy if exists "project_updates public read" on public.project_updates;
create policy "project_updates public read" on public.project_updates
  for select to anon, authenticated using (true);

grant usage on schema public to anon, authenticated;
grant select on public.platforms, public.teams, public.projects, public.releases,
  public.release_links, public.project_updates to anon, authenticated;

-- View tunggal berisi JSON yang bentuknya sama dengan tipe Project di aplikasi.
create or replace view public.projects_full
with (security_invoker = true)
as
select
  jsonb_build_object(
    'slug', p.slug,
    'catalogNo', p.catalog_no,
    'titleEn', p.title_en,
    'titleJp', p.title_jp,
    'platform', pl.slug,
    'teamSlug', coalesce(t.slug, ''),
    'developer', p.developer,
    'publisher', p.publisher,
    'year', p.release_year,
    'genres', to_jsonb(p.genres),
    'status', p.status::text,
    'progressPct', p.progress_pct::float8,
    'progressNote', p.progress_note,
    'dialogue', case
      when p.dialogue_total is not null then jsonb_build_object(
        'done', coalesce(p.dialogue_done, 0),
        'total', p.dialogue_total,
        'unit', coalesce(p.dialogue_unit, 'baris')
      )
      else null
    end,
    'summary', p.summary,
    'description', to_jsonb(p.description),
    'screenshots', p.screenshots,
    'coverage', p.coverage,
    'tone', p.tone,
    'featured', p.featured,
    'isSample', p.is_sample,
    'updatedAt', to_char(p.updated_at, 'YYYY-MM-DD'),
    'releases', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'version', r.version,
          'releasedAt', to_char(r.released_at, 'YYYY-MM-DD'),
          'format', r.patch_format::text,
          'filesizeBytes', r.filesize_bytes,
          'baseRomRegion', r.base_rom_region,
          'baseRomSha1', r.base_rom_sha1,
          'summary', r.summary,
          'notes', to_jsonb(r.notes),
          'requirements', to_jsonb(r.requirements),
          'install', r.install,
          'links', coalesce((
            select jsonb_agg(
              jsonb_build_object(
                'label', l.label,
                'url', l.url,
                'host', l.host,
                'verified', l.verified
              )
              order by l.sort_order
            )
            from public.release_links l
            where l.release_id = r.id
          ), '[]'::jsonb)
        )
        order by r.released_at desc
      )
      from public.releases r
      where r.project_id = p.id
    ), '[]'::jsonb),
    'updates', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'date', to_char(u.date, 'YYYY-MM-DD'),
          'title', u.title,
          'body', u.body
        )
        order by u.date desc
      )
      from public.project_updates u
      where u.project_id = p.id
    ), '[]'::jsonb)
  ) as doc
from public.projects p
join public.platforms pl on pl.id = p.platform_id
left join public.teams t on t.id = p.team_id;

grant select on public.projects_full to anon, authenticated;

-- Penulisan admin. Semua user authenticated dianggap pengelola karena
-- pendaftaran publik wajib dimatikan di Authentication → Providers → Email.
drop policy if exists "platforms admin write" on public.platforms;
create policy "platforms admin write" on public.platforms
  for all to authenticated using (true) with check (true);

drop policy if exists "teams admin write" on public.teams;
create policy "teams admin write" on public.teams
  for all to authenticated using (true) with check (true);

drop policy if exists "projects admin write" on public.projects;
create policy "projects admin write" on public.projects
  for all to authenticated using (true) with check (true);

drop policy if exists "releases admin write" on public.releases;
create policy "releases admin write" on public.releases
  for all to authenticated using (true) with check (true);

drop policy if exists "release_links admin write" on public.release_links;
create policy "release_links admin write" on public.release_links
  for all to authenticated using (true) with check (true);

drop policy if exists "project_updates admin write" on public.project_updates;
create policy "project_updates admin write" on public.project_updates
  for all to authenticated using (true) with check (true);

grant insert, update, delete on public.platforms, public.teams,
  public.projects, public.releases, public.release_links,
  public.project_updates to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- Bucket gambar. Public read, tulis hanya untuk authenticated.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'screenshots',
  'screenshots',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "screenshots public read" on storage.objects;
create policy "screenshots public read" on storage.objects
  for select to anon, authenticated using (bucket_id = 'screenshots');

drop policy if exists "screenshots admin insert" on storage.objects;
create policy "screenshots admin insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'screenshots');

drop policy if exists "screenshots admin update" on storage.objects;
create policy "screenshots admin update" on storage.objects
  for update to authenticated
  using (bucket_id = 'screenshots')
  with check (bucket_id = 'screenshots');

drop policy if exists "screenshots admin delete" on storage.objects;
create policy "screenshots admin delete" on storage.objects
  for delete to authenticated using (bucket_id = 'screenshots');
