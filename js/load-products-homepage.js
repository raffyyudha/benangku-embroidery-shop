// =====================================================
// LOAD PRODUCTS FROM SUPABASE TO HOMEPAGE
// Add this script to index.html
// =====================================================

async function loadFeaturedProducts(filters = {}) {
    try {
        console.log('🚀 Starting to load products...');
        
        const q = (filters.q ?? document.getElementById('homeSearch')?.value ?? '').trim();
        const sort = filters.sort ?? document.getElementById('homeSort')?.value ?? 'recent';

        let query;
        if (q) {
            // If there's a search query, use the RPC function.
            query = supabase.rpc('search_products', { keyword: q })
                .select(`
                    id, slug, title, price, discount_price, created_at,
                    product_images (id, image_url, is_thumbnail, position, created_at)
                `)
                .limit(12);
        } else {
            // Otherwise, get the default featured set.
            query = supabase
                .from('products')
                .select(`
                    id, slug, title, price, discount_price, created_at,
                    product_images (id, image_url, is_thumbnail, position, created_at)
                `)
                .eq('status', 'published')
                .or('is_exclusive.is.null,is_exclusive.eq.false')
                .eq('is_featured', true)
                .order('featured_position', { ascending: true })
                .order('created_at', { ascending: false })
                .limit(5);
        }

        const { data: products, error } = await query;
        
        if (error) {
            console.error('❌ Database error:', error);
            throw error;
        }
        
        console.log('✅ Products fetched:', products?.length || 0);
        let items = products || [];
        
        if (!products || products.length === 0) {
            // Fallback: if no featured flagged, show most recent 5 so section is not empty
            if (!q) {
                console.warn('⚠️ No featured items flagged. Falling back to most recent 5.');
                const { data: recent, error: recentErr } = await supabase
                    .from('products')
                    .select(`
                        id, slug, title, price, discount_price, created_at,
                        product_images (id, image_url, is_thumbnail, position, created_at)
                    `)
                    .eq('status', 'published')
                    .or('is_exclusive.is.null,is_exclusive.eq.false')
                    .order('created_at', { ascending: false })
                    .limit(5);
                if (!recentErr && Array.isArray(recent) && recent.length) {
                    items = recent;
                } else {
                    // Final fallback: ignore status filter (legacy data)
                    const { data: any } = await supabase
                        .from('products')
                        .select(`
                            id, slug, title, price, discount_price, created_at,
                            product_images (id, image_url, is_thumbnail, position, created_at)
                        `)
                        .order('created_at', { ascending: false })
                        .limit(5);
                    if (Array.isArray(any) && any.length) {
                        items = any;
                    } else {
                        console.log('⚠️ No products found. Add products via admin/products.html first!');
                        const container = document.getElementById('embroprime-products');
                        if (container) {
                            container.innerHTML = '<div style="text-align: center; padding: 100px 20px; color: #999;"><p>No products found. Add products via admin dashboard.</p></div>';
                        }
                        return;
                    }
                }
            } else {
                const container = document.getElementById('embroprime-products');
                if (container) {
                    container.innerHTML = '<div style="text-align: center; padding: 100px 20px; color: #999;"><p>No products found.</p></div>';
                }
                return;
            }
        }
        
        // Find product container di homepage - target specific ID
        const productContainer = document.getElementById('embroprime-products');
        
        if (!productContainer) {
            console.error('❌ Product container #embroprime-products not found');
            return;
        }
        
        console.log('📦 Container found, generating HTML...');
        // Force grid layout (2 large top + 3 medium below) to override theme CSS
        try {
            productContainer.style.display = 'grid';
            productContainer.style.gridTemplateColumns = 'repeat(6, 1fr)';
            productContainer.style.gap = '18px';
            productContainer.style.margin = '0';
            productContainer.style.padding = '0';
        } catch(_) {}
        
        // Optional client-side sort by price
        if (sort === 'price_asc' || sort === 'price_desc') {
            const dir = sort === 'price_asc' ? 1 : -1;
            items.sort((a,b)=>{
                const pa = Number(a.discount_price || a.price || 0);
                const pb = Number(b.discount_price || b.price || 0);
                return (pa - pb) * dir;
            });
        }

        // Generate cards with size classes: first 2 large, next medium
        let html = '';
        items.forEach((product, idx) => {
            const sizeClass = idx < 2 ? 'size-large' : 'size-medium';
            const gridSpan = idx < 2 ? 3 : 2; // inline grid span to guarantee layout
            const thumbnail = pickThumbnail(product.product_images);
            const hasDiscount = product.discount_price && product.discount_price < product.price;
            const displayPrice = product.discount_price || product.price || 0;
            const oldPriceHtml = hasDiscount ? `<span class="old">$${parseFloat(product.price).toFixed(2)}</span>` : '';
            const rating = niceRatingFromSlug(product.slug || String(product.id||''));

            html += `
              <div class="etsy-card ${sizeClass}" style="position:relative; grid-column: span ${gridSpan};">
                <div class="card-actions" style="position:absolute; right:10px; top:10px; display:flex; gap:8px; z-index:5;">
                  <button title="Add to cart" data-add-id="${product.id}" style="width:34px;height:34px;border-radius:50%;background:rgba(0,0,0,.65);border:1px solid #2a2a2a;color:#fff;display:flex;align-items:center;justify-content:center;">
                    <i class="fa fa-shopping-cart"></i>
                  </button>
                  <button title="Wishlist" data-wish-id="${product.id}" style="width:34px;height:34px;border-radius:50%;background:rgba(0,0,0,.65);border:1px solid #2a2a2a;color:#fff;display:flex;align-items:center;justify-content:center;">
                    <i class="fa fa-heart-o"></i>
                  </button>
                </div>
                <a class="etsy-thumb-box" href="product-new.html?slug=${product.slug}">
                  <div class="etsy-thumb" style="aspect-ratio: 1 / 1;">
                    <img loading="lazy" src="${thumbnail}" alt="${product.title}">
                    ${hasDiscount ? '<span class="etsy-badge">Sale</span>' : ''}
                  </div>
                </a>
                <div class="etsy-card-body">
                  <div class="etsy-title"><a href="product-new.html?slug=${product.slug}">${product.title}</a></div>
                  <div class="etsy-price">
                    <span class="now">$${parseFloat(displayPrice).toFixed(2)}</span>
                    ${oldPriceHtml}
                  </div>
                  <div class="etsy-sub">Digital download</div>
                </div>
              </div>
            `;
        });
        
        console.log('📝 Generated HTML length:', html.length);
        productContainer.innerHTML = html;
        console.log('✅ HTML inserted into container');
        
        const $carousel = $(productContainer);
        if ($carousel.hasClass('owl-loaded')) {
            console.log('Destroying Owl Carousel permanently...');
            $carousel.trigger('destroy.owl.carousel');
            $carousel.removeClass('owl-loaded owl-drag owl-carousel owl-theme');
            $carousel.find('.owl-stage-outer').children().unwrap();
            $carousel.find('.owl-stage').children().unwrap();
            $carousel.find('.owl-item').children().unwrap();
        }
        
        // Remove classes that force 5-col layout from theme
        productContainer.classList.remove('owl-carousel', 'watch-slider-active', 'product-slider');
        // One-time cleanup again on next tick to defeat late class injections
        setTimeout(()=>{
          productContainer.classList.remove('owl-carousel', 'watch-slider-active', 'product-slider', 'owl-loaded', 'owl-theme', 'owl-drag');
        }, 0);
        console.log('✅ Using pure CSS Grid layout!');

        // Mark wishlist buttons that already liked
        (async ()=>{
            try{
                const user = await EmbropAuth.getCurrentUser();
                if (!user) return;
                const liked = await EmbropWishlist.list();
                const likedIds = new Set((liked||[]).map(p=>p.id));
                productContainer.querySelectorAll('[data-wish-id]')?.forEach(btn=>{
                    const raw = btn.getAttribute('data-wish-id');
                    const pid = /^\d+$/.test(raw) ? parseInt(raw,10) : raw;
                    if (likedIds.has(pid)){
                        btn.classList.add('liked');
                        const icon = btn.querySelector('i');
                        if (icon) icon.className = 'fa fa-heart';
                    }
                });
            }catch(_){ /* ignore */ }
        })();

        // Event delegation for card action buttons (bind once)
        if (!productContainer.dataset.boundClick) {
        productContainer.addEventListener('click', function(e){
            const addBtn = e.target.closest('[data-add-id]');
            if (addBtn){
                e.preventDefault(); e.stopPropagation();
                const pid = addBtn.getAttribute('data-add-id');
                addToCartFromCard(pid);
                return;
            }
            const wishBtn = e.target.closest('[data-wish-id]');
            if (wishBtn){
                e.preventDefault(); e.stopPropagation();
                const raw = wishBtn.getAttribute('data-wish-id');
                const pid = /^\d+$/.test(raw) ? parseInt(raw, 10) : raw; // avoid NaN for UUID/strings
                // Optimistic UI
                const icon = wishBtn.querySelector('i');
                const wasLiked = wishBtn.classList.contains('liked');
                wishBtn.classList.toggle('liked', !wasLiked);
                if (icon) icon.className = !wasLiked ? 'fa fa-heart' : 'fa fa-heart-o';
                (async ()=>{
                  try{
                    const user = await EmbropAuth.getCurrentUser();
                    if(!user){
                      // revert if not logged in
                      wishBtn.classList.toggle('liked', wasLiked);
                      if (icon) icon.className = wasLiked ? 'fa fa-heart' : 'fa fa-heart-o';
                      alert('Please login to save wishlist');
                      return;
                    }
                    const saved = await EmbropWishlist.toggle(pid);
                    // ensure UI matches server result
                    wishBtn.classList.toggle('liked', !!saved);
                    if (icon) icon.className = saved ? 'fa fa-heart' : 'fa fa-heart-o';
                  }catch(err){
                    // revert on error
                    wishBtn.classList.toggle('liked', wasLiked);
                    if (icon) icon.className = wasLiked ? 'fa fa-heart' : 'fa fa-heart-o';
                    alert(err.message||'Wishlist error');
                  }
                })();
            }
        });
        productContainer.dataset.boundClick = '1';
        }
        
        console.log(`🎉 Successfully loaded ${items.length} products!`);

        // Add bottom margin to create space below this section
        productContainer.style.marginBottom = '80px';
        
    } catch (error) {
        console.error('Error loading products:', error);
    }
}

