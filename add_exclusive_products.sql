-- ============================================
-- ADD EXCLUSIVE MEMBER PRODUCTS FEATURE
-- ============================================
-- This script adds support for exclusive free products
-- that are only available to premium members
-- ============================================

-- Step 1: Add is_exclusive_free column to products table
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS is_exclusive_free BOOLEAN DEFAULT FALSE;

-- Step 2: Add index for faster queries
CREATE INDEX IF NOT EXISTS idx_products_exclusive 
ON products(is_exclusive_free) 
WHERE is_exclusive_free = TRUE;

-- Step 3: Add comment
COMMENT ON COLUMN products.is_exclusive_free IS 
'Marks product as free for exclusive members (bundling package buyers)';

-- ============================================
-- EXAMPLE: Mark some products as exclusive
-- ============================================
-- Uncomment and modify as needed:

-- UPDATE products 
-- SET is_exclusive_free = TRUE 
-- WHERE title ILIKE '%exclusive%' 
--    OR title ILIKE '%member%'
--    OR title ILIKE '%bonus%';

-- ============================================
-- VERIFY
-- ============================================
-- Check exclusive products:
-- SELECT id, title, price, is_exclusive_free 
-- FROM products 
-- WHERE is_exclusive_free = TRUE;

-- ============================================
-- NOTES
-- ============================================
-- 1. Products marked as is_exclusive_free = TRUE will appear in exclusive-member.html
-- 2. Only users who purchased bundling packages can access these products
-- 3. Claiming creates an order with payment_status = 'free_exclusive'
-- 4. Users can claim each product once
-- ============================================
