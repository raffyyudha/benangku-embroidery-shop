// =============================================
// Product Listing (Home) with optional category filter
// Renders to #all-products-grid
// =============================================

// Force page size to 36 (9 rows of 4)
if (typeof LISTING_PAGINATION === 'object') {
  LISTING_PAGINATION.pageSize = 36;
} else {
  var LISTING_PAGINATION = { pageSize: 36, currentPage: 1 };
}

let HOME_LISTING_FILTERS = { q: '', sort: 'recent' };
if (typeof LISTING_PAGINATION === 'object') {
  LISTING_PAGINATION.currentPage = 1;
}

function ensureListingPaginationStyle(){
  if (document.getElementById('listing-pagination-style')) return;
  const s = document.createElement('style');
  s.id = 'listing-pagination-style';
  s.textContent = `
    #listing-pagination { display:flex; justify-content:center; margin:16px 0 24px; }
    #listing-pagination .pagination { display:flex; gap:8px; list-style:none; padding:0; margin:0; }
    #listing-pagination .page-item .page-link{ border-radius:999px; border:1px solid #cfcfcf; background:#eee; color:#111; padding:8px 14px; font-weight:600; min-width:36px; text-align:center; line-height:1; display:inline-block; text-decoration:none; }
    #listing-pagination .page-item.disabled .page-link{ opacity:.5; pointer-events:none; }
    #listing-pagination .page-item.active .page-link{ background:#e6e6e6; border-color:#333; }
  `;
  document.head.appendChild(s);
}

function debounce(fn, wait=300){ let t; return (...a)=>{ clearTimeout(t); t=setTimeout(()=>fn.apply(null,a), wait); }; }

// Ensure Supabase client exists (index.html may only include the SDK)
function dynamicLoadScript(src){
  return new Promise((resolve, reject)=>{
    const s = document.createElement('script');
    s.src = src; s.async = true;
    s.onload = ()=> resolve();
    s.onerror = ()=> reject(new Error('Failed to load ' + src));
    (document.head||document.body).appendChild(s);
  });
}
async function ensureSupabaseClient(){
  // If supabase client is already created (has .from), done
  if (typeof supabase !== 'undefined' && typeof supabase.from === 'function') return true;
  // If SDK exists but client not created, load our config
  if (typeof window.supabase !== 'undefined' && typeof window.supabase.createClient === 'function'){
    try{ await dynamicLoadScript('./js/supabase-config.js'); }catch(_){ }
  }
  // Wait briefly for client
  const t0 = Date.now();
  while (Date.now() - t0 < 2000){
    if (typeof supabase !== 'undefined' && typeof supabase.from === 'function') return true;
    await new Promise(r=> setTimeout(r, 50));
  }
  // Final fallback: inject minimal config to create global var supabase
  try{
    if (typeof window.supabase !== 'undefined' && typeof window.supabase.createClient === 'function'){
      const s = document.createElement('script');
      s.type = 'text/javascript';
      s.text = "var supabase = window.supabase.createClient('https://rpedarpzosdpjtmcailf.supabase.co','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJwZWRhcnB6b3NkcGp0bWNhaWxmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk4ODU1MjAsImV4cCI6MjA3NTQ2MTUyMH0.8rbJQ4R3C4O33-Yw1yRgeNP1shvV0aVJJUf3suF8OI8');";
      (document.head||document.body).appendChild(s);
      // small wait for global var to bind
      const t1 = Date.now();
      while (Date.now() - t1 < 300){
        if (typeof supabase !== 'undefined' && typeof supabase.from === 'function') return true;
        await new Promise(r=> setTimeout(r, 25));
      }
    }
  }catch(_){ }
  return (typeof supabase !== 'undefined' && typeof supabase.from === 'function');
}

async function ensureHomepageLoader(){
  if (typeof window.loadFeaturedProducts === 'function' || typeof window.loadFeaturedProductsFiltered === 'function') return true;
  try{ await dynamicLoadScript('./js/load-products-homepage.js'); }catch(_){ }
  return (typeof window.loadFeaturedProducts === 'function' || typeof window.loadFeaturedProductsFiltered === 'function');
}