// Choose best thumbnail deterministically based on flags and ordering fields
function pickThumbnail(images){
    const arr = Array.isArray(images) ? images.slice() : [];
    if (!arr.length) return 'https://via.placeholder.com/400x400?text=No+Image';
    arr.sort((a,b)=>{
        const ai = a?.is_thumbnail ? 0 : 1; const bi = b?.is_thumbnail ? 0 : 1; if (ai!==bi) return ai-bi;
        const as = (a?.position ?? a?.sort_order ?? 1e9); const bs = (b?.position ?? b?.sort_order ?? 1e9); if (as!==bs) return as-bs;
        const ad = new Date(a?.created_at||0).getTime(); const bd = new Date(b?.created_at||0).getTime(); if (ad!==bd) return ad-bd;
        const au = String(a?.image_url||''); const bu = String(b?.image_url||''); return au.localeCompare(bu);
    });
    return arr[0]?.image_url || 'https://via.placeholder.com/400x400?text=No+Image';
}


// Add to cart function
function addToCart(productId) {
  // Get product details
    supabase
        .from('products')
        .select('id, title, price, discount_price, product_images(image_url, is_thumbnail)')
        .eq('id', productId)
        .single()
        .then(({ data: product }) => {
                if (product) {
                    const thumbnail = product.product_images?.find(img => img.is_thumbnail)?.image_url;
                    EmbropCart.addToCart({
                        id: product.id,
                        title: product.title,
                        price: product.discount_price || product.price,
                        thumbnail: thumbnail,
                        quantity: 1
                    });
                    try { EmbropCart.updateCartUI(); } catch(_) {}
                    alert('Product added to cart!');
                }
        });
}

