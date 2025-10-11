# 🎯 PANDUAN LENGKAP EDITING WEBSITE DEVITA ELECTRONICS
## (EXACT COPY - 100% SAMA DENGAN ASLI)

## 📋 INFORMASI PROJECT
- **Website**: Copy exact dari website asli Devita Electronics
- **Konten**: 100% sama dengan website asli
- **Struktur**: Sudah dirapikan untuk kemudahan editing
- **Status**: Siap untuk diedit dan dikustomisasi

## 🗂️ STRUKTUR FOLDER
```
devita_electronics_EXACT_COPY/
├── index.html                    ← FILE UTAMA WEBSITE
├── README_EDITING_GUIDE.md       ← Panduan ini
├── cdn/
│   └── shop/
│       ├── t/25/assets/          ← CSS & JavaScript files
│       ├── products/             ← Gambar produk (64 files)
│       └── files/                ← Gambar banner & lainnya
├── api/
├── checkouts/
├── web-pixels/
└── well-known/
```

## 🎯 BAGIAN YANG MUDAH DIEDIT

### 1. 📝 MENGEDIT TEKS/KONTEN

#### A. Hero Section (Banner Utama)
**Lokasi**: `index.html` sekitar baris 1338-1376

**Slide 1** (Native Heritage - sudah diubah):
```html
<h5 class="animated" style="color:#d4af37;">Exclusive Collection - Traditional Art</h5>
<h2 class="animated" style="color:#ffffff;">Native Heritage</h2>
<p class="animated" style="color:#dddddd;">Discover the timeless beauty...</p>
<h3 class="animated" style="color:#d4af37;"><span>Starting at </span>$299.99</h3>
```

**Slide 2** (Jaquet-Droz Grande):
```html
<h5 class="animated" style="color:#a8741a;">Exclusive Offer -30% Off This Week</h5>
<h2 class="animated" style="color:#ffffff;">Jaquet-Droz Grande</h2>
<p class="animated" style="color:#dddddd;">Axefox makes it easy to find...</p>
<h3 class="animated" style="color:#a8741a;"><span>Starting at </span>$1000.99</h3>
```

**Slide 3** (Deep Dive Watches):
```html
<h5 class="animated" style="color:#a8741a;">Exclusive Offer -20% Off This Week</h5>
<h2 class="animated" style="color:#ffffff;">Deep Dive Watches</h2>
<p class="animated" style="color:#dddddd;">Ultra deep dive watches rated...</p>
<h3 class="animated" style="color:#a8741a;"><span>Starting at </span>$1200.99</h3>
```

#### B. Informasi Kontak
**Cari dan ganti di `index.html`**:
- **Email**: `devitaelectronics@gmail.com`
- **Telepon**: `+8801234567890`
- **Alamat**: `House #00, Road #00, Dhaka, Bangladesh`

#### C. Social Media Links
**Cari bagian dengan class `social-link`**:
```html
<a href="https://www.facebook.com/" class="social-link">
<a href="https://twitter.com/" class="social-link">
<a href="https://www.instagram.com/" class="social-link">
```

### 2. 🖼️ MENGGANTI GAMBAR

#### A. Gambar Hero/Banner
**Lokasi gambar**: `cdn/shop/files/`
- `slider-24.webp` → Slide 1 (Native Heritage)
- `slider-25.webp` → Slide 2 (Jaquet-Droz)
- `slider-26.webp` → Slide 3 (Deep Dive)

**Cara ganti**:
1. Siapkan gambar ukuran 1920x800 pixel
2. Rename sesuai nama file asli
3. Replace file yang ada

#### B. Gambar Produk
**Lokasi**: `cdn/shop/products/`
**Format nama**: `[nomor]_600x_[id-unik]_grande.webp`

**Contoh file produk**:
- `13_600x_887f3ebe-6ef3-4689-83cd-67a41ccc868d_grande.webp`
- `14_600x_a7413ccc-1e9d-4669-89de-a80f23bcdd67_grande.webp`
- `15_3da7f764-3bb0-4ae4-9ce2-a0cd8aac4747_grande.webp`

