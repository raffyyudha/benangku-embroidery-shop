# 🔐 Admin Dashboard Setup - Embroprime

## ✅ Yang Sudah Dibuat:

### 1. **set_admin.sql** - Set User sebagai Admin
File SQL untuk memberikan akses admin ke akun Anda

### 2. **admin/dashboard.html** - Admin Dashboard
Dashboard utama dengan:
- ✅ Total Revenue, Orders, Products, Customers
- ✅ Recent Orders (5 terbaru)
- ✅ Top Products (berdasarkan downloads)
- ✅ Modern sidebar navigation
- ✅ Auto-check admin access

### 3. **admin/products.html** - Products Management  
Halaman kelola produk dengan:
- ✅ List semua products
- ✅ Search & filter products
- ✅ Add new product form (modal)
- ✅ Upload multiple images (max 10)
- ✅ Upload video (optional)
- ✅ Upload digital file (RAR/ZIP)
- ✅ Edit & delete products
- ✅ Character counter untuk title (140 chars)
- ✅ Tags support (max 13 tags)

---

## 🚀 Cara Setup Admin:

### STEP 1: Setup Database (Jika Belum)
```
1. Buka: https://supabase.com/dashboard/project/rpedarpzosdpjtmcailf
2. SQL Editor → New Query
3. Copy isi: database_setup.sql
4. Run
```

### STEP 2: Register Akun Admin
```
1. Buka: index.html
2. Klik icon Person → Register
3. Isi:
   - Full Name: Raffy Yudha
   - Email: raffyyudha18@gmail.com
   - Password: [password Anda]
4. Verify email dari inbox
5. Login
```

### STEP 3: Set Akun sebagai Admin
```
1. Supabase Dashboard → SQL Editor
2. Copy isi file: set_admin.sql
3. Run
4. Verify: Harus ada 1 row dengan is_admin = true
```

### STEP 4: Access Admin Dashboard
```
1. Buka: admin/dashboard.html
2. Login otomatis (sudah login di step 2)
3. Dashboard akan check is_admin
4. Jika admin = true, masuk ✅
5. Jika admin = false, redirect ke homepage ❌
```

---

## 📁 File Structure Admin:

```
admin/
├── dashboard.html       ← Dashboard utama
├── products.html        ← Manage products
├── orders.html          ← Manage orders (TODO)
├── customers.html       ← Manage customers (TODO)
├── categories.html      ← Manage categories (TODO)
├── coupons.html         ← Manage coupons (TODO)
├── reviews.html         ← Manage reviews (TODO)
├── analytics.html       ← Sales analytics (TODO)
└── settings.html        ← Settings (TODO)
```

**Status:**
- ✅ dashboard.html - COMPLETE
- ✅ products.html - COMPLETE
- ⏳ orders.html - Next
- ⏳ customers.html - Next
- ⏳ categories.html - Next
- ⏳ coupons.html - Next
- ⏳ reviews.html - Next
- ⏳ analytics.html - Next
- ⏳ settings.html - Next

---

## 🎨 Admin Dashboard Features:

### Dashboard (dashboard.html):
- ✅ **Statistics Cards:**
  - Total Revenue (dari orders paid)
  - Total Orders (semua orders)
  - Total Products (semua products)
  - Total Customers (semua profiles)
  
- ✅ **Recent Orders Table:**
  - Order ID
  - Customer name
  - Amount
  - Status (paid/pending/failed)
  - Date
  
- ✅ **Top Products Table:**
  - Product title
  - Price
  - Downloads count
  - Views count
  - Status

### Products (products.html):
- ✅ **Product List:**
  - Table dengan thumbnail
  - Category
  - Price
  - Status badge
  - Edit & Delete buttons
  
- ✅ **Add Product Modal:**
  - Title (max 140 chars)
  - Description (textarea)
  - Category (dropdown dari database)
  - Price & Discount Price
  - Status (draft/published/archived)
  - Tags (comma separated, max 13)
  - Images upload (max 10)
  - Video upload (optional)
  - Digital file upload (RAR/ZIP, max 500MB)

- ✅ **Search & Filter:**
  - Search by title
  - Filter by status

---

## 🎯 Cara Menggunakan:

### 1. Login sebagai Admin
```
URL: admin/dashboard.html
Auto-check: Jika tidak admin, redirect ke homepage
```

### 2. Add Product
```
1. Klik "Add New Product" button
2. Isi form:
   - Title: "Mandala Flower Design"
   - Description: "Beautiful intricate mandala..."
   - Category: Pilih "Mandala"
   - Price: 15.00
   - Discount: 10.00 (optional)
   - Status: Published
   - Tags: mandala, flower, digital art
   - Images: Upload 1-10 gambar
   - Video: Upload video preview (optional)
   - File: Upload file RAR/ZIP
3. Klik "Save Product"
4. Success! Product muncul di list
```

### 3. Edit Product
```
1. Di products list, klik button "Edit"
2. Modal akan muncul dengan data product
3. Edit yang perlu
4. Save
```

### 4. Delete Product
```
1. Klik button "Delete"
2. Confirm
3. Product terhapus (cascade delete images, files, dll)
```

### 5. View Stats
```
1. Dashboard → Lihat statistics cards
2. Recent Orders → 5 orders terbaru
3. Top Products → 5 products terpopuler
```

