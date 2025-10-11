-- =====================================================
-- FIX STORAGE BUCKET MIME TYPES
-- Run this in Supabase SQL Editor
-- =====================================================

-- Update product-files bucket to accept all ZIP mime types
UPDATE storage.buckets
SET allowed_mime_types = ARRAY[
    'application/zip',
    'application/x-zip',
    'application/x-zip-compressed',
    'application/octet-stream',
    'application/x-rar',
    'application/x-rar-compressed',
    'application/vnd.rar'
]
WHERE id = 'product-files';

-- Update product-images bucket to accept all image types
UPDATE storage.buckets
SET allowed_mime_types = ARRAY[
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp',
    'image/svg+xml',
    'image/bmp'
]
WHERE id = 'product-images';

-- Update product-videos bucket to accept all video types
UPDATE storage.buckets
SET allowed_mime_types = ARRAY[
    'video/mp4',
    'video/webm',
    'video/ogg',
    'video/quicktime',
    'video/x-msvideo',
    'video/x-ms-wmv'
]
WHERE id = 'product-videos';

-- Verify the changes
SELECT 
    id,
    name,
    allowed_mime_types,
    file_size_limit
FROM storage.buckets
WHERE id IN ('product-files', 'product-images', 'product-videos');

-- Success message
DO $$
BEGIN
    RAISE NOTICE '✅ Storage bucket mime types updated!';
    RAISE NOTICE '📦 product-files: ZIP, RAR formats allowed';
    RAISE NOTICE '🖼️ product-images: All image formats allowed';
    RAISE NOTICE '🎥 product-videos: All video formats allowed';
END $$;