**Cara ganti**:
1. Siapkan gambar ukuran 600x600 pixel
2. Rename dengan nama file yang sama persis
3. Replace file yang ada

### 3. 🎨 MENGGANTI WARNA & STYLE

#### A. Warna Utama
**File**: `cdn/shop/t/25/assets/style.css`
**Cari**: `#a8741a` (warna emas)
**Ganti dengan warna pilihan Anda**:
- Biru: `#3498db`
- Hijau: `#27ae60`
- Merah: `#e74c3c`
- Ungu: `#9b59b6`

#### B. Font & Typography
**File**: `cdn/shop/t/25/assets/style.css`
**Cari bagian font-family** dan ganti sesuai keinginan

### 4. 📦 MENGEDIT PRODUK

#### A. Nama Produk
**Cari di `index.html`**: `Product dummy title`
**Ganti dengan**: Nama produk yang sesuai

#### B. Harga Produk
**Cari**: `<span class="money">$1,600.99 USD</span>`
**Ganti**: Harga sesuai keinginan

#### C. Deskripsi Produk
**Cari**: `<p class="product-single__description">`
**Edit**: Deskripsi produk sesuai kebutuhan

## 🚀 CARA MENJALANKAN WEBSITE

### Metode 1: HTTP Server (Recommended)
```bash
cd devita_electronics_EXACT_COPY
npx http-server -p 8080 -o
```

### Metode 2: Python Server
```bash
cd devita_electronics_EXACT_COPY
python -m http.server 8080
```

### Metode 3: Double-click File
- Double-click `index.html` (beberapa fitur mungkin tidak berfungsi)

## 📍 LOKASI PENTING UNTUK EDIT

### File HTML Utama
- **Baris 1338-1376**: Hero slider content
- **Baris 1400-1800**: Product grid
- **Baris 2500-2800**: Footer content

### File CSS Utama
- `cdn/shop/t/25/assets/style.css` - Style utama
- `cdn/shop/t/25/assets/custom.css` - Custom style
- `cdn/shop/t/25/assets/responsive.css` - Responsive style

### Folder Gambar
- `cdn/shop/products/` - Gambar produk (64 files)
- `cdn/shop/files/` - Banner & gambar lainnya

## 🔧 TIPS EDITING

### 1. Backup Sebelum Edit
Selalu backup file sebelum melakukan perubahan besar.

### 2. Edit Satu Bagian Setiap Kali
Jangan edit banyak hal sekaligus. Test setiap perubahan.

### 3. Gunakan Find & Replace
Gunakan Ctrl+H untuk find & replace text secara massal.

### 4. Test di Berbagai Device
Test website di desktop, tablet, dan mobile.

### 5. Optimasi Gambar
Kompres gambar sebelum upload untuk loading yang lebih cepat.

## ⚠️ HAL YANG PERLU DIPERHATIKAN

### 1. Path Gambar
Pastikan path gambar benar setelah mengganti file.

### 2. Ukuran Gambar
- Hero images: 1920x800px
- Product images: 600x600px
- Logo: 200x60px

### 3. Format File
- Gambar: JPG, PNG, WEBP
- Jangan gunakan spasi dalam nama file

### 4. Browser Cache
Tekan Ctrl+F5 untuk hard refresh setelah mengganti gambar.

## 📞 TROUBLESHOOTING

### Gambar Tidak Muncul?
1. Cek nama file - harus persis sama
2. Cek format file - gunakan JPG/PNG/WEBP
3. Hard refresh browser (Ctrl+F5)

### Layout Rusak?
1. Cek syntax HTML - pastikan tag tertutup
2. Cek CSS - pastikan tidak ada typo
3. Restore dari backup

### Website Tidak Buka?
1. Pastikan menjalankan dari HTTP server
2. Cek port tidak bentrok dengan aplikasi lain
3. Coba port lain (3000, 5000, dll)

---

## ✅ WEBSITE SUDAH SIAP!

Website Anda adalah **copy exact 100%** dari website asli dengan struktur yang sudah dirapikan untuk kemudahan editing. Semua konten, gambar, dan fungsionalitas sama persis dengan aslinya.

**Selamat mengedit! 🎉**
