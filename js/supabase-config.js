// Supabase Configuration for Embroprime
const SUPABASE_URL = 'https://rpedarpzosdpjtmcailf.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJwZWRhcnB6b3NkcGp0bWNhaWxmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk4ODU1MjAsImV4cCI6MjA3NTQ2MTUyMH0.8rbJQ4R3C4O33-Yw1yRgeNP1shvV0aVJJUf3suF8OI8';

// Initialize Supabase client
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Authentication Functions
const EmbropAuth = {
    // Get current user
    async getCurrentUser() {
        const { data: { user } } = await supabase.auth.getUser();
        return user;
    },

    // Sign up
    async signUp(email, password, fullName) {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName
                }
            }
        });
        if (error) throw error;
        return data;
    },

    // Sign in
    async signIn(email, password) {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });
        if (error) throw error;
        return data;
    },

    // Sign out
    async signOut() {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
        window.location.reload();
    },

    // Check if user is logged in
    async isLoggedIn() {
        const user = await this.getCurrentUser();
        return !!user;
    }
};

// (moved) Purchases history helper is defined below inside EmbropDownloads object

// Product Functions
const EmbropProducts = {
    // Get all products
    async getAll(limit = 20, offset = 0) {
        const { data, error } = await supabase
            .from('products')
            .select(`
                *,
                product_images (image_url, position, is_thumbnail),
                categories (name, slug)
            `)
            .eq('status', 'published')
            .order('created_at', { ascending: false })
            .limit(limit);
        
        if (error) throw error;
        return data || [];
    },

    // Get product by slug
    async getBySlug(slug) {
        const { data, error } = await supabase
            .from('products')
            .select(`
                *,
                product_images (image_url, position, is_thumbnail),
                product_videos (video_url, thumbnail_url),
                product_files (file_name, file_size),
                categories (name, slug),
                reviews (
                    id,
                    rating,
                    comment,
                    created_at,
                    profiles (full_name, avatar_url)
                )
            `)
            .eq('slug', slug)
            .eq('status', 'published')
            .single();
        
        if (error) throw error;
        return data;
    },

    // Get products by category
    async getByCategory(categorySlug, limit = 20) {
        // First get category ID (case-insensitive)
        const { data: category, error: catErr } = await supabase
            .from('categories')
            .select('id, slug')
            .ilike('slug', categorySlug)
            .maybeSingle();
        if (catErr) console.warn('Category lookup error:', catErr.message);
        if (!category) {
            // Fallback to all products if slug invalid
            return this.getAll(limit, 0);
        }

        const { data, error } = await supabase
            .from('products')
            .select(`
                *,
                product_images (image_url, position, is_thumbnail),
                categories (name, slug)
            `)
            .eq('category_id', category.id)
            .eq('status', 'published')
            .order('created_at', { ascending: false })
            .limit(limit);
        if (error) throw error;
        return data || [];
    },

    // Search products
    async search(query) {
        const { data, error } = await supabase
            .from('products')
            .select(`
                *,
                product_images (image_url, position, is_thumbnail),
                categories (name, slug)
            `)
            .eq('status', 'published')
            .or(`title.ilike.%${query}%,description.ilike.%${query}%,tags.cs.{${query}}`);
        
        if (error) throw error;
        return data;
    }
};

