# 🐛 DEBUG UPLOAD ISSUE - Step by Step Fix

## ❌ Problem:
- Files uploaded berkali-kali tapi tetap kosong
- "Tidak ada file yang dipilih" saat edit
- Files tidak tersimpan di Storage atau Database

---

## ✅ SOLUTION - Follow These Steps:

### **STEP 1: Run Storage Fix SQL** (IMPORTANT!)

```
1. Buka: https://supabase.com/dashboard
2. SQL Editor → New Query
3. Copy SEMUA isi file: fix_storage_upload.sql
4. Paste → RUN
5. Wait for success
6. Expected output: 3 rows showing buckets info
```

**What this does:**
- ✅ Create storage buckets if not exist
- ✅ Set OPEN policies for testing (no restrictions)
- ✅ Verify buckets configuration

---

### **STEP 2: Verify Buckets Created**

```
1. Supabase Dashboard → Storage
2. Should see 3 buckets:
   ├─ product-images (PUBLIC) ✅
   ├─ product-videos (PUBLIC) ✅
   └─ product-files (PRIVATE) ✅
```

**If buckets tidak ada:**
- Click "New Bucket"
- Create manually:
  - Name: product-images, Public: YES
  - Name: product-videos, Public: YES
  - Name: product-files, Public: NO
- Then run fix_storage_upload.sql lagi

---

### **STEP 3: Test Upload dengan Console Logging**

```
1. Refresh: admin/products.html (Ctrl+Shift+R)
2. Open Browser Console (F12)
3. Click "Add New Product"
4. Fill form + Select files:
   ├─ 1-3 small images (< 1MB each)
   ├─ Skip video for now
   └─ 1 small ZIP file (< 10MB)
5. Click "Save Product"
6. WATCH CONSOLE for messages
```

---

## 🔍 Console Messages to Look For:

### SUCCESS Path:
```
📸 Image files selected: 3
📤 Uploading image 1/3: photo1.jpg
✅ Image uploaded: uuid_timestamp_0.jpg
🔗 Public URL: https://...
✅ Image saved to database
📤 Uploading image 2/3: photo2.jpg
✅ Image uploaded: uuid_timestamp_1.jpg
🔗 Public URL: https://...
✅ Image saved to database
📤 Uploading image 3/3: photo3.jpg
✅ Image uploaded: uuid_timestamp_2.jpg
🔗 Public URL: https://...
✅ Image saved to database
🎉 All images uploaded successfully!
📦 Digital file selected: design.zip
📤 Uploading file: uuid_timestamp.zip (5.23 MB)
✅ File uploaded
✅ File saved to database
[Alert] Product added successfully!
```

### ERROR Path - Bucket Not Found:
```
📸 Image files selected: 3
📤 Uploading image 1/3: photo1.jpg
❌ Image upload error: {
  statusCode: '404',
  error: 'Not found',
  message: 'Bucket not found'
}
[Alert] Error uploading image 1: Bucket not found
```

**FIX:** Run fix_storage_upload.sql

---

### ERROR Path - Permission Denied:
```
📸 Image files selected: 3
📤 Uploading image 1/3: photo1.jpg
❌ Image upload error: {
  statusCode: '403',
  error: 'Forbidden',
  message: 'new row violates row-level security policy'
}
[Alert] Error uploading image 1: new row violates row-level security policy
```

**FIX:** Run fix_storage_upload.sql (creates open policies)

---

### ERROR Path - File Too Large:
```
📸 Image files selected: 1
📤 Uploading image 1/1: huge-photo.jpg
❌ Image upload error: {
  statusCode: '413',
  error: 'Payload Too Large',
  message: 'The resource requested exceeds the maximum size'
}
[Alert] Error uploading image 1: The resource requested exceeds the maximum size
```

**FIX:** Compress image or use smaller files

---

## 🧪 Manual Test Upload (Console):

If upload fails, test directly in console:

```javascript
// Test 1: Check if logged in
const user = await supabase.auth.getUser();
console.log('Logged in as:', user.data.user?.email);

// Test 2: List buckets
const { data: buckets, error } = await supabase.storage.listBuckets();
console.log('Buckets:', buckets);

// Test 3: Test upload (create small test file first)
// Create a small blob
const blob = new Blob(['test'], { type: 'text/plain' });
const file = new File([blob], 'test.txt');

// Try upload
const { data, error: uploadError } = await supabase.storage
  .from('product-images')
  .upload('test-' + Date.now() + '.txt', file);

console.log('Upload result:', data, uploadError);
```

