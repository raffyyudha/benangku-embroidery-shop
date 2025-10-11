-- =====================================================
-- SET USER AS ADMIN
-- Run this in Supabase SQL Editor
-- =====================================================

-- STEP 1: Check if is_admin column exists
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'profiles' AND column_name = 'is_admin'
    ) THEN
        -- Add is_admin column if not exists
        ALTER TABLE profiles ADD COLUMN is_admin BOOLEAN DEFAULT false;
        RAISE NOTICE 'Column is_admin added to profiles table';
    ELSE
        RAISE NOTICE 'Column is_admin already exists';
    END IF;
END $$;

-- STEP 2: Set raffyyudha18@gmail.com as admin
UPDATE profiles 
SET is_admin = true 
WHERE email = 'raffyyudha18@gmail.com';

-- STEP 3: Verify admin status
SELECT id, email, full_name, is_admin, created_at 
FROM profiles 
WHERE email = 'raffyyudha18@gmail.com';

-- =====================================================
-- NOTES:
-- If user doesn't exist yet:
-- 1. Register at index.html first
-- 2. Verify email
-- 3. Then run this SQL
--
-- Expected result: is_admin = true ✅
-- =====================================================
