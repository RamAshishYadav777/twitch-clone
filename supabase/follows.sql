-- Create follows table
create table follows (
  id uuid default gen_random_uuid() primary key,
  follower_id uuid references profiles(id) on delete cascade not null,
  following_id uuid references profiles(id) on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(follower_id, following_id)
);

-- Enable RLS
alter table follows enable row level security;

-- Policies
create policy "Public can view follows"
  on follows for select
  using (true);

create policy "Authenticated users can insert follows"
  on follows for insert
  to authenticated
  with check (follower_id = auth.uid());

create policy "Authenticated users can delete follows"
  on follows for delete
  to authenticated
  using (follower_id = auth.uid());
