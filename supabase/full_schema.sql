-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ==========================================
-- 1. PROFILES TABLE
-- ==========================================

create table profiles (
  id uuid references auth.users on delete cascade not null primary key,
  username text unique not null,
  image_url text,
  bio text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table profiles enable row level security;

create policy "Public profiles are viewable by everyone." on profiles
  for select using (true);

create policy "Users can insert their own profile." on profiles
  for insert with check (auth.uid() = id);

create policy "Users can update own profile." on profiles
  for update using (auth.uid() = id);

-- ==========================================
-- 2. STREAMS TABLE
-- ==========================================

create table streams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  thumbnail_url text,
  ingress_id text unique,
  server_url text,
  stream_key text unique,
  is_live boolean default false,
  is_chat_enabled boolean default true,
  is_chat_delayed boolean default false,
  is_chat_followers_only boolean default false,
  user_id uuid references auth.users on delete cascade not null unique,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table streams enable row level security;

create policy "Streams are viewable by everyone." on streams
  for select using (true);

create policy "Users can update their own stream." on streams
  for update using (auth.uid() = user_id);

create policy "Users can insert their own stream." on streams
  for insert with check (auth.uid() = user_id);

-- ==========================================
-- 3. TRIGGERS & FUNCTIONS
-- ==========================================

-- Drop existing triggers and functions to prevent duplicates
drop trigger if exists on_auth_user_created on auth.users;
drop trigger if exists on_auth_user_created_stream on auth.users;
drop function if exists public.handle_new_user();
drop function if exists public.handle_new_user_stream();

-- Function to handle new user creation (Profile + Stream)
create or replace function public.handle_new_user()
returns trigger as $$
begin
  -- Create Profile
  insert into public.profiles (id, username, image_url, bio)
  values (
    new.id, 
    new.raw_user_meta_data->>'username', 
    new.raw_user_meta_data->>'image_url', 
    new.raw_user_meta_data->>'bio'
  );

  -- Create Stream
  insert into public.streams (name, user_id)
  values (
    (new.raw_user_meta_data->>'username') || '''s Stream', 
    new.id
  );

  return new;
end;
$$ language plpgsql security definer;

-- Trigger to call the function on new user signup
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
