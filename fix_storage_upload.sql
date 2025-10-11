-- =====================================================
-- FIX STORAGE UPLOAD ISSUES
-- Run this to create buckets and set proper policies
-- =====================================================

-- STEP 1: Create storage buckets if not exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  ('product-images', 'product-images', true, 52428800, NULL),
  ('product-videos', 'product-videos', true, 52428800, NULL),
  ('product-files', 'product-files', false, 524288000, NULL)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit;

-- STEP 2: Drop all existing policies (clean slate)
DROP POLICY IF EXISTS "Public can view product images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload product images" ON storage.objects;
DROP POLICY IF EXISTS "Users can update own product images" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own product images" ON storage.objects;

DROP POLICY IF EXISTS "Public can view product videos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload product videos" ON storage.objects;
DROP POLICY IF EXISTS "Users can update own product videos" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own product videos" ON storage.objects;

DROP POLICY IF EXISTS "Buyers can download product files" ON storage.objects;
DROP POLICY IF EXISTS "Sellers can upload product files" ON storage.objects;
DROP POLICY IF EXISTS "Owners can update product files" ON storage.objects;
DROP POLICY IF EXISTS "Owners can delete product files" ON storage.objects;

-- STEP 3: Create SIMPLE policies (no restrictions for testing)

-- Product Images - OPEN ACCESS for testing
CREATE POLICY "Anyone can view product images"
ON storage.objects FOR SELECT
USING (bucket_id = 'product-images');

CREATE POLICY "Anyone authenticated can upload product images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'product-images' AND auth.role() = 'authenticated');

CREATE POLICY "Anyone authenticated can update product images"
ON storage.objects FOR UPDATE
USING (bucket_id = 'product-images' AND auth.role() = 'authenticated');

CREATE POLICY "Anyone authenticated can delete product images"
ON storage.objects FOR DELETE
USING (bucket_id = 'product-images' AND auth.role() = 'authenticated');

-- Product Videos - OPEN ACCESS for testing
CREATE POLICY "Anyone can view product videos"
ON storage.objects FOR SELECT
USING (bucket_id = 'product-videos');

CREATE POLICY "Anyone authenticated can upload product videos"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'product-videos' AND auth.role() = 'authenticated');

CREATE POLICY "Anyone authenticated can update product videos"
ON storage.objects FOR UPDATE
USING (bucket_id = 'product-videos' AND auth.role() = 'authenticated');

CREATE POLICY "Anyone authenticated can delete product videos"
ON storage.objects FOR DELETE
USING (bucket_id = 'product-videos' AND auth.role() = 'authenticated');

-- Product Files - OPEN ACCESS for testing
CREATE POLICY "Anyone authenticated can view product files"
ON storage.objects FOR SELECT
USING (bucket_id = 'product-files' AND auth.role() = 'authenticated');

CREATE POLICY "Anyone authenticated can upload product files"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'product-files' AND auth.role() = 'authenticated');

CREATE POLICY "Anyone authenticated can update product files"
ON storage.objects FOR UPDATE
USING (bucket_id = 'product-files' AND auth.role() = 'authenticated');

CREATE POLICY "Anyone authenticated can delete product files"
ON storage.objects FOR DELETE
USING (bucket_id = 'product-files' AND auth.role() = 'authenticated');

-- STEP 4: Verify buckets exist
SELECT 
    id, 
    name, 
    public, 
    file_size_limit,
    created_at
FROM storage.buckets
WHERE id IN ('product-images', 'product-videos', 'product-files');

-- Expected output: 3 rows with bucket info

-- =====================================================
-- DONE! Now try uploading files again
-- =====================================================
