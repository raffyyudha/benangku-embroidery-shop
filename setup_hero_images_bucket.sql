-- Setup Hero Images Bucket with All Image Format Support
-- Run this in Supabase SQL Editor

-- Create hero_images bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public, allowed_mime_types, file_size_limit, created_at, updated_at)
VALUES (
  'hero_images',
  'hero_images',
  true,
  ARRAY[
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp',
    'image/svg+xml',
    'image/bmp',
    'image/tiff',
    'image/tif',
    'image/x-icon',
    'image/vnd.microsoft.icon',
    'image/avif',
    'image/heic',
    'image/heif'
  ],
  52428800, -- 50MB limit
  NOW(),
  NOW()
)
ON CONFLICT (id) DO UPDATE SET
  allowed_mime_types = EXCLUDED.allowed_mime_types,
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  updated_at = NOW();

-- Remove any existing restrictive policies
DROP POLICY IF EXISTS "Allow authenticated uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow public access" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to upload hero images" ON storage.objects;
DROP POLICY IF EXISTS "Allow public to view hero images" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to update hero images" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to delete hero images" ON storage.objects;

-- Create comprehensive policies for hero_images bucket
CREATE POLICY "Hero images: Allow authenticated upload"
ON storage.objects FOR INSERT 
TO authenticated 
WITH CHECK (
  bucket_id = 'hero_images'
);

CREATE POLICY "Hero images: Allow public view"
ON storage.objects FOR SELECT 
TO public 
USING (bucket_id = 'hero_images');

CREATE POLICY "Hero images: Allow authenticated update"
ON storage.objects FOR UPDATE 
TO authenticated 
USING (bucket_id = 'hero_images')
WITH CHECK (bucket_id = 'hero_images');

CREATE POLICY "Hero images: Allow authenticated delete"
ON storage.objects FOR DELETE 
TO authenticated 
USING (bucket_id = 'hero_images');

-- Verify setup
SELECT 
  'Bucket Configuration' as type,
  id, 
  name, 
  public, 
  array_length(allowed_mime_types, 1) as mime_types_count,
  file_size_limit
FROM storage.buckets 
WHERE id = 'hero_images'

UNION ALL

SELECT 
  'Policy Count' as type,
  'hero_images' as id,
  COUNT(*)::text as name,
  null as public,
  null as mime_types_count,
  null as file_size_limit
FROM storage.policies 
WHERE bucket_id = 'hero_images';

-- Show all allowed MIME types
SELECT 
  'Allowed MIME Types' as info,
  unnest(allowed_mime_types) as mime_type
FROM storage.buckets 
WHERE id = 'hero_images';
