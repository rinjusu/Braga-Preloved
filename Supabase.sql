-- ==========================================================
-- Braga Preloved – setup Supabase
-- Jalankan SEKALI di: Supabase Dashboard > SQL Editor > New query > Run
-- Aman dijalankan ulang (idempotent).
-- ==========================================================

-- 1) PROFIL PENGGUNA ---------------------------------------
create table if not exists public.profiles (
  id         uuid primary key references auth.users on delete cascade,
  name       text,
  nim        text unique,
  avatar_url text,
  cover_url  text
);
alter table public.profiles add column if not exists avatar_url text;
alter table public.profiles add column if not exists cover_url text;

-- Profil dibuat otomatis saat user daftar (data nama & NIM dari form daftar)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name, nim)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', ''), new.raw_user_meta_data->>'nim')
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Login memakai NIM: cari email dari NIM (tanpa membuka tabel email ke publik)
create or replace function public.login_email(p_nim text)
returns text language sql security definer set search_path = public as $$
  select u.email::text
  from auth.users u join public.profiles p on p.id = u.id
  where p.nim = p_nim
  limit 1
$$;
grant execute on function public.login_email(text) to anon, authenticated;

-- 2) PRODUK -------------------------------------------------
create table if not exists public.products (
  id          bigint generated always as identity primary key,
  seller_id   uuid references auth.users on delete cascade default auth.uid(),
  title       text not null,
  price       int  not null,
  condition   text,
  category    text,
  description text,
  image_url   text,
  created_at  timestamptz default now()
);
alter table public.products add column if not exists location text;
alter table public.products add column if not exists original_price bigint;

-- 3) KEAMANAN (Row Level Security) -------------------------
alter table public.profiles enable row level security;
alter table public.products enable row level security;

drop policy if exists "profil bisa dilihat" on public.profiles;
create policy "profil bisa dilihat" on public.profiles for select using (true);

drop policy if exists "ubah profil sendiri" on public.profiles;
create policy "ubah profil sendiri" on public.profiles for update to authenticated
  using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "produk bisa dilihat semua" on public.products;
create policy "produk bisa dilihat semua" on public.products for select using (true);

drop policy if exists "penjual kelola produknya" on public.products;
create policy "penjual kelola produknya" on public.products for all to authenticated
  using (auth.uid() = seller_id) with check (auth.uid() = seller_id);

-- 4) STORAGE FOTO PRODUK ------------------------------------
insert into storage.buckets (id, name, public)
values ('produk', 'produk', true)
on conflict (id) do nothing;

drop policy if exists "foto produk publik" on storage.objects;
create policy "foto produk publik" on storage.objects for select
  using (bucket_id = 'produk');

