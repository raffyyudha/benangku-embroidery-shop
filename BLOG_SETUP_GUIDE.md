# 🚀 BLOG SETUP GUIDE - Quick Start

## 📋 SETUP CHECKLIST

### **Option 1: Run Complete Setup (RECOMMENDED)**
```sql
-- Run this ONE file in Supabase SQL Editor
-- File: create_blogs_table.sql

-- This will create:
✅ blogs table
✅ blog_images table
✅ blog_tags table
✅ RLS policies
✅ Storage bucket (blog-images)
✅ Storage policies
```

### **Option 2: Run Separately**
```sql
-- Step 1: Create tables
-- File: create_blogs_table.sql (lines 1-80)

-- Step 2: Create storage
-- File: create_blog_storage.sql
```

---

## 🔧 STEP-BY-STEP SETUP

### **Step 1: Open Supabase Dashboard**
```
1. Go to https://supabase.com
2. Login to your project
3. Click on your project
```

### **Step 2: Open SQL Editor**
```
1. Click "SQL Editor" in left sidebar
2. Click "New Query" button
```

### **Step 3: Copy & Paste SQL**
```
1. Open file: create_blogs_table.sql
2. Select ALL (Ctrl+A)
3. Copy (Ctrl+C)
4. Paste into Supabase SQL Editor (Ctrl+V)
```

### **Step 4: Run SQL**
```
1. Click "Run" button (bottom right)
   OR
   Press Ctrl+Enter
2. Wait for execution
3. Should see: "Success. No rows returned"
```

### **Step 5: Verify Tables Created**
```sql
-- Run this to check:
SELECT * FROM blogs;
SELECT * FROM blog_images;
SELECT * FROM blog_tags;

-- Should return empty tables (no error)
```

### **Step 6: Verify Storage Bucket**
```
1. Click "Storage" in left sidebar
2. Should see "blog-images" bucket
3. Click on it
4. Should be empty (ready for uploads)
```

---

## ✅ VERIFICATION

### **Check 1: Tables Exist**
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE '%blog%';

-- Should return:
-- blogs
-- blog_images
-- blog_tags
```

### **Check 2: Storage Bucket Exists**
```sql
SELECT * FROM storage.buckets WHERE id = 'blog-images';

-- Should return 1 row with:
-- id: blog-images
-- name: blog-images
-- public: true
```

### **Check 3: Storage Policies Exist**
```sql
SELECT policyname 
FROM pg_policies 
WHERE tablename = 'objects' 
AND policyname LIKE '%blog%';

-- Should return 4 policies:
-- Public can view blog images
-- Authenticated users can upload blog images
-- Users can update their own blog images
-- Users can delete their own blog images
```

---

## 🧪 TEST SETUP

### **Test 1: Access Admin Blog Page**
```
1. Go to: admin/blogs.html
2. Should load without errors ✅
3. Should see "Add New Blog" button ✅
```

### **Test 2: Create Test Blog**
```
1. Click "Add New Blog"
2. Fill in:
   - Title: "Test Blog Post"
   - Content: "This is a test"
   - Status: Draft
3. Click "Save Blog"
4. Should see success message ✅
5. Blog appears in list ✅
```

### **Test 3: Upload Test Image**
```
1. Create new blog
2. Click "Choose File" for featured image
3. Select any image
4. Should see preview ✅
5. Save blog
6. Check Supabase Storage → blog-images
7. Should see uploaded image ✅
```

---

## ⚠️ TROUBLESHOOTING

### **Error: "relation blogs does not exist"**
```
❌ Problem: Tables not created
✅ Solution: Run create_blogs_table.sql again
```

### **Error: "bucket blog-images does not exist"**
```
❌ Problem: Storage bucket not created
✅ Solution: Run create_blog_storage.sql
   OR
   Create manually in Supabase Dashboard:
   1. Go to Storage
   2. Click "New bucket"
   3. Name: blog-images
   4. Public: Yes
   5. Create
```

### **Error: "permission denied for table blogs"**
```
❌ Problem: RLS policies not set
✅ Solution: Run RLS policy section from create_blogs_table.sql
```

### **Error: "new row violates row-level security policy"**
```
❌ Problem: User not authenticated
✅ Solution: Make sure user is logged in as admin
```

### **Error: Image upload fails**
```
❌ Problem: Storage policies not set
✅ Solution: Run storage policy section from create_blog_storage.sql
```

---

## 📊 WHAT GETS CREATED

### **Tables:**
```
blogs
├── id (BIGSERIAL)
├── title (TEXT)
├── slug (TEXT UNIQUE)
├── excerpt (TEXT)
├── content (TEXT)
├── featured_image (TEXT)
├── author_id (UUID)
├── status (TEXT) - draft/published/archived
├── published_at (TIMESTAMPTZ)
├── created_at (TIMESTAMPTZ)
└── updated_at (TIMESTAMPTZ)

blog_images
├── id (BIGSERIAL)
├── blog_id (BIGINT)
├── image_url (TEXT)
├── caption (TEXT)
├── position (INTEGER)
└── created_at (TIMESTAMPTZ)

blog_tags
├── id (BIGSERIAL)
├── blog_id (BIGINT)
├── tag (TEXT)
└── created_at (TIMESTAMPTZ)
```

### **Storage:**
```
Bucket: blog-images
├── Public: Yes
├── File size limit: 50MB
├── Allowed types: JPEG, PNG, WebP, GIF
└── Policies: View (public), Upload/Update/Delete (authenticated)
```

### **Indexes:**
```
idx_blogs_slug - On blogs(slug)
idx_blogs_status - On blogs(status)
idx_blogs_published_at - On blogs(published_at DESC)
idx_blog_images_blog_id - On blog_images(blog_id)
idx_blog_tags_blog_id - On blog_tags(blog_id)
idx_blog_tags_tag - On blog_tags(tag)
```

---

## 🎯 QUICK REFERENCE

### **Files to Run:**
```
1. create_blogs_table.sql - Complete setup (RECOMMENDED)
   OR
2. create_blog_storage.sql - Storage only (if tables already exist)
```

### **Where to Run:**
```
Supabase Dashboard → SQL Editor → New Query → Paste → Run
```

### **What to Check:**
```
✅ Tables created (blogs, blog_images, blog_tags)
✅ Storage bucket created (blog-images)
✅ Policies set (RLS + Storage)
✅ Admin page loads (admin/blogs.html)
✅ Can create blog
✅ Can upload image
```

---

## 📞 SUPPORT

### **If Setup Fails:**
1. Check Supabase project is active
2. Check you have admin access
3. Check SQL syntax errors in console
4. Try running sections separately
5. Check RLS is enabled on tables

### **Common Issues:**
- **Tables not created** → Run SQL again
- **Storage not working** → Check bucket exists
- **Upload fails** → Check storage policies
- **Access denied** → Check RLS policies
- **User not found** → Make sure logged in

---

## ✅ SUCCESS CRITERIA

Setup is complete when:
- [×] SQL runs without errors
- [×] Tables exist in database
- [×] Storage bucket exists
- [×] Admin blog page loads
- [×] Can create blog post
- [×] Can upload image
- [×] Blog appears on homepage sidebar

---

**READY TO GO!** 🚀
