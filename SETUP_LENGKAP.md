# 🚀 SETUP LENGKAP EMBROPRIME

## 📋 Langkah-Langkah Setup

### STEP 1: Setup Database Tables ✅

1. **Buka Supabase Dashboard**
   ```
   https://supabase.com/dashboard/project/rpedarpzosdpjtmcailf
   ```

2. **Klik SQL Editor** (di sidebar kiri)

3. **Klik "+ New Query"**

4. **Copy semua isi file `database_setup.sql`**
   - Buka file: `database_setup.sql`
   - Select all (Ctrl+A)
   - Copy (Ctrl+C)

5. **Paste di SQL Editor** dan klik **RUN** (atau Ctrl+Enter)

6. **Tunggu sampai selesai** (biasanya 30-60 detik)

7. **Verify Tables Created:**
   - Klik **Table Editor** (sidebar)
   - Seharusnya muncul 15 tables:
     - ✅ profiles
     - ✅ categories  
     - ✅ products
     - ✅ product_images
     - ✅ product_videos
     - ✅ product_files
     - ✅ bulk_discounts
     - ✅ orders
     - ✅ order_items
     - ✅ download_links
     - ✅ reviews
     - ✅ review_images
     - ✅ coupons
     - ✅ wishlist
     - ✅ cart_items

---

### STEP 2: Setup Storage Buckets ✅

#### **Option A: Via Dashboard (RECOMMENDED - Lebih Mudah)**

1. **Klik Storage** (sidebar kiri)

2. **Create Bucket 1: product-images**
   - Klik "New Bucket"
   - Name: `product-images`
   - Public: **✅ CHECK (Centang)**
   - File size limit: 50 MB
   - Allowed MIME types: `image/jpeg, image/png, image/webp, image/gif`
   - Klik "Create bucket"

3. **Create Bucket 2: product-videos**
   - Name: `product-videos`
   - Public: **✅ CHECK**
   - File size limit: 50 MB
   - Allowed MIME types: `video/mp4, video/webm`
   - Klik "Create bucket"

4. **Create Bucket 3: product-files**
   - Name: `product-files`
   - Public: **❌ UNCHECK (Jangan centang!)**
   - File size limit: 500 MB
   - Allowed MIME types: `application/zip, application/x-rar-compressed`
   - Klik "Create bucket"

5. **Create Bucket 4: avatars**
   - Name: `avatars`
   - Public: **✅ CHECK**
   - File size limit: 5 MB
   - Allowed MIME types: `image/jpeg, image/png, image/webp`
   - Klik "Create bucket"

#### **Option B: Via SQL**

1. Klik **SQL Editor**
2. Copy isi file `storage_buckets_setup.sql`
3. Paste dan RUN

---

### STEP 3: Setup Storage Policies ✅

1. **Klik SQL Editor**

2. **Copy semua isi file `storage_buckets_setup.sql`**

3. **Paste dan RUN**

4. **Verify Policies:**
   - Klik Storage → pilih bucket → tab "Policies"
   - Setiap bucket harus ada 4 policies:
     - SELECT (view)
     - INSERT (upload)
     - UPDATE (edit)
     - DELETE (hapus)

---

### STEP 4: Enable Google OAuth (OPTIONAL)

1. **Klik Authentication** → **Providers** (sidebar)

2. **Enable Google Provider:**
   - Toggle Google → ON
   - Akan muncul form untuk Google Client ID & Secret

3. **Get Google OAuth Credentials:**
   
   **A. Buka Google Cloud Console:**
   ```
   https://console.cloud.google.com/
   ```
   
   **B. Create Project (jika belum ada):**
   - Klik "Select a project" → "New Project"
   - Project name: "Embroprime"
   - Klik "Create"
   
   **C. Enable Google+ API:**
   - Search: "Google+ API"
   - Klik "Enable"
   
   **D. Create OAuth Credentials:**
   - Klik "Credentials" (sidebar)
   - Klik "Create Credentials" → "OAuth client ID"
   - Application type: "Web application"
   - Name: "Embroprime"
   - Authorized redirect URIs:
     ```
     https://rpedarpzosdpjtmcailf.supabase.co/auth/v1/callback
     ```
   - Klik "Create"
   - **Copy** Client ID & Client Secret

4. **Paste di Supabase:**
   - Kembali ke Supabase → Authentication → Providers → Google
   - Paste Client ID
   - Paste Client Secret
   - Klik "Save"

---

### STEP 5: Test Authentication ✅

1. **Buka website Anda:**
   ```
   Buka file: index.html di browser
   ```

2. **Klik icon Person** di header (kanan atas)

3. **Klik "Register"**

4. **Isi form:**
   - Full Name: `Test User`
   - Email: `test@embroprime.com`
   - Password: `test123456`
   - Confirm Password: `test123456`
   - ✅ Check "I agree"

5. **Klik "Create Account"**

6. **Check Email:**
   - Buka inbox email `test@embroprime.com`
   - Klik link verifikasi dari Supabase
   - Account terverifikasi!

