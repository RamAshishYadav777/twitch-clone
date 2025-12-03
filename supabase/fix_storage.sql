-- Enable RLS on storage.objects (just in case)
alter table storage.objects enable row level security;

-- Create bucket if it doesn't exist (using ON CONFLICT to avoid errors)
insert into storage.buckets (id, name, public)
values ('thumbnails', 'thumbnails', true)
on conflict (id) do update set public = true;

-- Drop existing policies to ensure clean slate
drop policy if exists "Thumbnail images are publicly accessible." on storage.objects;
drop policy if exists "Anyone can upload a thumbnail." on storage.objects;
drop policy if exists "Anyone can update their own thumbnail." on storage.objects;
drop policy if exists "Authenticated users can upload thumbnails." on storage.objects;
drop policy if exists "Authenticated users can update thumbnails." on storage.objects;

-- Re-create policies with correct permissions
create policy "Thumbnail images are publicly accessible."
  on storage.objects for select
  using ( bucket_id = 'thumbnails' );

create policy "Authenticated users can upload thumbnails."
  on storage.objects for insert
  to authenticated
  with check ( bucket_id = 'thumbnails' );

create policy "Authenticated users can update thumbnails."
  on storage.objects for update
  to authenticated
  using ( bucket_id = 'thumbnails' );
