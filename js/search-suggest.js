// =====================================================
// GLOBAL SEARCH WITH AUTO-SUGGESTION (TITLE + TAGS)
// =====================================================

(function () {
  const DEBOUNCE_MS = 200;
  let timer = null;

  function setup() {
    const input = document.getElementById('global-search-input');
    const pop = document.getElementById('global-search-suggestions');
    if (!input || !pop) return;

    input.addEventListener('input', () => {
      clearTimeout(timer);
      const q = input.value.trim();
      if (!q) {
        pop.innerHTML = '';
        pop.style.display = 'none';
        return;
      }
      timer = setTimeout(() => search(q, pop), DEBOUNCE_MS);
    });

    input.addEventListener('focus', () => {
      if (pop.children.length > 0) pop.style.display = 'block';
    });

    document.addEventListener('click', (e) => {
      if (!pop.contains(e.target) && e.target !== input) {
        pop.style.display = 'none';
      }
    });
  }

  async function search(q, container) {
    try {
      const results = await EmbropProducts.search(q);
      if (!results || results.length === 0) {
        container.innerHTML = '<div class="sg-item empty">No results</div>';
        container.style.display = 'block';
        return;
      }
      const limited = results.slice(0, 10);
      container.innerHTML = limited.map(renderItem).join('');
      container.style.display = 'block';
      bindClicks(container);
    } catch (e) {
      console.error('Search error:', e);
    }
  }

  function renderItem(p) {
    const thumb = (p.product_images && p.product_images[0]?.image_url) || 'https://via.placeholder.com/60';
    const price = (p.discount_price || p.price || 0).toFixed ? (p.discount_price || p.price).toFixed(2) : p.discount_price || p.price || '0.00';
    return `
      <div class="sg-item" data-slug="${p.slug}">
        <img class="sg-thumb" src="${thumb}" alt="${p.title}">
        <div class="sg-meta">
          <div class="sg-title">${escapeHtml(p.title)}</div>
          <div class="sg-price">$${price}</div>
        </div>
      </div>
    `;
  }

  function bindClicks(container) {
    container.querySelectorAll('.sg-item').forEach(el => {
      el.addEventListener('click', () => {
        const slug = el.getAttribute('data-slug');
        if (slug) window.location.href = `product-new.html?slug=${slug}`;
      });
    });
  }

  function escapeHtml(str = '') {
    return str.replace(/[&<>"]+/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  // Init after DOM and Supabase ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setup);
  } else {
    setup();
  }
})();