// Fallback: disable Owl classes on secondary tabs to avoid heavy init
function fallbackStabilizeTabs(){
  try{
    const targets = ['new-arrivals-products','top-rated-products'];
    targets.forEach(id=>{
      const el = document.getElementById(id);
      if (!el) return;
      el.classList.remove('watch-slider-active','product-slider','owl-carousel','owl-loaded','owl-theme','owl-drag');
      el.innerHTML = '<div style="text-align:center; padding: 40px; color:#999;">Loading products...</div>';
      try{
        el.style.display = 'grid'; el.style.gridTemplateColumns = 'repeat(3, minmax(0,1fr))'; el.style.gap = '16px';
      }catch(_){}
    });
  }catch(_){}
}

// Fallback: render Featured inline if homepage loader not present
async function renderFeaturedInline(filters={}){
  try{
    const container = document.getElementById('embroprime-products'); if (!container) return;
    // Use cached featured immediately (90s TTL) or show skeletons
    try{
      const raw = localStorage.getItem('featured_cache_v1');
      const cached = raw ? JSON.parse(raw) : null;
      const TTL = 90 * 1000;
      if (cached && (Date.now() - (cached.ts||0) < TTL) && Array.isArray(cached.items) && cached.items.length){
        container.innerHTML = renderFeaturedCards(cached.items);
      } else {
        container.innerHTML = renderSkeletonCards(5);
      }
    }catch(_){ container.innerHTML = renderSkeletonCards(5); }
    const q = (filters.q ?? document.getElementById('homeSearch')?.value ?? '').trim();
    const sort = filters.sort ?? document.getElementById('homeSort')?.value ?? 'recent';
    let query = supabase
      .from('products')
      .select(`
        id, slug, title, price, discount_price, created_at,
        product_images (id, image_url, is_thumbnail, position, created_at)
      `)
      .eq('status','published')
      .or('is_exclusive.is.null,is_exclusive.eq.false');
    if (q){
      const like = `%${q}%`;
      query = query.or(`title.ilike.${like},description.ilike.${like}`).order('created_at',{ ascending:false }).limit(12);
    } else {
      query = query.eq('is_featured', true).order('featured_position',{ ascending:true }).order('created_at',{ ascending:false }).limit(5);
    }
    const { data: products, error } = await query;
    let items = products || [];
    if ((!items || !items.length) && !q){
      const { data: recent } = await supabase
        .from('products')
        .select(`id, slug, title, price, discount_price, created_at, product_images (id, image_url, is_thumbnail, position, created_at)`) 
        .eq('status','published')
        .order('created_at',{ ascending:false })
        .range(offset, offset + pageSize - 1);
      items = recent || [];
      // Try wrapper (same as Listing) if still empty
      if ((!items || !items.length) && typeof EmbropProducts !== 'undefined' && EmbropProducts.getAll){
        try { items = await EmbropProducts.getAll(pageSize, offset); } catch(_){ }
      }
      if ((!items || !items.length)){
        // Final fallback: ignore status for legacy rows
        const { data: any } = await supabase
          .from('products')
          .select(`id, slug, title, price, discount_price, created_at, product_images (id, image_url, is_thumbnail, position, created_at)`) 
          .order('created_at',{ ascending:false })
          .range(offset, offset + pageSize - 1);
        items = any || [];
      }
    }
    container.innerHTML = renderFeaturedCards(items);
    try{ localStorage.setItem('featured_cache_v1', JSON.stringify({ ts: Date.now(), items })); }catch(_){ }
  }catch(e){
    const container = document.getElementById('embroprime-products');
    if (container){ container.innerHTML = '<div style="text-align:center; padding: 60px; color:#e57373;">Failed to load featured.</div>'; }
    console.warn('renderFeaturedInline error:', e);
  }
}

