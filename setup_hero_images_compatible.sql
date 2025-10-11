-- Compatible Hero Images Bucket Setup
-- Run this in Supabase SQL Editor

-- Create hero_images bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('hero_images', 'hero_images', true)
ON CONFLICT (id) DO UPDATE SET
  public = true;

-- Drop existing policies first (ignore errors if they don't exist)
DROP POLICY IF EXISTS "Allow authenticated upload to hero_images" ON storage.objects;
DROP POLICY IF EXISTS "Allow public read hero_images" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated update hero_images" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated delete hero_images" ON storage.objects;

-- Create policies without IF NOT EXISTS
CREATE POLICY "Allow authenticated upload to hero_images"
ON storage.objects FOR INSERT 
TO authenticated 
WITH CHECK (bucket_id = 'hero_images');

CREATE POLICY "Allow public read hero_images"
ON storage.objects FOR SELECT 
TO public 
USING (bucket_id = 'hero_images');

CREATE POLICY "Allow authenticated update hero_images"
ON storage.objects FOR UPDATE 
TO authenticated 
USING (bucket_id = 'hero_images');

CREATE POLICY "Allow authenticated delete hero_images"
ON storage.objects FOR DELETE 
TO authenticated 
USING (bucket_id = 'hero_images');

-- Verify bucket creation
SELECT 'Bucket created successfully' as status, id, name, public 
FROM storage.buckets 
WHERE id = 'hero_images';
