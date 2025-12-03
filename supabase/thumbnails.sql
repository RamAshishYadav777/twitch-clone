-- Create a storage bucket for thumbnails if it doesn't exist
insert into storage.buckets (id, name, public)
values ('thumbnails', 'thumbnails', true)
on conflict (id) do nothing;

-- Drop existing policies to avoid conflicts
drop policy if exists "Thumbnail images are publicly accessible." on storage.objects;
drop policy if exists "Anyone can upload a thumbnail." on storage.objects;
drop policy if exists "Anyone can update their own thumbnail." on storage.objects;
drop policy if exists "Anyone can delete their own thumbnail." on storage.objects;

-- Set up access policies for the thumbnails bucket
create policy "Thumbnail images are publicly accessible." on storage.objects
  for select using (bucket_id = 'thumbnails');

create policy "Anyone can upload a thumbnail." on storage.objects
  for insert with check (bucket_id = 'thumbnails');

create policy "Anyone can update their own thumbnail." on storage.objects
  for update using (auth.uid() = owner) with check (bucket_id = 'thumbnails');

create policy "Anyone can delete their own thumbnail." on storage.objects
  for delete using (auth.uid() = owner);
