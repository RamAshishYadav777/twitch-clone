-- Create messages table
create table messages (
  id uuid default gen_random_uuid() primary key,
  stream_id uuid references streams(id) on delete cascade not null,
  user_id uuid references profiles(id) on delete cascade not null,
  message text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table messages enable row level security;

-- Policies
create policy "Public can view messages"
  on messages for select
  using (true);

create policy "Authenticated users can insert messages"
  on messages for insert
  to authenticated
  with check (true);
