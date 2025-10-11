// =====================================================
// LOAD PRODUCTS TO ALL TABS (Featured, New Arrivals, Top Rated)
// =====================================================

async function loadAllProductTabs() {
    try {
        console.log('🚀 Loading products for all tabs...');
        
        // Get all products (for non-featured tabs)
        const { data: products, error } = await supabase
            .from('products')
            .select(`
                *,
                categories (name),
                product_images (image_url, is_thumbnail)
            `)
            .eq('status', 'published')
            .order('created_at', { ascending: false });
        
        if (error) throw error;
        
        if (!products || products.length === 0) {
            console.log('⚠️ No products found');
            return;
        }
        
        console.log(`✅ Fetched ${products.length} products`);
        
        // Load curated Featured (max 5) — SKIPPED because Featured uses custom layout handled by load-products-homepage.js
        // This prevents the layout from flashing to 5 equal columns.
        const featuredContainer = document.getElementById('embroprime-products');
        const skipFeatured = !!featuredContainer; // if container exists on this page, it's handled by dedicated loader
        if (!skipFeatured) {
            try {
                const { data: featured } = await supabase
                    .from('products')
                    .select(`
                        *,
                        categories (name),
                        product_images (image_url, is_thumbnail)
                    `)
                    .eq('status', 'published')
                    .eq('is_featured', true)
                    .order('featured_position', { ascending: true })
                    .order('created_at', { ascending: false })
                    .limit(5);
                loadProductsToTab('embroprime-products', featured || [], 'Featured');
            } catch (e) {
                console.warn('Featured query failed, falling back to latest 5:', e);
                loadProductsToTab('embroprime-products', (products || []).slice(0,5), 'Featured');
            }
        } else {
            console.log('⏭️  Skipping Featured in load-all-product-tabs (custom layout active)');
        }

        loadProductsToTab('new-arrivals-products', products, 'New Arrivals');
        loadProductsToTab('top-rated-products', products, 'Top Rated');
        
    } catch (error) {
        console.error('❌ Error loading product tabs:', error);
    }
}

function loadProductsToTab(containerId, products, tabName) {
    const container = document.getElementById(containerId);
    if (!container) {
        console.warn(`⚠️ Container #${containerId} not found for ${tabName}`);
        return;
    }
    
    console.log(`📦 Loading ${tabName} tab...`);
    
    let html = '';
    products.forEach(product => {
        const thumbnail = product.product_images?.find(img => img.is_thumbnail)?.image_url 
                       || product.product_images?.[0]?.image_url 
                       || 'https://via.placeholder.com/400x400?text=No+Image';
        const hasDiscount = product.discount_price && product.discount_price < product.price;
        const displayPrice = product.discount_price || product.price || 0;
        const oldPriceHtml = hasDiscount ? `<span class="old">$${parseFloat(product.price).toFixed(2)}</span>` : '';

        html += `
          <div class="etsy-card">
            <a class="etsy-thumb-box" href="product-new.html?slug=${product.slug}">
              <div class="etsy-thumb">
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
    
    container.innerHTML = html;
    
    // Destroy Owl Carousel if exists and switch to CSS Grid
    const $carousel = $(container);
    if ($carousel.hasClass('owl-loaded')) {
        $carousel.trigger('destroy.owl.carousel');
        $carousel.removeClass('owl-loaded owl-drag owl-carousel owl-theme');
    }
    container.classList.remove('owl-carousel');
    
    console.log(`✅ ${tabName} loaded with ${products.length} products`);
}

// Load when page loads
if (typeof supabase !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function() {
        loadAllProductTabs();
    });
}

// Export globally
window.loadAllProductTabs = loadAllProductTabs;
