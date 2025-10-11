// =====================================================
// LOAD BEST SELLING PRODUCTS FROM SUPABASE
// =====================================================

async function loadBestSellingProducts() {
    try {
        console.log('🏆 Loading best selling products...');
        
        // 1) Prefer curated best sellers
        let products = [];
        try {
            const { data: curated } = await supabase
                .from('products')
                .select(`
                    *,
                    categories (name),
                    product_images (image_url, is_thumbnail)
                `)
                .eq('status', 'published')
                .eq('is_best_selling', true)
                .order('bestselling_position', { ascending: true })
                .order('created_at', { ascending: false })
                .limit(6);
            if (curated && curated.length) {
                products = curated;
            }
        } catch (e) {
            console.warn('Curated best-selling query failed, trying RPC...', e?.message || e);
        }

        // 2) If not curated, use RPC ranking
        if (!products.length) {
            const { data: best, error: rpcError } = await supabase.rpc('get_best_sellers', {
                days: 90,
                limit_count: 6
            });
            if (rpcError) {
                console.warn('⚠️ RPC get_best_sellers error:', rpcError.message);
            }
            if (best && best.length) {
                const ids = best.map(b => b.product_id);
                const { data: prodData, error: prodError } = await supabase
                    .from('products')
                    .select(`
                        *,
                        categories (name),
                        product_images (image_url, is_thumbnail)
                    `)
                    .in('id', ids)
                    .eq('status', 'published');
                if (!prodError && prodData) {
                    const orderMap = new Map(ids.map((id, idx) => [id, idx]));
                    products = (prodData || []).sort((a, b) => (orderMap.get(a.id) ?? 999) - (orderMap.get(b.id) ?? 999));
                }
            }
        }

        // 3) Fallback to newest
        if (!products.length) {
            const { data: fallback, error: fbError } = await supabase
                .from('products')
                .select(`
                    *,
                    categories (name),
                    product_images (image_url, is_thumbnail)
                `)
                .eq('status', 'published')
                .order('created_at', { ascending: false })
                .limit(6);
            if (fbError) {
                console.error('❌ Database error:', fbError);
                throw fbError;
            }
            products = fallback || [];
        }
        
        console.log('✅ Best selling products fetched:', products.length);
        
        if (!products || products.length === 0) {
            console.log('⚠️ No products found');
            return;
        }
        
        // Find container
        const container = document.getElementById('best-selling-products');
        
        if (!container) {
            console.error('❌ Container #best-selling-products not found');
            return;
        }
        
        console.log('📦 Container found, generating HTML...');
        
        // Generate HTML in bundles of 3 products
        let html = '';
        for (let i = 0; i < products.length; i += 3) {
            html += '<div class="single-product-bundle">';
            
            // Add 3 products per bundle
            for (let j = i; j < Math.min(i + 3, products.length); j++) {
                const product = products[j];
                
                // Get thumbnail
                const thumbnail = product.product_images?.find(img => img.is_thumbnail)?.image_url 
                               || product.product_images?.[0]?.image_url 
                               || 'https://via.placeholder.com/400x400?text=No+Image';
                
                // Calculate discount
                const hasDiscount = product.discount_price && product.discount_price < product.price;
                const displayPrice = product.discount_price || product.price;
                const saleBadge = hasDiscount ? '<span class="sale">Sale</span>' : '';
                const oldPriceHtml = hasDiscount ? `<span class="product-price-old"><span class="money">$${parseFloat(product.price).toFixed(2)}</span></span>` : '';
                
                html += `
                    <div class="single-product-wrapper">
                        <div class="single-product-img position-relative">
                            <a href="product-new.html?slug=${product.slug}">
                                <img src="${thumbnail}" alt="${product.title}">
                            </a>
                            ${saleBadge}
                        </div>
                        <div class="product-content">
                            <span>${product.categories?.name || 'Digital Art'}</span>
                            <h4><a href="product-new.html?slug=${product.slug}">${product.title}</a></h4>
                            <div class="product-price-wrapper">
                                <span class="money">$${parseFloat(displayPrice).toFixed(2)}</span>
                                ${oldPriceHtml}
                            </div>
                        </div>
                    </div>
                `;
            }
            
            html += '</div>';
        }
        
        console.log('📝 Generated HTML length:', html.length);
        container.innerHTML = html;
        console.log('✅ HTML inserted into container');
        
        // Disable carousel to improve stability and avoid freezes
        try {
            const $carousel = $(container);
            if ($carousel.hasClass('owl-loaded')) {
                $carousel.trigger('destroy.owl.carousel');
                $carousel.removeClass('owl-loaded owl-drag owl-carousel owl-theme');
            }
        } catch(_) { }
        container.classList.remove('owl-carousel');
        // Simple CSS fallback: stack bundles vertically
        container.style.display = 'block';
        
        console.log(`🎉 Successfully loaded ${products.length} best selling products!`);
        
    } catch (error) {
        console.error('Error loading best selling products:', error);
    }
}

// Load when page loads
if (typeof supabase !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function() {
        loadBestSellingProducts();
    });
}

// Export globally
window.loadBestSellingProducts = loadBestSellingProducts;