// Cart Functions (using localStorage)
const EmbropCart = {
    getCart() {
        const cart = localStorage.getItem('embrop_cart');
        return cart ? JSON.parse(cart) : [];
    },

    addToCart(product) {
        const cart = this.getCart();
        const existingItem = cart.find(item => item.id === product.id);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                id: product.id,
                title: product.title,
                price: product.discount_price || product.price,
                thumbnail: product.thumbnail,
                quantity: 1
            });
        }
        
        localStorage.setItem('embrop_cart', JSON.stringify(cart));
        this.updateCartUI();
        return cart;
    },

    removeFromCart(productId) {
        let cart = this.getCart();
        cart = cart.filter(item => String(item.id) !== String(productId));
        localStorage.setItem('embrop_cart', JSON.stringify(cart));
        this.updateCartUI();
        return cart;
    },

    updateQuantity(productId, quantity) {
        const cart = this.getCart();
        const item = cart.find(item => String(item.id) === String(productId));
        if (item) {
            const q = Math.max(0, parseInt(quantity, 10) || 0);
            item.quantity = q;
            if (q <= 0) {
                return this.removeFromCart(productId);
            }
        }
        localStorage.setItem('embrop_cart', JSON.stringify(cart));
        this.updateCartUI();
        return cart;
    },

    getTotal() {
        const cart = this.getCart();
        return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    },

    getCount() {
        const cart = this.getCart();
        return cart.reduce((count, item) => count + item.quantity, 0);
    },

    clearCart() {
        localStorage.removeItem('embrop_cart');
        this.updateCartUI();
    },

    updateCartUI() {
        // Update cart count in our custom badges
        const cartCount = this.getCount();
        const cartCountElements = document.querySelectorAll('.cart-count');
        cartCountElements.forEach(el => {
            el.textContent = cartCount;
            el.style.display = cartCount > 0 ? 'inline-block' : 'none';
        });

        // Also sync to legacy theme header (Shopify template) if present
        try {
            // Count bubble
            const legacyCounter = document.querySelector('.header-cart .bigcounter');
            if (legacyCounter) legacyCounter.textContent = String(cartCount);

            // Total price
            const total = this.getTotal();
            const money = `$${Number(total).toFixed(2)}`;
            document.querySelectorAll('.shopping-cart__total').forEach(el=>{
                el.innerHTML = `<span class=money>${money}</span>`;
            });

            // Items list in dropdown
            const wrap = document.querySelector('.shopping-cart-content .shp__cart__wrap');
            const empty = document.querySelector('.shopping-cart-content .cart_empty_title');
            const list = document.querySelector('.shopping-cart-content .shp__cart__wrap ul');
            if (wrap && empty && list) {
                if (cartCount > 0) {
                    wrap.style.display = 'block';
                    empty.style.display = 'none';
                    const items = this.getCart();
                    list.innerHTML = items.map(it=>{
                        const price = `$${Number(it.price).toFixed(2)}`;
                        const line  = `$${Number(it.price * it.quantity).toFixed(2)}`;
                        const img   = it.thumbnail || 'https://via.placeholder.com/80x80?text=Item';
                        return `
                          <li>
                            <div class="cart-img"><a href="product-new.html?slug=${it.slug||''}"><img src="${img}" alt="${(it.title||'').replace(/"/g,'&quot;')}"></a></div>
                            <div class="cart-info">
                              <h4><a href="product-new.html?slug=${it.slug||''}">${it.title||''}</a></h4>
                              <span class="cart-qty">${it.quantity} × <span class=money>${price}</span></span>
                              <span class="cart-line">${line}</span>
                            </div>
                            <div class="del-icon"><a href="javascript:void(0)" data-remove-id="${it.id}"><i class="fa fa-times"></i></a></div>
                          </li>`;
                    }).join('');
                    // Bind remove clicks
                    list.querySelectorAll('a[data-remove-id]')?.forEach(a=>{
                        a.addEventListener('click', (e)=>{
                            const id = e.currentTarget.getAttribute('data-remove-id');
                            EmbropCart.removeFromCart(id);
                        });
                    });
                } else {
                    wrap.style.display = 'none';
                    empty.style.display = 'block';
                    list.innerHTML = '';
                }
            }
        } catch (e) {
            // Non-fatal if theme DOM not present
        }
    }
};

// Checkout Functions
const EmbropCheckout = {
    async createOrder(cartItems) {
        const user = await EmbropAuth.getCurrentUser();
        if (!user) {
            throw new Error('Please login to checkout');
        }

        const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        // Create order in Supabase
        const { data: order, error } = await supabase
            .from('orders')
            .insert({
                user_id: user.id,
                total_amount: total,
                status: 'pending'
            })
            .select()
            .single();

        if (error) throw error;

        // Create order items
        const orderItems = cartItems.map(item => ({
            order_id: order.id,
            product_id: item.id,
            quantity: item.quantity,
            price: item.price
        }));

        const { error: itemsError } = await supabase
            .from('order_items')
            .insert(orderItems);

        if (itemsError) throw itemsError;

        return order;
    },

    async createStripeCheckout(orderId) {
        // Call Stripe to create checkout session
        // This will be handled by Stripe.js
        return orderId;
    }
};