async function loadHomeListing(page=1) {
  try {
    const grid = document.getElementById('all-products-grid');
    if (!grid) return;

    // Fallback: disable Owl classes on secondary tabs to avoid heavy init
    fallbackStabilizeTabs();
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('category');
    console.log('[Listing] category slug =', slug);

    grid.innerHTML = renderSkeletonCards(LISTING_PAGINATION.pageSize || 36);
    ensureListingPaginationStyle();

    // Quick cache render for default view to improve perceived speed
    const isDefaultView = !slug && !(HOME_LISTING_FILTERS.q||'').trim() && (HOME_LISTING_FILTERS.sort||'recent')==='recent';
    if (isDefaultView) {
      try {
        const raw = localStorage.getItem('listing_cache_v1');
        const cached = raw ? JSON.parse(raw) : null;
        const TTL = 90 * 1000; // 90s
        if (cached && (Date.now() - (cached.ts||0) < TTL) && Array.isArray(cached.items) && cached.items.length) {
          grid.innerHTML = cached.items.map(renderCard).join('');
        }
      } catch(_) { /* ignore cache errors */ }
    }

    let products = [];
    async function directFetchAll(q, offset=0){
      let query = supabase
        .from('products')
        .select(`
          id, slug, title, price, discount_price, created_at,
          product_images (id, image_url, is_thumbnail, position, created_at)
        `)
        .eq('status', 'published')
        .or('is_exclusive.is.null,is_exclusive.eq.false')
        .order('created_at', { ascending: false })
        .range(offset, offset + LISTING_PAGINATION.pageSize - 1);
      if (q){
        const like = `%${q}%`;
        query = query.or(`title.ilike.${like},description.ilike.${like}`);
      }
      const { data, error } = await query;
      if (error) throw error;
      let arr = data || [];
      return arr;
    }
    // Final fallback: no status filter (for legacy data)
    async function directFetchAllAny(q, offset=0){
      let query = supabase
        .from('products')
        .select(`
          id, slug, title, price, discount_price, created_at,
          product_images (id, image_url, is_thumbnail, position, created_at)
        `)
        .order('created_at', { ascending: false })
        .range(offset, offset + LISTING_PAGINATION.pageSize - 1);
      if (q){
        const like = `%${q}%`;
        query = query.or(`title.ilike.${like},description.ilike.${like}`);
      }
      const { data, error } = await query;
      if (error) throw error;
      let arr = data || [];
      return arr;
    }
    async function directFetchByCategory(catSlug, q, offset=0){
      const { data: cat } = await supabase
        .from('categories')
        .select('id')
        .ilike('slug', catSlug)
        .maybeSingle();
      if (!cat) return [];
      let query = supabase
        .from('products')
        .select(`
          id, slug, title, price, discount_price, created_at,
          product_images (id, image_url, is_thumbnail, position, created_at)
        `)
        .eq('status', 'published')
        .or('is_exclusive.is.null,is_exclusive.eq.false')
        .eq('category_id', cat.id)
        .order('created_at', { ascending: false })
        .range(offset, offset + LISTING_PAGINATION.pageSize - 1);
      if (q){
        const like = `%${q}%`;
        query = query.or(`title.ilike.${like},description.ilike.${like}`);
      }
      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    }

    const q = (HOME_LISTING_FILTERS.q||'').trim();
    const sort = HOME_LISTING_FILTERS.sort || 'recent';

    // Count total for pagination
    async function fetchTotalCount(slug, q, anyStatus=false){
      try{
        let cq = supabase.from('products').select('id', { count:'exact', head:true });
        if (!anyStatus) cq = cq.eq('status','published');
        if (slug){
          const { data: cat } = await supabase.from('categories').select('id').ilike('slug', slug).maybeSingle();
          if (!cat) return 0;
          cq = cq.eq('category_id', cat.id);
        }
        if (q){ const like = `%${q}%`; cq = cq.or(`title.ilike.${like},description.ilike.${like}`); }
        const { count } = await cq;
        return count || 0;
      }catch(_){ return 0; }
    }

    const pageSize = LISTING_PAGINATION.pageSize || 36;
    LISTING_PAGINATION.currentPage = Math.max(1, Number(page)||1);
    const offset = (LISTING_PAGINATION.currentPage - 1) * pageSize;

    let total = await fetchTotalCount(slug, q, false);
    if (slug) {
      products = await directFetchByCategory(slug, q, offset);
    } else {
      products = await directFetchAll(q, offset);
    }

      // Fallback to no-status only when no category filter is active
      if (!slug && (!products || products.length === 0)) {
        try {
          console.warn('[Listing] empty after primary+direct, trying no-status fallback (no category)');
          products = await directFetchAllAny(q, 0);
        } catch(_) {}
      }
      if (!products || products.length === 0){
        grid.innerHTML = `
          <div style="grid-column: 1 / -1; text-align:center; color:#999; padding:40px;">
            <i class="fa fa-box-open" style="font-size:36px; opacity: .7;"></i>
            <div style="margin-top:10px;">No products found.</div>
          </div>
        `;
        return;
      }
    
    // Global client-side filter (works regardless of source)
    if (q) {
      const s = q.toLowerCase();
      products = products.filter(p =>
        (p.title||'').toLowerCase().includes(s) ||
        (p.description||'').toLowerCase().includes(s) ||
        (p.slug||'').toLowerCase().includes(s) ||
        (Array.isArray(p.tags) && p.tags.some(t=>String(t).toLowerCase().includes(s)))
      );
    }

    // Client-side sort for price
    if (sort === 'price_asc' || sort === 'price_desc'){
      const dir = sort === 'price_asc' ? 1 : -1;
      products.sort((a,b)=>{
        const pa = Number(a.discount_price || a.price || 0);
        const pb = Number(b.discount_price || b.price || 0);
        return (pa - pb) * dir;
      });
    } else {
      // most recent already sorted by created_at desc in query. Ensure fallback
      products.sort((a,b)=> new Date(b.created_at) - new Date(a.created_at));
    }

    const cards = products.map(p => renderCard(p)).join('');
    grid.innerHTML = cards;
    try{ if (window.EmbropCurrency) window.EmbropCurrency.apply(); }catch(_){ }
    // Render numeric pagination
    LISTING_PAGINATION.slug = slug; LISTING_PAGINATION.q = q;
    if (products && products.length === 0 && total === 0){
      // try fallback count without status if we used fallback fetch
      total = await fetchTotalCount(slug, q, true);
    }
    renderListingPagination(total, LISTING_PAGINATION.currentPage, pageSize, (p)=> loadHomeListing(p));
    // Remove any legacy load-more container
    let lm = document.getElementById('listing-load-more'); if (lm) lm.innerHTML = '';
    // Save cache for default view
    if (isDefaultView) {
      try { localStorage.setItem('listing_cache_v1', JSON.stringify({ ts: Date.now(), items: products })); } catch(_) {}
    }
    // Pre-mark wishlist buttons for already liked items
    (async ()=>{
      try{
        const user = await EmbropAuth.getCurrentUser();
        if (!user) return;
        const liked = await EmbropWishlist.list();
        const likedIds = new Set((liked||[]).map(p=>p.id));
        grid.querySelectorAll('[data-wish-id]')?.forEach(btn=>{
          const raw = btn.getAttribute('data-wish-id');
          const pid = /^\d+$/.test(raw) ? parseInt(raw,10) : raw;
          if (likedIds.has(pid)){
            btn.classList.add('liked');
            const icon = btn.querySelector('i');
            if (icon) icon.className = 'fa fa-heart';
          }
        });
      }catch(_){/* ignore */}
    })();
    // Delegate clicks for add-to-cart buttons
    if (!grid.__embropBound) {
      grid.addEventListener('click', (e)=>{
        const btn = e.target.closest('[data-add-id]');
        if (btn){
          e.preventDefault(); e.stopPropagation();
          const pid = btn.getAttribute('data-add-id');
          if (window.addToCartFromCard) window.addToCartFromCard(pid);
          return;
        }
        const wish = e.target.closest('[data-wish-id]');
        if (wish){
          e.preventDefault(); e.stopPropagation();
          const raw = wish.getAttribute('data-wish-id');
          const pid = /^\d+$/.test(raw) ? parseInt(raw, 10) : raw; // keep UUID/string as-is
          // Optimistic UI
          const icon = wish.querySelector('i');
          const wasLiked = wish.classList.contains('liked');
          wish.classList.toggle('liked', !wasLiked);
          if (icon) icon.className = !wasLiked ? 'fa fa-heart' : 'fa fa-heart-o';
          (async ()=>{
            try{
              const user = await EmbropAuth.getCurrentUser();
              if(!user){
                // revert if not logged in
                wish.classList.toggle('liked', wasLiked);
                if (icon) icon.className = wasLiked ? 'fa fa-heart' : 'fa fa-heart-o';
                alert('Please login to save wishlist');
                return;
              }
              const saved = await EmbropWishlist.toggle(pid);
              // ensure UI matches server result
              wish.classList.toggle('liked', !!saved);
              if (icon) icon.className = saved ? 'fa fa-heart' : 'fa fa-heart-o';
            }catch(err){
              // revert on error
              wish.classList.toggle('liked', wasLiked);
              if (icon) icon.className = wasLiked ? 'fa fa-heart' : 'fa fa-heart-o';
              alert(err.message||'Wishlist error');
            }
          })();
        }
      });
      grid.__embropBound = true;
    }
  } catch (e) {
    console.error('Error loading product listing:', e);
    const grid = document.getElementById('all-products-grid');
    if (grid) {
      grid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align:center; color:#e57373; padding:40px;">
          <div style="font-size:14px;">Failed to load products.</div>
          <div style="font-size:12px; color:#aaa; margin-top:6px;">${(e && e.message) ? e.message : e}</div>
        </div>
      `;
    }
  }
}

function renderCard(product) {
  const thumbnail = pickThumbnail(product.product_images);
  const imgSrc = optimizeImageUrl(thumbnail, 400);
  const hasDiscount = product.discount_price && product.discount_price < product.price;
  const displayPrice = (product.discount_price || product.price || 0);
  const oldPriceHtml = hasDiscount ? `<span class="old">$${Number(product.price).toFixed(2)}</span>` : '';
  const rating = listingNiceRatingFromSlug(product.slug || String(product.id||''));

  return `
    <div class="etsy-card" style="position:relative;">
      <div class="card-actions" style="position:absolute; right:10px; top:10px; display:flex; gap:8px; z-index:5;">
        <button title="Add to cart" data-add-id="${product.id}" style="width:34px;height:34px;border-radius:50%;background:rgba(0,0,0,.65);border:1px solid #2a2a2a;color:#fff;display:flex;align-items:center;justify-content:center;">
          <i class="fa fa-shopping-cart"></i>
        </button>
        <button title="Wishlist" data-wish-id="${product.id}" style="width:34px;height:34px;border-radius:50%;background:rgba(0,0,0,.65);border:1px solid #2a2a2a;color:#fff;display:flex;align-items:center;justify-content:center;">
          <i class="fa fa-heart-o"></i>
        </button>
      </div>
      <a class="etsy-thumb-box" href="product-new.html?slug=${product.slug}">
        <div class="etsy-thumb">
          <img loading="lazy" src="${imgSrc}" alt="${escapeHtml(product.title)}">
          ${hasDiscount ? '<span class="etsy-badge">Sale</span>' : ''}
        </div>
      </a>
      <div class="etsy-card-body">
        <div class="etsy-title"><a href="product-new.html?slug=${product.slug}">${escapeHtml(product.title)}</a></div>
        <div class="etsy-price">
          <span class="now money-amount" data-usd="${Number(displayPrice).toFixed(2)}">$${Number(displayPrice).toFixed(2)}</span>
          ${oldPriceHtml}
        </div>
        <div class="etsy-sub">Digital download</div>
      </div>
    </div>
  `;
}

function escapeHtml(str = '') {
  return str.replace(/[&<>"']+/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

// Listing-specific star helpers (avoid name clash)
// Remove star generation; ratings not displayed in listing
function listingGenerateStars(rating){ return ''; }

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

function listingNiceRatingFromSlug(slug){
  const s = String(slug||'prod');
  let seed = 0; for(let i=0;i<s.length;i++) seed = (seed*31 + s.charCodeAt(i))>>>0;
  const base = 4.86; const span = 0.13;
  const rnd = (seed % 1000) / 1000;
  const val = base + rnd * span;
  return Math.min(4.99, Math.max(4.80, Math.round(val*100)/100));
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', ()=>{
    // Initial load: prioritize Featured for perceived speed, then Listing
    const searchInput = document.getElementById('homeSearch');
    const sortSel = document.getElementById('homeSort');
    if (searchInput){
      const onInput = debounce(()=>{ 
        HOME_LISTING_FILTERS.q = searchInput.value||''; 
        loadHomeListing(1); 
        if (window.loadFeaturedProductsFiltered){ window.loadFeaturedProductsFiltered(HOME_LISTING_FILTERS.q, HOME_LISTING_FILTERS.sort); }
      }, 250);
      searchInput.addEventListener('input', onInput);
    }
    if (sortSel){
      sortSel.addEventListener('change', ()=>{ 
        HOME_LISTING_FILTERS.sort = sortSel.value||'recent'; 
        loadHomeListing(1); 
        if (window.loadFeaturedProductsFiltered){ window.loadFeaturedProductsFiltered(HOME_LISTING_FILTERS.q, HOME_LISTING_FILTERS.sort); }
      });
    }
    (async ()=>{
      // Ensure Supabase client
      await ensureSupabaseClient();
      // Render Featured inline quickly (2 large + 3 medium) and skip second re-render
      fallbackStabilizeTabs();
      await renderFeaturedInline({ q: HOME_LISTING_FILTERS.q, sort: HOME_LISTING_FILTERS.sort });
      // Then render Listing with a slight defer
      const startListing = ()=> loadHomeListing(1);
      if (window.requestIdleCallback){ requestIdleCallback(startListing, { timeout: 300 }); }
      else { setTimeout(startListing, 80); }
    })();
  });
}

function renderListingPagination(total, page, pageSize, onGo){
  try{
    const containerId = 'listing-pagination';
    let el = document.getElementById(containerId);
    const grid = document.getElementById('all-products-grid');
    if (!el){
      el = document.createElement('div'); el.id = containerId; if (grid) grid.after(el); else document.body.appendChild(el);
    }
    const pages = Math.max(1, Math.ceil((Number(total)||0) / (Number(pageSize)||12)));
    const p = Math.max(1, Math.min(pages, Number(page)||1));
    let start = Math.max(1, p - 2); let end = Math.min(pages, start + 4); start = Math.max(1, end - 4);
    const btn = (n, act=false, dis=false, label=null)=>`<li class="page-item ${act?'active':''} ${dis?'disabled':''}"><a class="page-link" href="#" onclick="window.__goListPage(${n});return false;">${label||n}</a></li>`;
    const prevDis = p<=1; const nextDis = p>=pages;
    const nums = Array.from({length: end-start+1},(_,i)=> start+i).map(n=> btn(n, n===p)).join('');
    el.innerHTML = `<nav aria-label="Listing pagination"><ul class="pagination">${btn(p-1,false,prevDis,'&larr;')}${nums}${btn(p+1,false,nextDis,'&rarr;')}</ul></nav>`;
    window.__goListPage = (n)=>{ if (typeof onGo==='function'){ onGo(n);} };
  }catch(e){ /* ignore */ }
}

window.loadHomeListing = loadHomeListing;
