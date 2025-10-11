-- Simple Hero Images Bucket Setup
-- Run this in Supabase SQL Editor

-- First, enable storage if not already enabled
-- (This might need to be done in Supabase Dashboard > Storage)

-- Create hero_images bucket with basic setup
INSERT INTO storage.buckets (id, name, public)
VALUES ('hero_images', 'hero_images', true)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  updated_at = NOW();

-- Basic policies for hero_images bucket
-- Note: If these fail, you may need to enable RLS on storage.objects first

-- Allow authenticated users to upload to hero_images
CREATE POLICY IF NOT EXISTS "Allow authenticated upload to hero_images"
ON storage.objects FOR INSERT 
TO authenticated 
WITH CHECK (bucket_id = 'hero_images');

-- Allow public read access to hero_images
CREATE POLICY IF NOT EXISTS "Allow public read hero_images"
ON storage.objects FOR SELECT 
TO public 
USING (bucket_id = 'hero_images');

-- Allow authenticated users to update hero_images
CREATE POLICY IF NOT EXISTS "Allow authenticated update hero_images"
ON storage.objects FOR UPDATE 
TO authenticated 
USING (bucket_id = 'hero_images');

-- Allow authenticated users to delete hero_images
CREATE POLICY IF NOT EXISTS "Allow authenticated delete hero_images"
ON storage.objects FOR DELETE 
TO authenticated 
USING (bucket_id = 'hero_images');

-- Verify bucket creation
SELECT id, name, public, created_at 
FROM storage.buckets 
WHERE id = 'hero_images';
