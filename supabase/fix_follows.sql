-- Re-create policies for follows table to ensure they exist

-- Drop existing policies to avoid conflicts
drop policy if exists "Public can view follows" on follows;
drop policy if exists "Authenticated users can insert follows" on follows;
drop policy if exists "Authenticated users can delete follows" on follows;

-- 1. View Policy
create policy "Public can view follows"
  on follows for select
  using (true);

-- 2. Insert Policy
create policy "Authenticated users can insert follows"
  on follows for insert
  to authenticated
  with check (follower_id = auth.uid());

-- 3. Delete Policy (This was likely missing!)
create policy "Authenticated users can delete follows"
  on follows for delete
  to authenticated
  using (follower_id = auth.uid());