// Download Functions
const EmbropDownloads = {
    async getUserPurchases() {
        const user = await EmbropAuth.getCurrentUser();
        if (!user) return [];

        const { data, error } = await supabase
            .from('orders')
            .select(`
                id,
                created_at,
                total_amount,
                status,
                order_items (
                    product_id,
                    quantity,
                    price,
                    products (
                        title,
                        slug,
                        product_images (image_url, is_thumbnail)
                    )
                )
            `)
            .eq('user_id', user.id)
            .eq('status', 'paid')
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
    },

    async getDownloadLink(productId) {
        const user = await EmbropAuth.getCurrentUser();
        if (!user) throw new Error('Please login');

        // Check product exclusive status
        const { data: product } = await supabase
            .from('products')
            .select('id, is_exclusive, exclusive_tier_id')
            .eq('id', productId)
            .single();

        // If exclusive, allow active members to download free (no order needed)
        if (product && product.is_exclusive && product.exclusive_tier_id) {
            // Check active membership
            const { data: access } = await supabase
                .from('member_tier_access')
                .select('expires_at')
                .eq('user_id', user.id)
                .eq('tier_id', product.exclusive_tier_id)
                .limit(1);
            const row = Array.isArray(access) ? access[0] : null;
            const active = !!row && (!row.expires_at || new Date(row.expires_at) > new Date());
            if (!active) {
                throw new Error('Exclusive product. Membership required.');
            }

            // Reuse existing valid link if any
            const { data: existing } = await supabase
                .from('download_links')
                .select('token, expires_at, download_count, max_downloads')
                .eq('user_id', user.id)
                .eq('product_id', productId)
                .is('order_id', null)
                .gte('expires_at', new Date().toISOString())
                .lt('download_count', supabase.rpc ? Number.MAX_SAFE_INTEGER : 999999)
                .single();
            if (existing) return `/download/${existing.token}`;

            // Create member download link (order_id = null)
            const token = Math.random().toString(36).substring(2) + Date.now().toString(36);
            const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000);
            const { data: newLink, error } = await supabase
                .from('download_links')
                .insert({
                    product_id: productId,
                    user_id: user.id,
                    order_id: null,
                    token,
                    download_count: 0,
                    max_downloads: 3,
                    expires_at: expiresAt.toISOString()
                })
                .select()
                .single();
            if (error) throw error;
            return `/download/${newLink.token}`;
        }

        // Non-exclusive: require purchase
        const { data: purchase } = await supabase
            .from('order_items')
            .select('orders!inner(user_id, status)')
            .eq('product_id', productId)
            .eq('orders.user_id', user.id)
            .eq('orders.status', 'paid')
            .limit(1)
            .single();
        if (!purchase) throw new Error('You have not purchased this product');

        // Reuse existing link or create a new one
        const { data: downloadLink } = await supabase
            .from('download_links')
            .select('token, expires_at, download_count, max_downloads')
            .eq('user_id', user.id)
            .eq('product_id', productId)
            .gte('expires_at', new Date().toISOString())
            .lt('download_count', supabase.rpc ? Number.MAX_SAFE_INTEGER : 999999)
            .single();
        if (downloadLink) return `/download/${downloadLink.token}`;

        const token = Math.random().toString(36).substring(2) + Date.now().toString(36);
        const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000);
        const { data: newLink, error } = await supabase
            .from('download_links')
            .insert({
                product_id: productId,
                user_id: user.id,
                token,
                download_count: 0,
                max_downloads: 3,
                expires_at: expiresAt.toISOString()
            })
            .select()
            .single();
        if (error) throw error;
        return `/download/${newLink.token}`;
    }
};

// Wishlist helpers
const EmbropWishlist = {
    _normalizeId(id){
        if (typeof id === 'string' && /^\d+$/.test(id)) return parseInt(id, 10);
        return id;
    },
    async list() {
        const user = await EmbropAuth.getCurrentUser();
        if (!user) return [];
        const { data, error } = await supabase
            .from('wishlist')
            .select(`
                product_id,
                products (
                    id, title, slug, price, discount_price,
                    product_images (image_url, is_thumbnail)
                )
            `)
            .eq('user_id', user.id)
            .order('created_at', { ascending: false });
        if (error) throw error;
        return (data || []).map(row => row.products).filter(Boolean);
    },
    async isInWishlist(productId) {
        const user = await EmbropAuth.getCurrentUser();
        if (!user) return false;
        const pid = this._normalizeId(productId);
        const { data, error } = await supabase
            .from('wishlist')
            .select('product_id')
            .eq('user_id', user.id)
            .eq('product_id', pid)
            .limit(1)
            .maybeSingle();
        if (error) return false;
        return !!data;
    },
    async add(productId) {
        const user = await EmbropAuth.getCurrentUser();
        if (!user) throw new Error('Login required');
        const pid = this._normalizeId(productId);
        const { error } = await supabase
            .from('wishlist')
            .upsert({ user_id: user.id, product_id: pid }, { onConflict: 'user_id,product_id' });
        if (error && String(error.code) !== '23505') throw error; // ignore duplicate just in case
        return true;
    },
    async remove(productId) {
        const user = await EmbropAuth.getCurrentUser();
        if (!user) throw new Error('Login required');
        const pid = this._normalizeId(productId);
        const { error } = await supabase
            .from('wishlist')
            .delete()
            .eq('user_id', user.id)
            .eq('product_id', pid);
        if (error) throw error;
        return true;
    },
    async toggle(productId) {
        const pid = this._normalizeId(productId);
        const exists = await this.isInWishlist(pid);
        if (exists) { await this.remove(pid); return false; }
        await this.add(pid); return true;
    }
};

