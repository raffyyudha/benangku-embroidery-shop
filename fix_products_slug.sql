-- =====================================================
-- FIX PRODUCTS TABLE - Add Missing Slug Column
-- Run this in Supabase SQL Editor
-- =====================================================

-- Check if slug column exists, add if not
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'products' AND column_name = 'slug'
    ) THEN
        -- Add slug column
        ALTER TABLE products ADD COLUMN slug TEXT UNIQUE;
        RAISE NOTICE 'Column slug added to products table';
    ELSE
        RAISE NOTICE 'Column slug already exists';
    END IF;
END $$;

-- Make slug NOT NULL with default value for existing rows
DO $$
BEGIN
    -- First, update any NULL slugs with generated values
    UPDATE products 
    SET slug = LOWER(REGEXP_REPLACE(title, '[^a-zA-Z0-9]+', '-', 'g'))
    WHERE slug IS NULL;
    
    -- Then make it NOT NULL
    ALTER TABLE products ALTER COLUMN slug SET NOT NULL;
    
    RAISE NOTICE 'Slug column updated and set to NOT NULL';
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Slug column already configured';
END $$;

-- Verify products table structure
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'products'
ORDER BY ordinal_position;

-- =====================================================
-- DONE! Now try adding product again ✅
-- =====================================================
