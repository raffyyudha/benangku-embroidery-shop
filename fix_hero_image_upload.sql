-- Fix Hero Image Upload - Support All Image Formats
-- Run this in Supabase SQL Editor

-- First, let's check current policies for hero_images bucket
SELECT * FROM storage.policies WHERE bucket_id = 'hero_images';

-- Drop existing restrictive policies if they exist
DROP POLICY IF EXISTS "Allow authenticated uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow public access" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to upload hero images" ON storage.objects;
DROP POLICY IF EXISTS "Allow public to view hero images" ON storage.objects;

-- Create comprehensive policies for hero_images bucket
CREATE POLICY "Allow authenticated users to upload any image format to hero_images"
ON storage.objects FOR INSERT 
TO authenticated 
WITH CHECK (
  bucket_id = 'hero_images' 
  AND (
    -- Support all common image formats
    (storage.extension(name) = 'jpg') OR
    (storage.extension(name) = 'jpeg') OR
    (storage.extension(name) = 'png') OR
    (storage.extension(name) = 'gif') OR
    (storage.extension(name) = 'webp') OR
    (storage.extension(name) = 'svg') OR
    (storage.extension(name) = 'bmp') OR
    (storage.extension(name) = 'tiff') OR
    (storage.extension(name) = 'tif') OR
    (storage.extension(name) = 'ico') OR
    (storage.extension(name) = 'avif') OR
    (storage.extension(name) = 'heic') OR
    (storage.extension(name) = 'heif')
  )
);

CREATE POLICY "Allow public to view hero images"
ON storage.objects FOR SELECT 
TO public 
USING (bucket_id = 'hero_images');

CREATE POLICY "Allow authenticated users to update hero images"
ON storage.objects FOR UPDATE 
TO authenticated 
USING (bucket_id = 'hero_images');

CREATE POLICY "Allow authenticated users to delete hero images"
ON storage.objects FOR DELETE 
TO authenticated 
USING (bucket_id = 'hero_images');

-- Also update MIME type restrictions in bucket configuration
UPDATE storage.buckets 
SET allowed_mime_types = ARRAY[
  'image/jpeg',
  'image/jpg', 
  'image/png',
  'image/gif',
  'image/webp',
  'image/svg+xml',
  'image/bmp',
  'image/tiff',
  'image/x-icon',
  'image/vnd.microsoft.icon',
  'image/avif',
  'image/heic',
  'image/heif'
]
WHERE id = 'hero_images';

-- If hero_images bucket doesn't exist, create it
INSERT INTO storage.buckets (id, name, public, allowed_mime_types)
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
    'image/x-icon',
    'image/vnd.microsoft.icon',
    'image/avif',
    'image/heic',
    'image/heif'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  allowed_mime_types = EXCLUDED.allowed_mime_types,
  public = EXCLUDED.public;

-- Verify the changes
SELECT 
  id, 
  name, 
  public, 
  allowed_mime_types 
FROM storage.buckets 
WHERE id = 'hero_images';

-- Check policies are applied
SELECT 
  policyname, 
  cmd, 
  roles,
  qual 
FROM storage.policies 
WHERE bucket_id = 'hero_images';
