-- Run this AFTER creating the 'thumbnails' bucket in the dashboard

-- Allow public read access (if not already set by "Public" toggle)
create policy "Thumbnail images are publicly accessible."
  on storage.objects for select
  using ( bucket_id = 'thumbnails' );

-- Allow authenticated users to upload
create policy "Authenticated users can upload thumbnails."
  on storage.objects for insert
  to authenticated
  with check ( bucket_id = 'thumbnails' );

-- Allow authenticated users to update their own uploads
create policy "Authenticated users can update thumbnails."
  on storage.objects for update
  to authenticated
  using ( bucket_id = 'thumbnails' );