// Downloads history helpers
EmbropDownloads.getUserDownloads = async function() {
    const user = await EmbropAuth.getCurrentUser();
    if (!user) return [];
    // Try schema B first: download_links.product_id -> products
    try{
        const { data, error } = await supabase
            .from('download_links')
            .select(`
                id, token, created_at, expires_at, download_count, max_downloads,
                products:product_id (
                    id, title, slug,
                    product_images (image_url, is_thumbnail),
                    product_files (file_name, file_size, file_url, file_path)
                )
            `)
            .eq('user_id', user.id)
            .order('created_at', { ascending: false });
        if (!error && Array.isArray(data) && data.length){
            return data.map(row=>({
                id: row.id,
                token: row.token,
                created_at: row.created_at,
                expires_at: row.expires_at,
                download_count: row.download_count,
                max_downloads: row.max_downloads,
                product_files: { products: row.products }
            }));
        }
    }catch(e){ console.warn('downloads query (via product_id) failed', e?.message||e); }

    // Fallback schema A: download_links.product_file_id -> product_files -> products
    try{
        const { data, error } = await supabase
            .from('download_links')
            .select(`
                id, token, created_at, expires_at, downloads_remaining,
                product_files:product_file_id (
                    id, product_id, file_name, file_size, file_url, file_path,
                    products (
                        id, title, slug,
                        product_images (image_url, is_thumbnail),
                        product_files (file_name, file_size, file_url, file_path)
                    )
                )
            `)
            .eq('user_id', user.id)
            .order('created_at', { ascending: false });
        if (!error && Array.isArray(data)) return data;
    }catch(e){ console.warn('downloads query (via product_file_id) failed', e?.message||e); }
    return [];
};

// Reviews helpers
const EmbropReviews = {
    async hasPurchased(productId) {
        const user = await EmbropAuth.getCurrentUser();
        if (!user) return { ok: false };
        const { data, error } = await supabase
            .from('order_items')
            .select('order_id, orders!inner(id, status, user_id)')
            .eq('product_id', productId)
            .eq('orders.user_id', user.id)
            .eq('orders.status', 'paid')
            .order('order_id', { ascending: false })
            .limit(1)
            .maybeSingle();
        if (error) return { ok: false };
        return { ok: !!data, order_id: data?.order_id };
    },
    async create(productId, rating, comment) {
        const user = await EmbropAuth.getCurrentUser();
        if (!user) throw new Error('Login required');
        const check = await this.hasPurchased(productId);
        if (!check.ok || !check.order_id) throw new Error('You can review only purchased products');
        const { data, error } = await supabase
            .from('reviews')
            .insert({
                product_id: productId,
                user_id: user.id,
                order_id: check.order_id,
                rating: Math.max(1, Math.min(5, parseInt(rating,10) || 5)),
                comment
            })
            .select()
            .single();
        if (error) throw error;
        return data;
    }
};

// Initialize on page load
// Run once immediately (safe if DOM parts not present), then again on DOMContentLoaded
try { EmbropCart.updateCartUI(); } catch(_) {}
document.addEventListener('DOMContentLoaded', async function() {
    // Update cart count
    EmbropCart.updateCartUI();

    // Check if user is logged in
    const user = await EmbropAuth.getCurrentUser();
    const authButtons = document.getElementById('auth-buttons');
    const userMenu = document.getElementById('user-menu');

    if (user) {
        // User is logged in
        if (authButtons) authButtons.style.display = 'none';
        if (userMenu) {
            userMenu.style.display = 'block';
            document.getElementById('user-name').textContent = user.email;
            
            // Check if user is admin
            try {
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('is_admin')
                    .eq('id', user.id)
                    .single();
                
                // Show admin menu link if user is admin
                const adminMenuLink = document.getElementById('admin-menu-link');
                if (adminMenuLink && profile && profile.is_admin) {
                    adminMenuLink.style.display = 'block';
                }
            } catch (error) {
                console.error('Error checking admin status:', error);
            }
        }
    } else {
        // User is not logged in
        if (authButtons) authButtons.style.display = 'block';
        if (userMenu) userMenu.style.display = 'none';
    }
});

// Export globally
window.EmbropAuth = EmbropAuth;
window.EmbropProducts = EmbropProducts;
window.EmbropCart = EmbropCart;
window.EmbropCheckout = EmbropCheckout;
window.EmbropDownloads = EmbropDownloads;
window.EmbropWishlist = EmbropWishlist;
window.EmbropReviews = EmbropReviews;