---

## 📋 Checklist untuk Debug:

### Check 1: User Logged In?
```
Console → Run:
await supabase.auth.getUser()

Expected: { data: { user: { email: "..." } } }
If null: Login first!
```

### Check 2: Buckets Exist?
```
Dashboard → Storage
Expected: 3 buckets visible
If not: Run fix_storage_upload.sql
```

### Check 3: Policies Active?
```
Dashboard → Storage → product-images → Policies
Expected: 4 policies showing
If not: Run fix_storage_upload.sql
```

### Check 4: File Size OK?
```
Images: < 5MB each
Video: < 50MB
Digital file: < 500MB
If larger: Compress first
```

### Check 5: File Format OK?
```
Images: JPG, PNG, WebP, GIF
Video: MP4, WebM
Digital: ZIP, RAR
```

---

## 🔥 Quick Fix Commands:

### If buckets completely broken, reset:

```sql
-- WARNING: This deletes ALL files!
-- Only use if testing and no important data

-- Delete all files
DELETE FROM storage.objects;

-- Delete buckets
DELETE FROM storage.buckets WHERE id IN ('product-images', 'product-videos', 'product-files');

-- Then run fix_storage_upload.sql to recreate
```

---

## ✅ After Fix, Test This:

### Test Upload Flow:
```
1. ✅ Run fix_storage_upload.sql
2. ✅ Verify 3 buckets exist in Dashboard
3. ✅ Refresh admin/products.html
4. ✅ Open console (F12)
5. ✅ Add New Product
6. ✅ Upload 1 small image (100KB)
7. ✅ Save
8. ✅ Watch console for success messages
9. ✅ Edit product → Should see image thumbnail
10. ✅ Dashboard → Storage → product-images → File should be there!
```

---

## 📊 Where Files Are Stored:

### Supabase Storage Structure:
```
Storage
├─ product-images/
│  ├─ uuid_timestamp_0.jpg (product 1, image 1)
│  ├─ uuid_timestamp_1.jpg (product 1, image 2)
│  └─ uuid_timestamp_0.jpg (product 2, image 1)
├─ product-videos/
│  └─ uuid_timestamp.mp4 (product 1, video)
└─ product-files/
   └─ uuid_timestamp.zip (product 1, digital file)
```

### Database Tables:
```
product_images
├─ id (serial)
├─ product_id (uuid)
├─ image_url (text) ← Storage URL
├─ position (int)
└─ is_thumbnail (bool)

product_videos
├─ id (serial)
├─ product_id (uuid)
└─ video_url (text) ← Storage URL

product_files
├─ id (uuid)
├─ product_id (uuid)
├─ file_url (text) ← Storage URL
├─ file_name (text)
├─ file_size (bigint)
└─ file_type (text)
```

---

## 🎯 Expected Result After Fix:

### Upload:
```
1. Select files ✅
2. Click Save ✅
3. Console shows upload progress ✅
4. Success alert ✅
5. Files in Storage ✅
6. URLs in Database ✅
```

### Edit:
```
1. Click Edit ✅
2. Modal shows:
   - Existing Images: [🖼️] [🖼️] [🖼️] ✅
   - Existing Video: [▶️] ✅
   - Existing File: [📦 design.zip (5.2 MB)] ✅
```

### Homepage:
```
1. Product shows with thumbnail ✅
2. Image loads from Storage ✅
3. No broken images ✅
```

---

## 📁 Files to Use:

1. ✅ **fix_storage_upload.sql** - Run this FIRST!
2. ✅ **admin/products.html** - Already updated with logging
3. ✅ **DEBUG_UPLOAD_ISSUE.md** - This guide

---

## 🔄 Summary of Changes:

### SQL:
- Created fix_storage_upload.sql
- Simple OPEN policies for testing
- Auto-create buckets

### JavaScript:
- Added comprehensive console logging
- Show upload progress with emoji
- Alert on each error
- Track each step of upload

---

**RUN fix_storage_upload.sql SEKARANG, lalu test upload lagi!** 🚀

Buka console (F12) untuk lihat detailed error messages!
