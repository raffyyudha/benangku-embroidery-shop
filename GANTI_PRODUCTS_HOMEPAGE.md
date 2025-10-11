# 🎯 Cara Ganti Products di Homepage

## Ada 2 Cara:

### **CARA 1: Dynamic (Recommended)** - Auto-load dari Database
- ✅ Products auto-update saat add new product
- ✅ Easy manage via admin dashboard
- ✅ Professional & scalable

### **CARA 2: Manual Edit HTML** - Quick but Static
- ✅ Quick fix untuk testing
- ❌ Harus edit manual setiap kali ganti product
- ❌ Tidak scalable

---

## 🚀 CARA 1: Dynamic Products (RECOMMENDED)

### **Step 1: Add Products via Admin Dashboard**

```
1. Buka: admin/products.html
2. Click "Add New Product"
3. Fill form untuk setiap product:

Example Product 1:
├─ Title: Mandala Flower Embroidery Design
├─ Description: Beautiful intricate mandala flower pattern perfect for embroidery projects
├─ Category: Mandala
├─ Price: 15.00
├─ Discount: 12.00 (optional)
├─ Status: Published ← IMPORTANT!
├─ Tags: mandala, flower, embroidery, digital, art
├─ Images: Upload 3-5 photos dari berbagai angle
├─ Video: (Optional) Upload 10-15s preview video
└─ File: Upload RAR/ZIP file design

4. Click "Save Product"
5. Repeat untuk 5-10 products
```

---

### **Step 2: Integrate Dynamic Product Loading**

**A. Tambahkan Script di index.html**

Buka `index.html`, cari bagian sebelum `</body>`, tambahkan:

```html
<!-- Load Products dari Supabase -->
<script src="./js/load-products-homepage.js"></script>
```

**B. Find Product Container di HTML**

Cari section ini di index.html (sekitar line 1800-2200):

```html
<!-- Featured Products / Product Carousel -->
<div class="product-area">
    <div class="container">
        <!-- Products akan load di sini -->
    </div>
</div>
```

**C. Replace Static Products**

Option 1: Tambahkan ID untuk targeting:
```html
<div class="product-area">
    <div class="container">
        <div id="featured-products" class="row">
            <!-- Dynamic products akan load di sini -->
            <p style="text-align: center; padding: 50px;">Loading products...</p>
        </div>
    </div>
</div>
```

Option 2: Update `load-products-homepage.js` line 21:
```javascript
// Ganti selector sesuai class di HTML Anda
const productContainer = document.querySelector('#featured-products');
// atau
const productContainer = document.querySelector('.product-carousel');
```

---

### **Step 3: Test Dynamic Loading**

```
1. Save all changes
2. Refresh index.html (Ctrl+F5)
3. Open browser console (F12)
4. Check for:
   - "Loaded X products" message ✅
   - Products muncul menggantikan dummy products ✅
5. If not working:
   - Check console for errors
   - Verify products status = 'published' di admin
   - Check selector di load-products-homepage.js
```

---

## ⚡ CARA 2: Manual Edit HTML (Quick Fix)

Jika mau quick test tanpa dynamic loading:

### **Step 1: Find Product Section**

Buka `index.html`, cari bagian product carousel (sekitar line 1800-2200):

```html
<div class="product-item">
    <div class="product-img">
        <img src="cdn/shop/files/product-watch.webp" alt="Dummy text">
    </div>
    <h3>Dummy text for title</h3>
    <p>$39.00</p>
</div>
```

### **Step 2: Replace Manual**

Ganti dengan product Anda:

```html
<div class="product-item">
    <div class="product-img">
        <img src="images/your-product-1.jpg" alt="Mandala Design">
    </div>
    <h3>Beautiful Mandala Design</h3>
    <p>$15.00</p>
</div>
```

### **Step 3: Upload Images**

```
1. Buat folder: images/products/
2. Copy foto products Anda ke folder tersebut
3. Rename jadi: product-1.jpg, product-2.jpg, dst
4. Update src di HTML
```

**Cons cara ini:**
- ❌ Harus edit manual setiap kali add/remove product
- ❌ Tidak connect ke database
- ❌ Tidak bisa manage via admin dashboard
- ❌ Not scalable

---

## 📋 Product Upload Checklist

Untuk setiap product yang Anda add:

### Required:
- ✅ **Title** (max 140 chars, descriptive)
- ✅ **Description** (detailed, min 200 chars)
- ✅ **Category** (pilih yang sesuai)
- ✅ **Price** (USD)
- ✅ **Status** = Published (IMPORTANT!)
- ✅ **Images** (min 3-5 photos, clear & high quality)
- ✅ **Digital File** (RAR/ZIP, actual product)

