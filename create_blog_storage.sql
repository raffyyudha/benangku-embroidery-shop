-- ============================================
-- CREATE BLOG STORAGE BUCKET
-- ============================================
-- This script creates storage bucket for blog images
-- and sets up storage policies
-- ============================================

-- Step 1: Create storage bucket for blog images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'blog-images',
    'blog-images',
    true,
    52428800, -- 50MB limit
    ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO NOTHING;

-- Step 2: Allow public to view blog images
CREATE POLICY "Public can view blog images"
ON storage.objects FOR SELECT
USING (bucket_id = 'blog-images');

-- Step 3: Allow authenticated users to upload blog images
CREATE POLICY "Authenticated users can upload blog images"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'blog-images' 
    AND auth.role() = 'authenticated'
);

-- Step 4: Allow users to update their own uploaded images
CREATE POLICY "Users can update their own blog images"
ON storage.objects FOR UPDATE
USING (
    bucket_id = 'blog-images' 
    AND auth.uid() = owner
);

-- Step 5: Allow users to delete their own uploaded images
CREATE POLICY "Users can delete their own blog images"
ON storage.objects FOR DELETE
USING (
    bucket_id = 'blog-images' 
    AND auth.uid() = owner
);

-- ============================================
-- VERIFY STORAGE BUCKET
-- ============================================
-- Check if bucket was created:
SELECT * FROM storage.buckets WHERE id = 'blog-images';

-- Check storage policies:
SELECT * FROM pg_policies WHERE tablename = 'objects' AND policyname LIKE '%blog%';

-- ============================================
-- TEST UPLOAD (Optional)
-- ============================================
-- You can test upload from Supabase Dashboard:
-- 1. Go to Storage
-- 2. Click on 'blog-images' bucket
-- 3. Click 'Upload file'
-- 4. Select an image
-- 5. Should upload successfully

-- ============================================
-- NOTES
-- ============================================
-- File size limit: 50MB (52428800 bytes)
-- Allowed types: JPEG, JPG, PNG, WebP, GIF
-- Public access: Yes (anyone can view)
-- Upload access: Authenticated users only
