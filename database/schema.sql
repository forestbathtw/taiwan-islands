-- 啟用 UUID 產生器（若尚未啟用）
create extension if not exists "pgcrypto";

-- 1. 人物資料表（與 Supabase Auth 帳號 1:1 綁定）
create table if not exists public.travelers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  name text not null,
  avatar_url text default '',
  bio text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. 物品與紀念品定義表（equipment 可穿戴裝備 / collectible 純收藏紀念品）
create table if not exists public.items (
  id text primary key,
  name text not null,
  item_type text not null check (item_type in ('equipment', 'collectible')),
  slot_type text default '',
  description text default '',
  source_text text default '',
  icon_url text default '',
  created_at timestamptz not null default now()
);

-- 3. 人物取得紀念品紀錄表（防重複領取，禁止前端直接寫入）
create table if not exists public.unlocks (
  id uuid primary key default gen_random_uuid(),
  traveler_id uuid not null references public.travelers(id) on delete cascade,
  item_id text not null references public.items(id) on delete restrict,
  source_story_id text default '',
  unlocked_at timestamptz not null default now(),
  unique (traveler_id, item_id)
);

-- 4. 人物目前穿戴的裝備表（每個部位同時只穿戴一件）
create table if not exists public.equipment_slots (
  id uuid primary key default gen_random_uuid(),
  traveler_id uuid not null references public.travelers(id) on delete cascade,
  slot_type text not null,
  item_id text references public.items(id) on delete set null,
  updated_at timestamptz not null default now(),
  unique (traveler_id, slot_type)
);

-- 5. 故事資料表
create table if not exists public.stories (
  id text primary key,
  title text not null,
  county_key text default '',
  district_name text default '',
  story_type text not null default 'article' check (story_type in ('article', 'photo_story', 'special', 'rpg_maker')),
  summary text default '',
  content text default '',
  game_url text default '',
  reward_item_id text references public.items(id) on delete set null,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- 6. 人物故事進度表
create table if not exists public.story_progress (
  id uuid primary key default gen_random_uuid(),
  traveler_id uuid not null references public.travelers(id) on delete cascade,
  story_id text not null references public.stories(id) on delete cascade,
  status text not null default 'completed' check (status in ('started', 'completed')),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (traveler_id, story_id)
);

-- 啟用 RLS
alter table public.travelers enable row level security;
alter table public.items enable row level security;
alter table public.unlocks enable row level security;
alter table public.equipment_slots enable row level security;
alter table public.stories enable row level security;
alter table public.story_progress enable row level security;

-- travelers RLS：未登入不可讀；登入者只能讀寫自己的資料
create policy "travelers_select_own"
  on public.travelers for select
  to authenticated
  using (auth.uid() = user_id);

create policy "travelers_insert_own"
  on public.travelers for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "travelers_update_own"
  on public.travelers for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- items RLS：已登入使用者可讀取物品定義（寫入由後端／管理員控制）
create policy "items_select_authenticated"
  on public.items for select
  to authenticated
  using (true);

-- unlocks RLS：登入者只能讀取自己人物的收藏紀錄；禁止前端直接 insert/update/delete
create policy "unlocks_select_own"
  on public.unlocks for select
  to authenticated
  using (
    exists (
      select 1 from public.travelers t
      where t.id = unlocks.traveler_id and t.user_id = auth.uid()
    )
  );

-- equipment_slots RLS：登入者只能讀寫自己人物的穿戴欄位
create policy "equipment_slots_select_own"
  on public.equipment_slots for select
  to authenticated
  using (
    exists (
      select 1 from public.travelers t
      where t.id = equipment_slots.traveler_id and t.user_id = auth.uid()
    )
  );

create policy "equipment_slots_insert_own"
  on public.equipment_slots for insert
  to authenticated
  with check (
    exists (
      select 1 from public.travelers t
      where t.id = equipment_slots.traveler_id and t.user_id = auth.uid()
    )
  );

create policy "equipment_slots_update_own"
  on public.equipment_slots for update
  to authenticated
  using (
    exists (
      select 1 from public.travelers t
      where t.id = equipment_slots.traveler_id and t.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.travelers t
      where t.id = equipment_slots.traveler_id and t.user_id = auth.uid()
    )
  );

create policy "equipment_slots_delete_own"
  on public.equipment_slots for delete
  to authenticated
  using (
    exists (
      select 1 from public.travelers t
      where t.id = equipment_slots.traveler_id and t.user_id = auth.uid()
    )
  );

-- stories RLS：已登入使用者可讀取已發布故事
create policy "stories_select_published"
  on public.stories for select
  to authenticated
  using (is_published = true);

-- story_progress RLS：登入者只能讀取與更新自己的故事進度
create policy "story_progress_select_own"
  on public.story_progress for select
  to authenticated
  using (
    exists (
      select 1 from public.travelers t
      where t.id = story_progress.traveler_id and t.user_id = auth.uid()
    )
  );

create policy "story_progress_insert_own"
  on public.story_progress for insert
  to authenticated
  with check (
    exists (
      select 1 from public.travelers t
      where t.id = story_progress.traveler_id and t.user_id = auth.uid()
    )
  );

create policy "story_progress_update_own"
  on public.story_progress for update
  to authenticated
  using (
    exists (
      select 1 from public.travelers t
      where t.id = story_progress.traveler_id and t.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.travelers t
      where t.id = story_progress.traveler_id and t.user_id = auth.uid()
    )
  );