7. **Login:**
   - Kembali ke website
   - Klik icon Person → "Login"
   - Email: `test@embroprime.com`
   - Password: `test123456`
   - Klik "Login"

8. **Verify Login Success:**
   - Halaman akan reload
   - Header berubah menampilkan email Anda
   - Menu berubah: "My Account", "My Purchases", "Downloads", "Logout"

---

### STEP 6: Verify Data di Database ✅

1. **Klik Table Editor**

2. **Klik table "profiles"**
   - Seharusnya ada 1 row dengan data:
     - id: [UUID]
     - email: test@embroprime.com
     - full_name: Test User
     - is_admin: false
     - created_at: [timestamp]

3. **Jika ada data = SUCCESS!** ✅

---

## 🔥 Troubleshooting

### Problem: SQL Error saat run `database_setup.sql`

**Error: "relation profiles already exists"**
- **Solution:** Tables sudah dibuat sebelumnya
- **Action:** Skip Step 1, lanjut ke Step 2

**Error: "permission denied"**
- **Solution:** Anda bukan owner project
- **Action:** Login dengan account owner Supabase

---

### Problem: Storage bucket creation failed

**Error: "Bucket already exists"**
- **Solution:** Bucket sudah dibuat
- **Action:** Lanjut ke setup policies

**Error: "Invalid bucket name"**
- **Solution:** Nama bucket harus lowercase, no spaces
- **Action:** Gunakan nama: `product-images` bukan `Product Images`

---

### Problem: Authentication tidak bekerja

**Error di console: "EmbropAuth is not defined"**
- **Solution:** File `js/supabase-config.js` belum load
- **Action:** 
  1. Check file ada di: `js/supabase-config.js`
  2. Check di `index.html` ada script tag: `<script src="./js/supabase-config.js"></script>`
  3. Reload browser (Ctrl+F5)

**Error: "Invalid API key"**
- **Solution:** Supabase credentials salah
- **Action:**
  1. Buka `js/supabase-config.js`
  2. Verify line 2-3:
     ```javascript
     const SUPABASE_URL = 'https://rpedarpzosdpjtmcailf.supabase.co';
     const SUPABASE_ANON_KEY = 'eyJhbGc...';
     ```
  3. Compare dengan credentials di Supabase Dashboard → Settings → API

---

### Problem: Modal login tidak muncul

**Solution:**
1. Check browser console (F12) untuk errors
2. Pastikan Bootstrap & jQuery sudah load (sudah ada di template Shopify)
3. Clear browser cache (Ctrl+Shift+Delete)
4. Reload page (Ctrl+F5)

---

### Problem: Email verifikasi tidak terkirim

**Solution:**
1. Check spam folder
2. Check di Supabase Dashboard → Authentication → Users
   - Jika user ada tapi "Confirmed" = false, manual confirm:
   - Klik user → "Confirm email"
3. Check email settings di Supabase:
   - Authentication → Email Templates
   - Pastikan email service enabled

---

## ✅ Checklist Final

Setelah semua setup, verify:

- [ ] **Database:** 15 tables created
- [ ] **Storage:** 4 buckets created (product-images, product-videos, product-files, avatars)
- [ ] **Policies:** Storage policies applied
- [ ] **Auth:** Email/password login works
- [ ] **Google OAuth:** (Optional) Google login works
- [ ] **Test User:** Created dan bisa login
- [ ] **Header:** Berubah saat login/logout
- [ ] **Browser Console:** No errors

---

## 🎯 Next Steps

Setelah setup complete:

### 1. Upload Test Product (Coming Next)
- Create product upload form
- Test image upload ke bucket
- Test file upload ke bucket

### 2. Build Product Listing
- Display products dari database
- Filter by category
- Search functionality

### 3. Build Checkout
- Shopping cart
- Stripe payment
- Order creation

### 4. Build Downloads
- Generate download links
- Expiring links (48 hours)
- Email delivery

---

## 📞 Status Check

**Run this in Browser Console (F12):**

```javascript
// Test Supabase Connection
console.log('Supabase URL:', SUPABASE_URL);

// Test Auth
EmbropAuth.getCurrentUser().then(user => {
  if (user) {
    console.log('✅ Logged in as:', user.email);
  } else {
    console.log('❌ Not logged in');
  }
});

// Test Products (should return empty array for now)
EmbropProducts.getAll().then(products => {
  console.log('Products count:', products.length);
});
```

**Expected Output:**
```
Supabase URL: https://rpedarpzosdpjtmcailf.supabase.co
✅ Logged in as: test@embroprime.com
Products count: 0
```

---

## 🎊 DONE!

Jika semua checklist hijau, sistem Anda sudah **100% ready**! 🚀

**What's working:**
- ✅ User registration
- ✅ Email verification
- ✅ Login/logout
- ✅ Session management
- ✅ Database connection
- ✅ Storage ready

**Next: Build features!**
- Product upload
- Product listing
- Shopping cart
- Checkout
- Downloads

Mau lanjut ke mana? 🤔