// Add to cart from product card
function addToCartFromCard(productId) {
    addToCart(productId);
}

// Export globally
window.addToCartFromCard = addToCartFromCard;

// Load products when page loads
if (typeof supabase !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function() {
        try { stabilizeOtherTabs(); } catch(_) {}
        loadFeaturedProducts();

        // Add event listeners to trigger re-load on search and sort
        const searchInput = document.getElementById('homeSearch');
        const sortSelect = document.getElementById('homeSort');
        let debounceTimer;

        if (searchInput) {
            searchInput.addEventListener('input', () => {
                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(() => {
                    loadFeaturedProducts();
                }, 300); // Debounce search input
            });
        }

        if (sortSelect) {
            sortSelect.addEventListener('change', () => {
                loadFeaturedProducts();
            });
        }
    });
}

// Export function globally
window.loadFeaturedProducts = loadFeaturedProducts;
window.loadFeaturedProductsFiltered = function(q, sort){ return loadFeaturedProducts({ q, sort }); };

// Prepare other tab containers early to avoid Owl carousel heavy init and dummy HTML bloat
function stabilizeOtherTabs(){
    const targets = ['new-arrivals-products','top-rated-products'];
    targets.forEach(id=>{
        const el = document.getElementById(id);
        if (!el) return;
        // strip heavy classes that trigger theme JS
        el.classList.remove('watch-slider-active','product-slider','owl-carousel','owl-loaded','owl-theme','owl-drag');
        // clear any heavy dummy markup appended after inline scripts during parse
        el.innerHTML = '<div style="text-align:center; padding: 40px; color:#999;">Loading products...</div>';
        // force simple grid to keep layout light (will be overwritten by CSS if needed)
        try{
          el.style.display = 'grid';
          el.style.gridTemplateColumns = 'repeat(3, minmax(0,1fr))';
          el.style.gap = '16px';
          el.style.margin = '0';
          el.style.padding = '0';
        }catch(_){ }
    });
}
