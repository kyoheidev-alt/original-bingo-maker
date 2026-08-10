-- オリジナルビンゴメーカー スキーマ
-- Supabase SQL Editor で実行してください

create extension if not exists "pgcrypto";

create table if not exists rooms (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  grid_size int not null check (grid_size in (3, 5, 7, 9)),
  items text[] not null,
  mode text not null check (mode in ('auto', 'click')),
  drawn_items text[] not null default '{}',
  status text not null default 'waiting'
    check (status in ('waiting', 'in_progress', 'finished')),
  created_at timestamptz not null default now()
);

create table if not exists players (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references rooms(id) on delete cascade,
  nickname text not null,
  card jsonb not null,
  opened_cells int[] not null default '{}',
  is_host boolean not null default false,
  joined_at timestamptz not null default now()
);

create index if not exists players_room_id_idx on players(room_id);
create index if not exists rooms_code_idx on rooms(code);

alter table rooms enable row level security;
alter table players enable row level security;

-- 認証なしの公開ルーム用途（anon キーで読み書き可能）
drop policy if exists "rooms_select" on rooms;
drop policy if exists "rooms_insert" on rooms;
drop policy if exists "rooms_update" on rooms;
drop policy if exists "players_select" on players;
drop policy if exists "players_insert" on players;
drop policy if exists "players_update" on players;

create policy "rooms_select" on rooms for select using (true);
create policy "rooms_insert" on rooms for insert with check (true);
create policy "rooms_update" on rooms for update using (true);

create policy "players_select" on players for select using (true);
create policy "players_insert" on players for insert with check (true);
create policy "players_update" on players for update using (true);

-- Realtime 購読を有効化（既に追加済みならエラーになるのでその場合は無視）
do $$
begin
  begin
    alter publication supabase_realtime add table rooms;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table players;
  exception when duplicate_object then null;
  end;
end $$;
