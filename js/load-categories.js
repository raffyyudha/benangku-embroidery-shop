// =====================================================
// LOAD CATEGORIES GRID ON HOMEPAGE
// =====================================================

async function loadHomeCategories(limit = 8) {
  try {
    const container = document.getElementById('home-categories');
    if (!container) return;

    container.innerHTML = '<div style="text-align:center; padding:30px; color:#999"><i class="fa fa-spinner fa-spin"></i> Loading categories...</div>';

    const { data: categories, error } = await supabase
      .from('categories')
      .select('*')
      .order('name')
      .limit(limit);

    if (error) throw error;

    if (!categories || categories.length === 0) {
      container.innerHTML = '<div style="text-align:center; color:#777; padding:20px">No categories yet.</div>';
      return;
    }

    const html = categories
      .map(cat => {
        const link = `index.html?category=${encodeURIComponent(cat.slug || cat.name || '')}`;
        const title = cat.name || 'Category';
        const img = cat.image_url || 'https://via.placeholder.com/300x200?text=Category';
        return `
          <a class="home-category-card" href="${link}" title="${title}">
            <div class="home-category-thumb">
              <img src="${img}" alt="${title}">
            </div>
            <div class="home-category-name">${title}</div>
          </a>
        `;
      })
      .join('');

    container.innerHTML = html;
  } catch (e) {
    console.error('Error loading categories:', e);
  }
}

// Auto-init
if (typeof supabase !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    loadHomeCategories();
  });
}

window.loadHomeCategories = loadHomeCategories;
