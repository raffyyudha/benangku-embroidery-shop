// =============================================
// Load Category List (Sidebar) with item counts
// Shown on index.html left sidebar in Etsy style
// =============================================

async function loadSidebarCategories() {
  try {
    const list = document.getElementById('sidebar-categories-list');
    if (!list) return;

    list.innerHTML = '<li style="padding: 10px; color:#9a9a9a;">Loading categories...</li>';

    // Try to fetch categories with aggregated product counts in one query
    let categories = [];
    let totalCount = 0;

    const { data: catsAgg, error: aggErr } = await supabase
      .from('categories')
      .select('id, name, slug, products(count)')
      .order('name');

    if (!aggErr && Array.isArray(catsAgg)) {
      categories = catsAgg.map(c => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        count: Array.isArray(c.products) && c.products.length ? (c.products[0].count || 0) : 0,
      }));
      totalCount = categories.reduce((s, c) => s + (c.count || 0), 0);
    } else {
      // Fallback: fetch categories then count per category (may be more roundtrips but robust)
      const { data: cats, error } = await supabase
        .from('categories')
        .select('id, name, slug')
        .order('name');
      if (error) throw error;

      // Count all published products
      const { count: allCount } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'published');
      totalCount = allCount || 0;

      // For each category, fetch counts
      const results = await Promise.all(
        cats.map(async c => {
          const { count } = await supabase
            .from('products')
            .select('*', { count: 'exact', head: true })
            .eq('status', 'published')
            .eq('category_id', c.id);
          return { id: c.id, name: c.name, slug: c.slug, count: count || 0 };
        })
      );
      categories = results;
    }

    const params = new URLSearchParams(window.location.search);
    const activeSlug = params.get('category') || '';

    // Render list: All first
    const items = [];
    items.push(`
      <li class="${activeSlug === '' ? 'active' : ''}">
        <a href="index.html">All</a>
        <span class="count">${totalCount}</span>
      </li>
    `);

    categories.forEach(cat => {
      items.push(`
        <li class="${activeSlug === cat.slug ? 'active' : ''}" data-slug="${cat.slug}">
          <a href="index.html?category=${encodeURIComponent(cat.slug || '')}">${escapeHtml(cat.name || 'Category')}</a>
          <span class="count">${cat.count || 0}</span>
        </li>
      `);
    });

    list.innerHTML = items.join('');

    // Intercept clicks so filtering doesn't reload the whole page
    const attachSpaHandlers = () => {
      list.querySelectorAll('li > a').forEach(a => {
        a.addEventListener('click', (ev) => {
          ev.preventDefault();
          const li = a.closest('li');
          const slug = li && li.dataset ? (li.dataset.slug || '') : '';
          const newUrl = slug ? `${window.location.pathname}?category=${encodeURIComponent(slug)}` : window.location.pathname;
          // Update URL without reload
          history.pushState({ category: slug }, '', newUrl);
          // Update active state
          list.querySelectorAll('li').forEach(el => el.classList.remove('active'));
          if (li) li.classList.add('active');
          // Reload grid content
          if (typeof loadHomeListing === 'function') {
            loadHomeListing();
          }
          // Scroll to grid area (optional UX)
          const grid = document.getElementById('all-products-grid');
          if (grid) grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, { passive: false });
      });
    };
    attachSpaHandlers();
  } catch (e) {
    console.error('Error loading sidebar categories:', e);
    const list = document.getElementById('sidebar-categories-list');
    if (list) list.innerHTML = '<li style="padding: 10px; color:#e74c3c;">Failed to load categories</li>';
  }
}

function escapeHtml(str = '') {
  return str.replace(/[&<>"']+/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

if (typeof supabase !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    const start = () => loadSidebarCategories();
    if (window.requestIdleCallback) requestIdleCallback(start, { timeout: 500 });
    else setTimeout(start, 200);
  });
}

// Back/forward navigation should reload the list and products without a full page refresh
window.addEventListener('popstate', () => {
  loadSidebarCategories();
  if (typeof loadHomeListing === 'function') loadHomeListing();
});

// export
window.loadSidebarCategories = loadSidebarCategories;
