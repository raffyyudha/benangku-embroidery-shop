-- ============================================
-- CREATE BLOGS TABLE
-- ============================================
-- This script creates the blogs table and related tables
-- ============================================

-- Step 1: Create blogs table
CREATE TABLE IF NOT EXISTS blogs (
    id BIGSERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    excerpt TEXT,
    content TEXT NOT NULL,
    featured_image TEXT,
    author_id UUID REFERENCES auth.users(id),
    status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Step 2: Create blog_images table (for multiple images per blog)
CREATE TABLE IF NOT EXISTS blog_images (
    id BIGSERIAL PRIMARY KEY,
    blog_id BIGINT REFERENCES blogs(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    caption TEXT,
    position INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Step 3: Create blog_tags table
CREATE TABLE IF NOT EXISTS blog_tags (
    id BIGSERIAL PRIMARY KEY,
    blog_id BIGINT REFERENCES blogs(id) ON DELETE CASCADE,
    tag TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Step 4: Create indexes
CREATE INDEX IF NOT EXISTS idx_blogs_slug ON blogs(slug);
CREATE INDEX IF NOT EXISTS idx_blogs_status ON blogs(status);
CREATE INDEX IF NOT EXISTS idx_blogs_published_at ON blogs(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_blog_images_blog_id ON blog_images(blog_id);
CREATE INDEX IF NOT EXISTS idx_blog_tags_blog_id ON blog_tags(blog_id);
CREATE INDEX IF NOT EXISTS idx_blog_tags_tag ON blog_tags(tag);

-- Step 5: Add comments
COMMENT ON TABLE blogs IS 'Blog posts for the website';
COMMENT ON TABLE blog_images IS 'Multiple images for each blog post';
COMMENT ON TABLE blog_tags IS 'Tags for categorizing blog posts';

-- Step 6: Enable Row Level Security (RLS)
ALTER TABLE blogs ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_tags ENABLE ROW LEVEL SECURITY;

-- Step 7: Create RLS Policies
-- Allow public to read published blogs
CREATE POLICY "Public can read published blogs" ON blogs
    FOR SELECT USING (status = 'published');

-- Allow public to read blog images
CREATE POLICY "Public can read blog images" ON blog_images
    FOR SELECT USING (true);

-- Allow public to read blog tags
CREATE POLICY "Public can read blog tags" ON blog_tags
    FOR SELECT USING (true);

-- Allow authenticated users to insert/update/delete their own blogs
CREATE POLICY "Users can insert their own blogs" ON blogs
    FOR INSERT WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Users can update their own blogs" ON blogs
    FOR UPDATE USING (auth.uid() = author_id);

CREATE POLICY "Users can delete their own blogs" ON blogs
    FOR DELETE USING (auth.uid() = author_id);

-- Step 8: Create storage bucket for blog images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'blog-images',
    'blog-images',
    true,
    52428800, -- 50MB limit
    ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO NOTHING;

-- Step 9: Create storage policies
CREATE POLICY "Public can view blog images" ON storage.objects
    FOR SELECT USING (bucket_id = 'blog-images');

CREATE POLICY "Authenticated users can upload blog images" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'blog-images' 
        AND auth.role() = 'authenticated'
    );

CREATE POLICY "Users can update their own blog images" ON storage.objects
    FOR UPDATE USING (
        bucket_id = 'blog-images' 
        AND auth.uid() = owner
    );

CREATE POLICY "Users can delete their own blog images" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'blog-images' 
        AND auth.uid() = owner
    );

-- ============================================
-- SAMPLE DATA (Optional)
-- ============================================
-- Uncomment to insert sample blog posts

/*
INSERT INTO blogs (title, slug, excerpt, content, featured_image, status, published_at)
VALUES 
(
    'Getting Started with Digital Art',
    'getting-started-digital-art',
    'Learn the basics of digital art creation and embroidery design.',
    '<p>Digital art has revolutionized the way we create and share designs...</p>',
    'https://via.placeholder.com/800x400?text=Digital+Art',
    'published',
    NOW()
),
(
    'Top 10 Embroidery Designs for 2025',
    'top-10-embroidery-designs-2025',
    'Discover the trending embroidery designs that are taking the world by storm.',
    '<p>This year brings exciting new trends in embroidery design...</p>',
    'https://via.placeholder.com/800x400?text=Embroidery+2025',
    'published',
    NOW()
),
(
    'How to Choose the Right Design for Your Project',
    'choose-right-design',
    'A comprehensive guide to selecting the perfect design for your needs.',
    '<p>Choosing the right design can make or break your project...</p>',
    'https://via.placeholder.com/800x400?text=Choose+Design',
    'published',
    NOW()
);
*/

-- ============================================
-- VERIFY
-- ============================================
-- Check tables created:
-- SELECT * FROM blogs;
-- SELECT * FROM blog_images;
-- SELECT * FROM blog_tags;
