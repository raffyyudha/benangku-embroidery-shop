-- =====================================================
-- STORAGE BUCKETS & POLICIES SETUP
-- Run this AFTER creating buckets manually in Supabase UI
-- =====================================================

-- =====================================================
-- STEP 1: Create Buckets (Via UI atau SQL)
-- =====================================================

-- Via SQL (kalau belum ada)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  ('product-images', 'product-images', true, 52428800, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']::text[]),
  ('product-videos', 'product-videos', true, 52428800, ARRAY['video/mp4', 'video/webm']::text[]),
  ('product-files', 'product-files', false, 524288000, ARRAY['application/zip', 'application/x-rar-compressed']::text[]),
  ('avatars', 'avatars', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']::text[])
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- STEP 2: Storage Policies
-- =====================================================

-- ========================================
-- PRODUCT IMAGES BUCKET (PUBLIC)
-- ========================================

-- Allow public to view product images
DROP POLICY IF EXISTS "Public can view product images" ON storage.objects;
CREATE POLICY "Public can view product images"
ON storage.objects FOR SELECT
USING (bucket_id = 'product-images');

-- Allow authenticated users to upload product images
DROP POLICY IF EXISTS "Authenticated users can upload product images" ON storage.objects;
CREATE POLICY "Authenticated users can upload product images"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'product-images' 
  AND auth.role() = 'authenticated'
);

-- Allow users to update their own product images
DROP POLICY IF EXISTS "Users can update own product images" ON storage.objects;
CREATE POLICY "Users can update own product images"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'product-images'
  AND auth.uid() = owner
);

-- Allow users to delete their own product images
DROP POLICY IF EXISTS "Users can delete own product images" ON storage.objects;
CREATE POLICY "Users can delete own product images"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'product-images'
  AND auth.uid() = owner
);

-- ========================================
-- PRODUCT VIDEOS BUCKET (PUBLIC)
-- ========================================

-- Allow public to view product videos
DROP POLICY IF EXISTS "Public can view product videos" ON storage.objects;
CREATE POLICY "Public can view product videos"
ON storage.objects FOR SELECT
USING (bucket_id = 'product-videos');

-- Allow authenticated users to upload product videos
DROP POLICY IF EXISTS "Authenticated users can upload product videos" ON storage.objects;
CREATE POLICY "Authenticated users can upload product videos"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'product-videos' 
  AND auth.role() = 'authenticated'
);

-- Allow users to update their own product videos
DROP POLICY IF EXISTS "Users can update own product videos" ON storage.objects;
CREATE POLICY "Users can update own product videos"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'product-videos'
  AND auth.uid() = owner
);

-- Allow users to delete their own product videos
DROP POLICY IF EXISTS "Users can delete own product videos" ON storage.objects;
CREATE POLICY "Users can delete own product videos"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'product-videos'
  AND auth.uid() = owner
);

-- ========================================
-- PRODUCT FILES BUCKET (PRIVATE - Only for buyers)
-- ========================================

-- Only buyers can download product files
DROP POLICY IF EXISTS "Buyers can download product files" ON storage.objects;
CREATE POLICY "Buyers can download product files"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'product-files'
  AND (
    -- Owner can access
    auth.uid() = owner
    OR
    -- Buyers who purchased can access
    EXISTS (
      SELECT 1 FROM orders
      JOIN order_items ON orders.id = order_items.order_id
      WHERE orders.user_id = auth.uid()
      AND orders.status = 'paid'
    )
  )
);

-- Only authenticated users (sellers) can upload product files
DROP POLICY IF EXISTS "Sellers can upload product files" ON storage.objects;
CREATE POLICY "Sellers can upload product files"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'product-files'
  AND auth.role() = 'authenticated'
);

-- Only owners can update their product files
DROP POLICY IF EXISTS "Owners can update product files" ON storage.objects;
CREATE POLICY "Owners can update product files"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'product-files'
  AND auth.uid() = owner
);

-- Only owners can delete their product files
DROP POLICY IF EXISTS "Owners can delete product files" ON storage.objects;
CREATE POLICY "Owners can delete product files"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'product-files'
  AND auth.uid() = owner
);

-- ========================================
-- AVATARS BUCKET (PUBLIC)
-- ========================================

-- Allow public to view avatars
DROP POLICY IF EXISTS "Public can view avatars" ON storage.objects;
CREATE POLICY "Public can view avatars"
ON storage.objects FOR SELECT
USING (bucket_id = 'avatars');

-- Allow authenticated users to upload their avatar
DROP POLICY IF EXISTS "Users can upload own avatar" ON storage.objects;
CREATE POLICY "Users can upload own avatar"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'avatars' 
  AND auth.role() = 'authenticated'
);

-- Allow users to update their own avatar
DROP POLICY IF EXISTS "Users can update own avatar" ON storage.objects;
CREATE POLICY "Users can update own avatar"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'avatars'
  AND auth.uid() = owner
);

-- Allow users to delete their own avatar
DROP POLICY IF EXISTS "Users can delete own avatar" ON storage.objects;
CREATE POLICY "Users can delete own avatar"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'avatars'
  AND auth.uid() = owner
);

-- =====================================================
-- DONE! ✅
-- =====================================================
-- Test upload gambar via aplikasi untuk verify policies bekerja
