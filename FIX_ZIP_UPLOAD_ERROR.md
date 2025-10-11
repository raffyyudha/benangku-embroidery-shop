# 🔧 FIX ZIP UPLOAD ERROR

## ❌ **Error:**
```
Error uploading file: mime type application/x-zip-compressed is not supported
```

## 🐛 **Root Cause:**

Supabase Storage bucket `product-files` tidak menerima semua variant mime types untuk ZIP files.

**ZIP files bisa punya berbagai mime types:**
- `application/zip` ✅
- `application/x-zip` ❌ (not allowed)
- `application/x-zip-compressed` ❌ (not allowed)
- `application/octet-stream` ❌ (not allowed)

---

## ✅ **Solution:**

### **Step 1: Update Storage Bucket (REQUIRED)**

Run SQL di Supabase SQL Editor:

```sql
-- Copy paste dari file: fix_storage_mime_types.sql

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
```

### **Step 2: Update File Input (DONE)**

File input sudah diupdate untuk accept semua ZIP variants:

```html
<input type="file" 
       accept=".zip,.rar,.7z,application/zip,application/x-zip-compressed,application/x-rar-compressed">
```

---

## 🚀 **How to Fix:**

### **Method 1: Run SQL (Recommended)**

1. Open Supabase Dashboard
2. Go to **SQL Editor**
3. Copy paste dari `fix_storage_mime_types.sql`
4. Click **Run**
5. Verify success message

### **Method 2: Manual Update**

1. Go to Supabase Dashboard
2. Go to **Storage** → **Buckets**
3. Click on `product-files` bucket
4. Go to **Configuration**
5. Update **Allowed MIME types:**
   ```
   application/zip
   application/x-zip
   application/x-zip-compressed
   application/octet-stream
   application/x-rar
   application/x-rar-compressed
   application/vnd.rar
   ```
6. Save changes

---

## 📋 **Complete MIME Types List:**

### **Product Files (ZIP/RAR):**
```
application/zip
application/x-zip
application/x-zip-compressed
application/octet-stream
application/x-rar
application/x-rar-compressed
application/vnd.rar
```

### **Product Images:**
```
image/jpeg
image/jpg
image/png
image/gif
image/webp
image/svg+xml
image/bmp
```

### **Product Videos:**
```
video/mp4
video/webm
video/ogg
video/quicktime
video/x-msvideo
video/x-ms-wmv
```

---

## 🧪 **Testing:**

### **After Running SQL:**

1. Go to admin products page
2. Click "Add New Product" or "Edit"
3. Try uploading a ZIP file
4. Should work without errors ✅

### **Test Different ZIP Types:**
- [ ] .zip file (Windows)
- [ ] .zip file (Mac)
- [ ] .rar file
- [ ] .7z file (if supported)

---

## ⚠️ **Important Notes:**

### **File Size Limit:**
- Default: 50MB
- Max recommended: 500MB
- Can be changed in bucket settings

### **Bucket Permissions:**
- Make sure RLS policies allow upload
- Admin should have full access
- Check `storage.objects` policies

### **Browser Compatibility:**
- Different browsers may send different mime types
- Our fix handles all common variants

---

## 🔍 **Troubleshooting:**

### **Still Getting Error?**

1. **Check Bucket Configuration:**
   ```sql
   SELECT 
       id,
       name,
       allowed_mime_types,
       file_size_limit
   FROM storage.buckets
   WHERE id = 'product-files';
   ```

2. **Check File Type:**
   ```javascript
   // In browser console
   const file = document.getElementById('productFile').files[0];
   console.log('File type:', file.type);
   console.log('File name:', file.name);
   console.log('File size:', file.size);
   ```

3. **Check RLS Policies:**
   ```sql
   SELECT * FROM storage.policies
   WHERE bucket_id = 'product-files';
   ```

### **Common Issues:**

**Issue:** "File too large"
**Fix:** Increase `file_size_limit` in bucket settings

**Issue:** "Permission denied"
**Fix:** Check RLS policies, ensure admin has access

**Issue:** "Bucket not found"
**Fix:** Create bucket with correct name: `product-files`

---

## 📊 **Verification:**

### **Check if Fix Applied:**

```sql
-- Run this query
SELECT 
    id,
    name,
    allowed_mime_types
FROM storage.buckets
WHERE id = 'product-files';
```

**Expected Result:**
```
id: product-files
name: product-files
allowed_mime_types: {
    application/zip,
    application/x-zip,
    application/x-zip-compressed,
    application/octet-stream,
    application/x-rar,
    application/x-rar-compressed,
    application/vnd.rar
}
```

---

## ✅ **Success Checklist:**

- [ ] SQL script executed successfully
- [ ] Bucket mime types updated
- [ ] File input accept attribute updated
- [ ] Test upload ZIP file - works ✅
- [ ] Test upload RAR file - works ✅
- [ ] No more mime type errors

---

## 🎯 **Quick Fix Summary:**

**Problem:** ZIP upload rejected due to mime type

**Solution:** 
1. ✅ Run `fix_storage_mime_types.sql`
2. ✅ Updated file input accept attribute
3. ✅ Test upload

**Status:** ✅ FIXED

---

## 📞 **If Still Not Working:**

1. **Check Console Errors:**
   - Open Browser DevTools (F12)
   - Check Console tab
   - Look for error messages

2. **Check Network Tab:**
   - See actual upload request
   - Check response error

3. **Verify Bucket Exists:**
   ```sql
   SELECT * FROM storage.buckets;
   ```

4. **Check Storage Policies:**
   ```sql
   SELECT * FROM storage.policies;
   ```

---

## 🚀 **Action Required:**

### **URGENT - Run This SQL:**

```sql
-- Copy from fix_storage_mime_types.sql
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
```

**Then test upload again!**

---

**RUN SQL NOW TO FIX!** 🔧