drop policy if exists "upload foto produk" on storage.objects;
create policy "upload foto produk" on storage.objects for insert to authenticated
  with check (bucket_id = 'produk' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "hapus foto produk sendiri" on storage.objects;
create policy "hapus foto produk sendiri" on storage.objects for delete to authenticated
  using (bucket_id = 'produk' and (storage.foldername(name))[1] = auth.uid()::text);

-- ==========================================================
-- UPGRADE: multi foto, chat, ulasan, follow
-- ==========================================================
alter table public.products add column if not exists images text[] default '{}';

-- CHAT -------------------------------------------------------
create table if not exists public.messages (
  id          bigint generated always as identity primary key,
  sender_id   uuid not null references auth.users on delete cascade default auth.uid(),
  receiver_id uuid not null references auth.users on delete cascade,
  product_id  bigint references public.products on delete set null,
  body        text not null,
  created_at  timestamptz default now()
);
alter table public.messages enable row level security;
alter table public.messages add column if not exists attachment_path text;
alter table public.messages add column if not exists attachment_name text;
alter table public.messages add column if not exists attachment_type text;
alter table public.messages add column if not exists attachment_size bigint;
drop policy if exists "baca pesan sendiri" on public.messages;
create policy "baca pesan sendiri" on public.messages for select to authenticated
  using (auth.uid() = sender_id or auth.uid() = receiver_id);
drop policy if exists "kirim pesan" on public.messages;
create policy "kirim pesan" on public.messages for insert to authenticated
  with check (auth.uid() = sender_id and sender_id <> receiver_id);

-- Realtime untuk chat (pesan baru muncul tanpa refresh)
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages') then
    alter publication supabase_realtime add table public.messages;
  end if;
end $$;

-- Lampiran chat (foto & dokumen) ----------------------------
insert into storage.buckets (id, name, public)
values ('chat', 'chat', false)
on conflict (id) do nothing;

drop policy if exists "lihat lampiran chat" on storage.objects;
create policy "lihat lampiran chat" on storage.objects for select to authenticated
  using (bucket_id = 'chat' and ((storage.foldername(name))[1] = auth.uid()::text or (storage.foldername(name))[2] = auth.uid()::text));

drop policy if exists "upload lampiran chat" on storage.objects;
create policy "upload lampiran chat" on storage.objects for insert to authenticated
  with check (bucket_id = 'chat' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "hapus lampiran chat sendiri" on storage.objects;
create policy "hapus lampiran chat sendiri" on storage.objects for delete to authenticated
  using (bucket_id = 'chat' and (storage.foldername(name))[1] = auth.uid()::text);

-- ULASAN -----------------------------------------------------
create table if not exists public.reviews (
  id          bigint generated always as identity primary key,
  seller_id   uuid not null references auth.users on delete cascade,
  reviewer_id uuid not null references auth.users on delete cascade default auth.uid(),
  rating      int  not null check (rating between 1 and 5),
  body        text not null,
  created_at  timestamptz default now(),
  unique (seller_id, reviewer_id),
  check (seller_id <> reviewer_id)
);
alter table public.reviews enable row level security;
drop policy if exists "ulasan bisa dilihat" on public.reviews;
create policy "ulasan bisa dilihat" on public.reviews for select using (true);
drop policy if exists "tulis ulasan" on public.reviews;
create policy "tulis ulasan" on public.reviews for insert to authenticated with check (auth.uid() = reviewer_id);
drop policy if exists "hapus ulasan sendiri" on public.reviews;
create policy "hapus ulasan sendiri" on public.reviews for delete to authenticated using (auth.uid() = reviewer_id);

-- FOLLOW -----------------------------------------------------
create table if not exists public.follows (
  follower_id uuid not null references auth.users on delete cascade default auth.uid(),
  seller_id   uuid not null references auth.users on delete cascade,
  primary key (follower_id, seller_id),
  check (follower_id <> seller_id)
);
alter table public.follows enable row level security;
drop policy if exists "follow bisa dilihat" on public.follows;
create policy "follow bisa dilihat" on public.follows for select using (true);
drop policy if exists "follow" on public.follows;
create policy "follow" on public.follows for insert to authenticated with check (auth.uid() = follower_id);
drop policy if exists "unfollow" on public.follows;
create policy "unfollow" on public.follows for delete to authenticated using (auth.uid() = follower_id);

-- NOTIFIKASI ------------------------------------------------
create table if not exists public.notifications (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references auth.users on delete cascade,
  actor_id   uuid references auth.users on delete cascade,
  type       text not null check (type in ('message', 'new_product', 'new_follower')),
  product_id bigint references public.products on delete cascade,
  message_id bigint references public.messages on delete cascade,
  created_at timestamptz not null default now(),
  read_at    timestamptz,
  check (
    (type = 'message' and message_id is not null)
    or (type = 'new_product' and product_id is not null)
    or (type = 'new_follower' and actor_id is not null)
  )
);
alter table public.notifications drop constraint if exists notifications_type_check;
alter table public.notifications
  add constraint notifications_type_check check (type in ('message', 'new_product', 'new_follower'));
alter table public.notifications drop constraint if exists notifications_check;
alter table public.notifications add constraint notifications_check check (
  (type = 'message' and message_id is not null)
  or (type = 'new_product' and product_id is not null)
  or (type = 'new_follower' and actor_id is not null)
);
create unique index if not exists notifications_message_unique
  on public.notifications (user_id, message_id) where type = 'message';
create unique index if not exists notifications_product_unique
  on public.notifications (user_id, product_id) where type = 'new_product';

alter table public.notifications enable row level security;
drop policy if exists "baca notifikasi sendiri" on public.notifications;
create policy "baca notifikasi sendiri" on public.notifications
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists "tandai notifikasi sendiri dibaca" on public.notifications;
create policy "tandai notifikasi sendiri dibaca" on public.notifications
  for update to authenticated using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
revoke all on public.notifications from anon, authenticated;
grant select on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;

create or replace function public.notify_new_message()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.sender_id <> new.receiver_id then
    insert into public.notifications (user_id, actor_id, type, product_id, message_id)
    values (new.receiver_id, new.sender_id, 'message', new.product_id, new.id)
    on conflict do nothing;
  end if;
  return new;
end $$;

drop trigger if exists message_notification_created on public.messages;
create trigger message_notification_created
  after insert on public.messages
  for each row execute function public.notify_new_message();

create or replace function public.notify_followers_new_product()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.notifications (user_id, actor_id, type, product_id)
  select follower_id, new.seller_id, 'new_product', new.id
  from public.follows
  where seller_id = new.seller_id
  on conflict do nothing;
  return new;
end $$;

drop trigger if exists product_notification_created on public.products;
create trigger product_notification_created
  after insert on public.products
  for each row execute function public.notify_followers_new_product();

create or replace function public.notify_new_follower()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.notifications (user_id, actor_id, type)
  values (new.seller_id, new.follower_id, 'new_follower');
  return new;
end $$;

drop trigger if exists follow_notification_created on public.follows;
create trigger follow_notification_created
  after insert on public.follows
  for each row execute function public.notify_new_follower();

-- Notifikasi baru dikirim ke klien secara realtime.
do $$ begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'notifications'
  ) then
    alter publication supabase_realtime add table public.notifications;
  end if;
end $$;