### Optional but Recommended:
- ✅ **Discount Price** (untuk show sale badge)
- ✅ **Tags** (min 5-10 tags untuk SEO)
- ✅ **Video** (10-15s preview, very engaging!)

---

## 🎨 Product Photo Tips:

### Image Requirements:
- **Format:** JPG atau PNG
- **Size:** Min 800x800px, max 2000x2000px
- **File size:** Max 5MB per image
- **Quantity:** 3-10 images per product

### Photo Ideas:
1. **Main product image** - Clean, white background
2. **Detail shots** - Close-up features
3. **Mockup** - Product in use (on fabric, t-shirt, etc)
4. **Variations** - Different colors/sizes
5. **Lifestyle** - Product in real setting

---

## 🧪 Testing Workflow:

### Test 1: Add First Product
```
1. Admin → Products → Add New Product
2. Fill form lengkap dengan 1 product
3. Upload 3 images + 1 digital file
4. Status: Published
5. Save
6. Go to homepage → Product should appear ✅
```

### Test 2: Add 5 More Products
```
1. Repeat process untuk 5 products
2. Homepage should show 6 products total
3. Check carousel/grid layout
4. Test "Add to Cart" button
```

### Test 3: Edit Product
```
1. Admin → Products → Click Edit
2. Change price/title/images
3. Save
4. Homepage auto-updates ✅
```

### Test 4: Delete Product
```
1. Admin → Products → Click Delete
2. Confirm
3. Homepage auto-removes product ✅
```

---

## 📊 Homepage Layout Options:

### Option 1: Product Grid (4 columns)
```css
.product-item {
    width: 25%;
    float: left;
    padding: 15px;
}
```

### Option 2: Product Carousel (Sliding)
```javascript
// Use existing Owl Carousel or Slick slider
$('.product-carousel').owlCarousel({
    items: 4,
    loop: true,
    autoplay: true
});
```

### Option 3: Featured + New Arrivals
```
- Featured Products (Top 8)
- New Arrivals (Latest 8)
- Best Sellers (Most downloads)
```

---

## 🔥 Example Product Data:

### Product 1: Mandala Design
```
Title: Intricate Mandala Embroidery Pattern
Description: Beautiful hand-drawn mandala design perfect for embroidery projects. Includes 5 color variations and detailed instructions. Compatible with all major embroidery machines.
Category: Mandala
Price: $18.00
Discount: $15.00
Tags: mandala, embroidery, pattern, digital, art, machine, embroidery, design
Status: Published
```

### Product 2: Animal Pack
```
Title: Cute Animals Embroidery Collection
Description: Pack of 10 adorable animal designs including cat, dog, bear, rabbit, and more. Each design comes in 3 sizes. Perfect for kids' clothing and accessories.
Category: Animals
Price: $25.00
Tags: animals, cute, kids, embroidery, pack, collection, bundle
Status: Published
```

---

## ⚠️ Common Issues:

### Issue: Products tidak muncul di homepage
**Fix:**
1. Check status = 'published' (bukan draft!)
2. Check browser console for errors
3. Verify load-products-homepage.js loaded
4. Check selector targeting correct element

### Issue: Images tidak load
**Fix:**
1. Check image uploaded to Supabase Storage
2. Check bucket 'product-images' is PUBLIC
3. Verify image URL in database
4. Check browser console for 403/404 errors

### Issue: "Add to Cart" tidak bekerja
**Fix:**
1. Check supabase-config.js loaded
2. Verify EmbropCart function exists
3. Check browser console for errors

---

## ✅ Summary:

**Recommended Flow:**
1. ✅ Add 5-10 products via admin dashboard
2. ✅ Upload quality images untuk each product  
3. ✅ Set status = Published
4. ✅ Add `load-products-homepage.js` to index.html
5. ✅ Refresh homepage → Products auto-load!

**Quick Fix (Not Recommended):**
1. Manual edit HTML
2. Replace dummy products 1 by 1
3. Upload images to /images/ folder
4. Update src attributes

---

**Files Created:**
- ✅ `js/load-products-homepage.js` - Dynamic product loader
- ✅ `GANTI_PRODUCTS_HOMEPAGE.md` - This guide

**Next:**
- Add products via admin/products.html
- Test on homepage
- Adjust styling if needed

---

**Mulai dari admin dashboard untuk add products!** 🚀
