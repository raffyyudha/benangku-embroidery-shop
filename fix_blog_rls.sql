-- ============================================
-- FIX BLOG RLS POLICIES
-- ============================================
-- This fixes RLS policies to allow blog creation
-- ============================================

-- Step 1: Drop existing restrictive policies
DROP POLICY IF EXISTS "Users can insert their own blogs" ON blogs;
DROP POLICY IF EXISTS "Users can update their own blogs" ON blogs;
DROP POLICY IF EXISTS "Users can delete their own blogs" ON blogs;

-- Step 2: Create more permissive policies for authenticated users
CREATE POLICY "Authenticated users can insert blogs" ON blogs
    FOR INSERT 
    WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update blogs" ON blogs
    FOR UPDATE 
    USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete blogs" ON blogs
    FOR DELETE 
    USING (auth.role() = 'authenticated');

-- Step 3: Keep public read policy
-- (Should already exist, but create if not)
DROP POLICY IF EXISTS "Public can read published blogs" ON blogs;

CREATE POLICY "Public can read published blogs" ON blogs
    FOR SELECT 
    USING (status = 'published');

-- Step 4: Allow authenticated users to see all blogs (for admin)
CREATE POLICY "Authenticated users can read all blogs" ON blogs
    FOR SELECT 
    USING (auth.role() = 'authenticated');

-- ============================================
-- VERIFY
-- ============================================
-- Check policies:
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies 
WHERE tablename = 'blogs';

-- ============================================
-- TEST INSERT
-- ============================================
-- Try inserting a test blog:
/*
INSERT INTO blogs (title, slug, excerpt, content, status, published_at)
VALUES (
    'Test Blog Post',
    'test-blog-post',
    'This is a test blog post',
    '<p>This is the content of the test blog post.</p>',
    'published',
    NOW()
);
*/

-- If successful, delete test:
-- DELETE FROM blogs WHERE slug = 'test-blog-post';