---

## 🔒 Security Features:

### Admin Check Function:
```javascript
async function checkAdmin() {
    const user = await EmbropAuth.getCurrentUser();
    
    if (!user) {
        // Redirect ke login
        window.location.href = '../index.html';
        return;
    }
    
    const { data: profile } = await supabase
        .from('profiles')
        .select('is_admin')
        .eq('id', user.id)
        .single();
    
    if (!profile || !profile.is_admin) {
        // Bukan admin, redirect
        alert('Access denied. Admin only!');
        window.location.href = '../index.html';
        return;
    }
    
    // Admin verified, load data
    loadDashboardData();
}
```

### Row Level Security (RLS):
- ✅ User hanya bisa edit product sendiri
- ✅ Admin bisa lihat semua data
- ✅ Public hanya bisa lihat published products
- ✅ File downloads hanya untuk buyers

---

## 🧪 Testing Admin Dashboard:

### Test 1: Admin Access
```
1. Login sebagai raffyyudha18@gmail.com
2. Buka: admin/dashboard.html
3. Expected: Dashboard loads successfully ✅
```

### Test 2: Non-Admin Access
```
1. Login sebagai user biasa (bukan admin)
2. Buka: admin/dashboard.html
3. Expected: Alert "Access denied" + redirect ✅
```

### Test 3: Add Product
```
1. Admin dashboard → Products
2. Click "Add New Product"
3. Fill form → Save
4. Expected: Product created + muncul di list ✅
```

### Test 4: Upload Files
```
1. Add product form
2. Upload images (test dengan 3-5 gambar)
3. Upload video (optional)
4. Upload file RAR/ZIP
5. Expected: All files uploaded ke Supabase Storage ✅
```

---

## 📊 Database Queries Admin:

### Get Dashboard Stats:
```sql
-- Total Revenue
SELECT SUM(total_amount) FROM orders WHERE status = 'paid';

-- Total Orders
SELECT COUNT(*) FROM orders;

-- Total Products
SELECT COUNT(*) FROM products;

-- Total Customers
SELECT COUNT(*) FROM profiles;
```

### Get Recent Orders:
```sql
SELECT o.*, p.full_name, p.email 
FROM orders o
JOIN profiles p ON o.user_id = p.id
ORDER BY o.created_at DESC
LIMIT 5;
```

### Get Top Products:
```sql
SELECT * FROM products
WHERE status = 'published'
ORDER BY downloads_count DESC
LIMIT 5;
```

---

## 🐛 Troubleshooting:

### Problem: "Access denied" saat buka dashboard
**Solution:**
1. Check di Supabase: `SELECT * FROM profiles WHERE email = 'raffyyudha18@gmail.com'`
2. Pastikan `is_admin = true`
3. Jika false, run `set_admin.sql`

### Problem: Product form tidak submit
**Solution:**
1. Open browser console (F12)
2. Check error messages
3. Verify Supabase connection
4. Check file sizes (max 500MB for digital files)

### Problem: Images tidak ter-upload
**Solution:**
1. Check storage buckets exist:
   - product-images (Public)
   - product-videos (Public)
   - product-files (Private)
2. Check storage policies (run `storage_buckets_setup.sql`)

### Problem: Dashboard stats showing 0
**Solution:**
- Normal jika database masih kosong
- Add test products untuk testing
- Stats akan update otomatis

---

## 🔥 Next Development:

### Priority 1: Orders Management
- [ ] View all orders
- [ ] Filter by status
- [ ] Update order status
- [ ] View order details
- [ ] Download invoice

### Priority 2: Customers Management
- [ ] View all customers
- [ ] Customer details
- [ ] Purchase history per customer
- [ ] Email customer

### Priority 3: Analytics
- [ ] Sales chart (daily, weekly, monthly)
- [ ] Top selling products
- [ ] Revenue trends
- [ ] Customer growth
- [ ] Download statistics

### Priority 4: Bulk Actions
- [ ] Bulk upload products (CSV)
- [ ] Bulk delete
- [ ] Bulk status update
- [ ] Export data

---

## 📞 Quick Commands:

### Set Admin:
```sql
UPDATE profiles SET is_admin = true WHERE email = 'raffyyudha18@gmail.com';
```

### Check Admin Status:
```sql
SELECT email, is_admin FROM profiles WHERE email = 'raffyyudha18@gmail.com';
```

### Count All Data:
```sql
SELECT 
  (SELECT COUNT(*) FROM products) as total_products,
  (SELECT COUNT(*) FROM orders) as total_orders,
  (SELECT COUNT(*) FROM profiles) as total_users,
  (SELECT SUM(total_amount) FROM orders WHERE status = 'paid') as total_revenue;
```

---

## ✅ Summary:

**Current Status:**
- ✅ Admin system ready
- ✅ Dashboard complete
- ✅ Products management complete
- ✅ Add product with file upload complete
- ⏳ Other pages (orders, customers, etc) - next

**To Get Started:**
1. Run `database_setup.sql` (if not done)
2. Register account: raffyyudha18@gmail.com
3. Run `set_admin.sql`
4. Access `admin/dashboard.html`
5. Start adding products!

**Admin URL:** `admin/dashboard.html`
**Your Email:** `raffyyudha18@gmail.com`

---

**Siap digunakan!** 🚀
