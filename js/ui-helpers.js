// Global UI helpers for product pages
// Provides: LISTING_PAGINATION, optimizeImageUrl, renderSkeletonCards, renderFeaturedCards

// Ensure a global pagination object exists (var so it attaches to window and is safely re-declarable)
if (typeof LISTING_PAGINATION === 'undefined') {
  var LISTING_PAGINATION = { pageSize: 12, offset: 0, slug: null, q: '', loading: false };
} else if (!window.LISTING_PAGINATION) {
  window.LISTING_PAGINATION = LISTING_PAGINATION;
}

// Optimize Supabase Storage image URLs with simple query params (no-op if not supported)
function optimizeImageUrl(u, w) {
  try {
    const width = Number(w || 400) || 400;
    if (!u || typeof u !== 'string') return u;
    // Only attempt transform for Supabase storage public URLs
    if (u.includes('/storage/v1/object/public/')) {
      const url = new URL(u, window.location.origin);
      url.searchParams.set('width', String(width));
      url.searchParams.set('quality', '70');
      url.searchParams.set('resize', 'contain');
      return url.toString();
    }
  } catch (_) {}
  return u;
}

(function ensureSkeletonStyleInjected(){
  if (document.getElementById('embrop-skeleton-style')) return;
  const s = document.createElement('style');
  s.id = 'embrop-skeleton-style';
  s.textContent = `
    @keyframes skPulse { 0%{opacity:.6} 50%{opacity:.35} 100%{opacity:.6} }
    .sk-box{ background:#2b2b2b; border-radius:8px; animation: skPulse 1.4s ease-in-out infinite; }
    .sk-img{ width:100%; aspect-ratio:1/1; border-radius:8px 8px 0 0; }
    .sk-lines{ padding:10px; display:grid; gap:8px; }
    .sk-line{ height:14px; border-radius:6px; }
  `;
  document.head.appendChild(s);
})();

function renderSkeletonCards(count) {
  const n = Number(count || 12);
  const arr = [];
  for (let i = 0; i < n; i++) {
    arr.push(`
      <div class="etsy-card" style="position:relative;">
        <div class="sk-box sk-img"></div>
        <div class="sk-lines">
          <div class="sk-box sk-line" style="width:80%"></div>
          <div class="sk-box sk-line" style="width:50%"></div>
        </div>
      </div>
    `);
  }
  return arr.join('');
}

function renderFeaturedCards(items) {
  const list = Array.isArray(items) ? items : [];
  if (!list.length) return '<div style="text-align:center; padding: 60px; color:#999;">No products.</div>';
  let html = '';
  for (let idx = 0; idx < list.length; idx++) {
    const product = list[idx] || {};
    const sizeClass = idx < 2 ? 'size-large' : 'size-medium';
    const gridSpan = idx < 2 ? 3 : 2;
    let thumb = '';
    try {
      if (typeof pickThumbnail === 'function') thumb = pickThumbnail(product.product_images);
    } catch (_) {}
    if (!thumb && product && Array.isArray(product.product_images) && product.product_images[0]) {
      thumb = product.product_images[0].image_url || '';
    }
    const imgSrc = optimizeImageUrl(thumb, idx < 2 ? 600 : 400);
    const hasDiscount = product.discount_price && product.discount_price < product.price;
    const displayPrice = product.discount_price || product.price || 0;
    const oldPriceHtml = hasDiscount ? `<span class="old">$${Number(product.price || 0).toFixed(2)}</span>` : '';
    const fetchPrio = idx < 2 ? 'high' : 'low';
    const safeTitle = (typeof escapeHtml === 'function') ? escapeHtml(product.title || '') : (product.title || '');
    const slug = product.slug || '';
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
        <a class="etsy-thumb-box" href="product-new.html?slug=${slug}">
          <div class="etsy-thumb" style="aspect-ratio: 1 / 1;">
            <img loading="lazy" fetchpriority="${fetchPrio}" src="${imgSrc}" alt="${safeTitle}">
            ${hasDiscount ? '<span class="etsy-badge">Sale</span>' : ''}
          </div>
        </a>
        <div class="etsy-card-body">
          <div class="etsy-title"><a href="product-new.html?slug=${slug}">${safeTitle}</a></div>
          <div class="etsy-price">
            <span class="now">$${Number(displayPrice || 0).toFixed(2)}</span>
            ${oldPriceHtml}
          </div>
          <div class="etsy-sub">Digital download</div>
        </div>
      </div>`;
  }
  return html;
}
