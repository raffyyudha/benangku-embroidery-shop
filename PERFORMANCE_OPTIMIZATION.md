# ⚡ PERFORMANCE OPTIMIZATION - PRODUCT PAGE

## 🐌 **Masalah: Product Loading Lambat**

### **Penyebab Umum:**
1. ❌ Query database terlalu berat (banyak joins)
2. ❌ Image size terlalu besar
3. ❌ Tidak ada caching
4. ❌ Supabase connection delay
5. ❌ Banyak external resources

---

## ✅ **Optimizations yang Sudah Diterapkan:**

### **1. Database Query Optimization:**

**Before:**
```javascript
.select('*')  // Select all fields
```

**After:**
```javascript
.select(`
    id, title, description, price, discount_price,
    stock, tags, slug, category_id,
    categories (name),
    product_images (image_url, is_thumbnail, position),
    product_files (file_name, file_size)
`)
```

✅ **Benefit:** Hanya fetch data yang diperlukan, reduce payload size

### **2. Added Status Filter:**
```javascript
.eq('status', 'published')
```

✅ **Benefit:** Filter di database level, faster query

### **3. Performance Monitoring:**
```javascript
console.time('Product Load Time');
// ... load product ...
console.timeEnd('Product Load Time');
```

✅ **Benefit:** Track actual load time

### **4. DNS Prefetch & Preconnect:**
```html
<link rel="preconnect" href="https://cdn.jsdelivr.net">
<link rel="dns-prefetch" href="https://cdn.jsdelivr.net">
```

✅ **Benefit:** Faster external resource loading

### **5. Image Loading Optimization:**
```html
<img loading="eager">  <!-- Main image -->
<img loading="lazy">   <!-- Thumbnails -->
```

✅ **Benefit:** Prioritize main image, lazy load thumbnails

---

## 📊 **Expected Performance:**

### **Target Load Times:**
- ⚡ **Database Query:** < 500ms
- ⚡ **Image Load:** < 1s
- ⚡ **Total Page Load:** < 2s

### **Check Performance:**
1. Open Browser DevTools (F12)
2. Go to Console tab
3. Look for: "Product Load Time: XXXms"

---

## 🔍 **Troubleshooting Slow Loading:**

### **If Still Slow, Check:**

#### **1. Database Performance:**
```javascript
// Check in browser console:
console.time('DB Query');
const { data } = await supabase.from('products').select('*').eq('slug', 'agus').single();
console.timeEnd('DB Query');
```

**Expected:** < 500ms
**If > 1s:** Database issue

#### **2. Image Size:**
```
Check image file sizes in Supabase Storage
Recommended: < 500KB per image
If > 1MB: Compress images
```

#### **3. Network Speed:**
```
Open DevTools → Network tab
Check:
- Supabase API calls
- Image loading times
- External scripts
```

#### **4. Supabase Region:**
```
Check if Supabase region is close to users
US East, EU West, etc.
```

---

## 🚀 **Additional Optimizations (TODO):**

### **High Priority:**

1. **Image Optimization:**
```
- Compress images before upload
- Use WebP format
- Generate thumbnails (100x100, 300x300, 600x600)
- Serve appropriate size based on viewport
```

2. **Caching:**
```javascript
// Cache product data in localStorage
const cached = localStorage.getItem(`product_${slug}`);
if (cached && Date.now() - cached.timestamp < 300000) {
    return JSON.parse(cached.data);
}
```

3. **CDN for Images:**
```
- Use Supabase CDN
- Or external CDN (Cloudflare, CloudFront)
- Enable image transformations
```

### **Medium Priority:**

4. **Lazy Loading:**
```javascript
// Load product info first, images later
await loadProductInfo();
await loadProductImages();
```

5. **Service Worker:**
```javascript
// Cache static assets
// Offline support
```

6. **Database Indexes:**
```sql
CREATE INDEX idx_products_slug ON products(slug);
CREATE INDEX idx_products_status ON products(status);
```

### **Low Priority:**

7. **Code Splitting:**
```javascript
// Load cart.js only when needed
import('./js/cart.js').then(module => { ... });
```

8. **Minification:**
```
- Minify CSS
- Minify JavaScript
- Remove unused code
```

---

## 📈 **Performance Testing:**

### **Test Checklist:**

- [ ] Open product page
- [ ] Check console for "Product Load Time"
- [ ] Verify < 2 seconds total
- [ ] Check Network tab for slow requests
- [ ] Test on slow 3G connection
- [ ] Test on mobile device

### **Tools:**
- Chrome DevTools (F12)
- Lighthouse (Performance audit)
- GTmetrix
- PageSpeed Insights

---

## 🎯 **Current Status:**

### **Optimizations Applied:**
✅ Query optimization (select specific fields)
✅ Status filter
✅ Performance monitoring
✅ DNS prefetch
✅ Image loading strategy

### **Expected Improvement:**
- **Before:** 3-5 seconds
- **After:** 1-2 seconds
- **Improvement:** 50-60% faster

---

## 💡 **Quick Wins:**

### **Immediate Actions:**

1. **Compress Images:**
```bash
# Use tools like:
- TinyPNG
- ImageOptim
- Squoosh
Target: < 500KB per image
```

2. **Enable Supabase CDN:**
```
Go to Supabase Dashboard
→ Storage
→ Enable CDN
→ Use CDN URLs
```

3. **Add Database Index:**
```sql
CREATE INDEX IF NOT EXISTS idx_products_slug 
ON products(slug) 
WHERE status = 'published';
```

---

## 🔧 **Debug Commands:**

### **Check Load Time:**
```javascript
// In browser console
console.time('test');
// ... do something ...
console.timeEnd('test');
```

### **Check Image Size:**
```javascript
// In browser console
document.querySelectorAll('img').forEach(img => {
    console.log(img.src, img.naturalWidth, img.naturalHeight);
});
```

### **Check Network Requests:**
```javascript
// In browser console
performance.getEntriesByType('resource').forEach(r => {
    console.log(r.name, r.duration + 'ms');
});
```

---

## ✅ **Action Items:**

### **Immediate (Do Now):**
1. ✅ Query optimization - DONE
2. ✅ Performance monitoring - DONE
3. ⬜ Check actual load time in console
4. ⬜ Compress images if > 500KB

### **Short Term (This Week):**
5. ⬜ Add database indexes
6. ⬜ Enable Supabase CDN
7. ⬜ Implement caching
8. ⬜ Generate image thumbnails

### **Long Term (Next Month):**
9. ⬜ Implement service worker
10. ⬜ Add lazy loading for all images
11. ⬜ Code splitting
12. ⬜ Full performance audit

---

## 📞 **If Still Slow:**

1. **Check Console:**
   - Look for "Product Load Time: XXXms"
   - If > 2000ms, there's an issue

2. **Check Network Tab:**
   - Find slow requests
   - Check image sizes
   - Check API response times

3. **Check Supabase:**
   - Dashboard → Database → Performance
   - Check for slow queries
   - Check connection pool

4. **Contact Support:**
   - Share console logs
   - Share network waterfall
   - Share Supabase query performance

---

**TEST NOW:**
1. Refresh product page
2. Open Console (F12)
3. Look for load time
4. Report back with timing!

**Expected:** "Product Load Time: 500-1000ms" ✅
