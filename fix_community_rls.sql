-- Enable RLS on the table (if not already enabled)
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

-- Allow everyone to read posts (SELECT)
CREATE POLICY "Public posts are viewable by everyone"
ON posts FOR SELECT
USING (true);

-- Allow authenticated users to insert their own posts
CREATE POLICY "Users can insert their own posts"
ON posts FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Allow users to delete their own posts
CREATE POLICY "Users can delete their own posts"
ON posts FOR DELETE
USING (auth.uid() = user_id);
