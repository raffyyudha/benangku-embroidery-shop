// Fixed JavaScript for admin/products.html
// Replace the entire <script> content with this code

// Function to create a unique slug
async function createUniqueSlug(title) {
    let baseSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    let slug = baseSlug;
    let isUnique = false;
    let counter = 1;

    while (!isUnique) {
        const { data, error } = await supabase
            .from('products')
            .select('slug')
            .eq('slug', slug)
            .maybeSingle();

        if (error) {
            console.error('Error checking slug uniqueness:', error);
            return `${baseSlug}-${Date.now()}`;
        }

        if (!data) {
            isUnique = true;
        } else {
            slug = `${baseSlug}-${counter}`;
            counter++;
        }
    }
    return slug;
}

// Character counter
document.getElementById('productTitle').addEventListener('input', function() {
    document.getElementById('titleCount').textContent = this.value.length;
});

// Pagination & filter/search state
const PAGE_SIZE = 12;
let currentPage = 1;
let totalProducts = 0;
let currentSearch = '';
let currentStatus = '';
const debounce = (fn, delay=400) => { let t; return (...args)=>{ clearTimeout(t); t=setTimeout(()=>fn(...args), delay); }; };

try{
    document.getElementById('searchProducts').addEventListener('input', debounce(e=>{ currentSearch = e.target.value.trim(); loadProducts(1); }));
    document.getElementById('filterStatus').addEventListener('change', e=>{ currentStatus = e.target.value; loadProducts(1); });
}catch(_){ }

// Load categories
async function loadCategories() {
    const { data: categories } = await supabase
        .from('categories')
        .select('*')
        .order('name');
    
    const select = document.getElementById('productCategory');
    select.innerHTML = '<option value="">Select Category</option>';
    
    categories?.forEach(cat => {
        select.innerHTML += `<option value="${cat.id}">${cat.name}</option>`;
    });
}

// Load membership tiers
async function loadMembershipTiers() {
    try {
        const { data: tiers } = await supabase
            .from('membership_tiers')
            .select('*')
            .eq('is_active', true)
            .order('name');
        const exSel = document.getElementById('exclusiveTierSelect');
        const grSel = document.getElementById('grantsTierSelect');
        if (exSel) {
            exSel.innerHTML = '<option value="">Select Tier</option>';
            tiers?.forEach(t => exSel.innerHTML += `<option value="${t.id}">${t.name}</option>`);
        }
        if (grSel) {
            grSel.innerHTML = '<option value="">Select Tier</option>';
            tiers?.forEach(t => grSel.innerHTML += `<option value="${t.id}">${t.name}</option>`);
        }
    } catch (e) {
        console.warn('Failed to load membership tiers:', e);
    }
}

// Load products
async function loadProducts(page = 1) {
    try {
        currentPage = page;
        const from = (page - 1) * PAGE_SIZE;
        const to = from + PAGE_SIZE - 1;

        // Count query with filters
        let cq = supabase.from('products').select('id', { count: 'exact', head: true });
        if (currentSearch) cq = cq.ilike('title', `%${currentSearch}%`);
        if (currentStatus) cq = cq.eq('status', currentStatus);
        const { count: total } = await cq;
        totalProducts = total || 0;

        // Data query with same filters and range
        let dq = supabase
            .from('products')
            .select(`
                *,
                categories (name),
                product_images (image_url, is_thumbnail)
            `)
            .order('created_at', { ascending: false })
            .range(from, to);
        if (currentSearch) dq = dq.ilike('title', `%${currentSearch}%`);
        if (currentStatus) dq = dq.eq('status', currentStatus);

        const { data: products, error } = await dq;
        
        if (error) throw error;
        
        if (!products || products.length === 0) {
            document.getElementById('productsList').innerHTML = '<p style="text-align: center; color: #7f8c8d; padding: 50px;">No products yet. Click "Add New Product" to get started!</p>';
            renderPagination(totalProducts, currentPage);
            return;
        }

        let html = '<table class="table table-custom"><thead><tr>';
        html += '<th>Product</th><th>Category</th><th>Price</th><th>Status</th><th>Featured</th><th>Order</th><th>Best</th><th>BS Order</th><th>Actions</th>';
        html += '</tr></thead><tbody>';
        
        products.forEach(product => {
            const thumbnail = product.product_images?.find(img => img.is_thumbnail)?.image_url || 'https://via.placeholder.com/50';
            const statusClass = product.status === 'published' ? 'success' : product.status === 'draft' ? 'warning' : 'danger';
            const exBadge = product.is_exclusive ? '<span class="badge-custom badge-warning" style="margin-left:8px;"><i class="fas fa-gem"></i> Exclusive</span>' : '';
            const bundleBadge = product.is_bundle ? '<span class="badge-custom badge-success" style="margin-left:8px;"><i class="fas fa-id-card"></i> Bundle</span>' : '';
            
            html += '<tr>';
            html += '<td><div style="display: flex; align-items: center; gap: 12px;"><img src="' + thumbnail + '" style="width: 50px; height: 50px; object-fit: cover; border-radius: 8px;"><div><strong>' + product.title + '</strong> ' + exBadge + ' ' + bundleBadge + '<br><small class="text-muted">' + product.slug + '</small></div></div></td>';
            html += '<td>' + (product.categories?.name || '-') + '</td>';
            html += '<td><strong>$' + parseFloat(product.price).toFixed(2) + '</strong></td>';
            html += '<td><span class="badge-custom badge-' + statusClass + '">' + product.status + '</span></td>';
            // Featured toggle
            html += '<td style="text-align:center;">' +
                    '<button class="btn btn-sm" title="' + (product.is_featured ? 'Unfeature' : 'Feature') + '" ' +
                    'onclick="toggleFeatured(\'' + product.id + '\',' + (product.is_featured ? 'true' : 'false') + ')" ' +
                    'style="background:' + (product.is_featured ? '#ffd700' : '#e9ecef') + '; color:' + (product.is_featured ? '#000' : '#333') + '; border:1px solid #ccc;">' +
                    '<i class="fas fa-star"></i></button>' +
                    '</td>';
            // Featured order input 1..5
            html += '<td style="width:90px;">' +
                    '<input type="number" min="1" max="5" class="form-control form-control-sm" id="featpos-' + product.id + '" ' +
                    'value="' + (product.featured_position || '') + '" ' + (product.is_featured ? '' : 'disabled') + ' ' +
                    'onblur="saveFeaturedPosition(\'' + product.id + '\')">' +
                    '</td>';
            // Best selling toggle (trophy)
            html += '<td style="text-align:center;">' +
                    '<button class="btn btn-sm" title="' + (product.is_best_selling ? 'Remove from Best Selling' : 'Mark as Best Selling') + '" ' +
                    'onclick="toggleBest(\'' + product.id + '\',' + (product.is_best_selling ? 'true' : 'false') + ')" ' +
                    'style="background:' + (product.is_best_selling ? '#ffd700' : '#e9ecef') + '; color:' + (product.is_best_selling ? '#000' : '#333') + '; border:1px solid #ccc;">' +
                    '<i class="fas fa-trophy"></i></button>' +
                    '</td>';
            // Best selling order input 1..6
            html += '<td style="width:90px;">' +
                    '<input type="number" min="1" max="6" class="form-control form-control-sm" id="bestpos-' + product.id + '" ' +
                    'value="' + (product.bestselling_position || '') + '" ' + (product.is_best_selling ? '' : 'disabled') + ' ' +
                    'onblur="saveBestPosition(\'' + product.id + '\')">' +
                    '</td>';
            html += '<td>' +
                     '<button class="btn btn-sm btn-primary-custom" onclick="editProduct(\'' + product.id + '\')" title="Edit"><i class="fas fa-edit"></i></button> ' +
                     '<button class="btn btn-sm btn-secondary" onclick="duplicateProduct(\'' + product.id + '\')" title="Duplicate"><i class="fas fa-clone"></i></button> ' +
                     '<button class="btn btn-sm btn-danger" onclick="deleteProduct(\'' + product.id + '\')" title="Delete"><i class="fas fa-trash"></i></button>' +
                   '</td>';
            html += '</tr>';
        });
        
        html += '</tbody></table>';
        document.getElementById('productsList').innerHTML = html;
        renderPagination(totalProducts, currentPage);
        
    } catch (error) {
        console.error('Error loading products:', error);
        document.getElementById('productsList').innerHTML = '<p style="text-align: center; color: #e74c3c; padding: 50px;">Error loading products</p>';
    }
}

function renderPagination(total, page){
    const container = document.getElementById('pagination');
    if (!container) return;
    const pages = Math.max(1, Math.ceil((total||0)/PAGE_SIZE));
    if (pages <= 1) { container.innerHTML = ''; return; }
    let start = Math.max(1, page - 2);
    let end = Math.min(pages, start + 4);
    start = Math.max(1, end - 4);
    const pageBtn = (p, active=false)=>`<li class="page-item ${active?'active':''}"><a class="page-link" href="#" onclick="goToPage(${p});return false;">${p}</a></li>`;
    const prevDisabled = page<=1 ? ' disabled' : '';
    const nextDisabled = page>=pages ? ' disabled' : '';
    const numbers = Array.from({length: end-start+1}, (_,i)=> start+i).map(p=>pageBtn(p, p===page)).join('');
    container.innerHTML = `
        <nav aria-label="Products pagination">
          <ul class="pagination">
            <li class="page-item${prevDisabled}"><a class="page-link" href="#" onclick="goToPage(${page-1});return false;">Prev</a></li>
            ${numbers}
            <li class="page-item${nextDisabled}"><a class="page-link" href="#" onclick="goToPage(${page+1});return false;">Next</a></li>
          </ul>
        </nav>`;
    window._totalPages = pages;
}

function goToPage(p){ 
    const pages = window._totalPages||1; 
    if (p<1||p>pages) return; 
    loadProducts(p); 
    window.scrollTo({ top: 0, behavior: 'smooth' }); 
}

// Duplicate product function (simplified and working)
async function duplicateProduct(productId) {
    try {
        if (!confirm('Duplicate this product? A new draft will be created with basic info copied.')) return;

        // Fetch only the original product data needed
        const { data: product, error } = await supabase
            .from('products')
            .select('title, description, category_id, price, discount_price, tags, is_exclusive, exclusive_tier_id, is_bundle, grants_tier_id, grants_duration_days')
            .eq('id', productId)
            .single();

        if (error) throw error;

        // Prepare the new product data
        const newTitle = `${product.title || 'Untitled'} (Copy)`;
        const newSlug = await createUniqueSlug(newTitle);

        const newProductData = {
            ...product,
            title: newTitle,
            slug: newSlug,
            status: 'draft',
            is_featured: false,
            featured_position: null,
            is_best_selling: false,
            bestselling_position: null
        };

        // Insert the new product
        const { error: insertError } = await supabase.from('products').insert(newProductData);

        if (insertError) throw insertError;

        alert('Product duplicated as a new draft. Please edit it to add images and files.');
        await loadProducts(currentPage);

    } catch (e) {
        console.error('duplicateProduct error:', e);
        alert('Failed to duplicate: ' + (e.message || e));
    }
}

// Delete product function
async function deleteProduct(productId) {
    if (!confirm('Are you sure you want to PERMANENTLY delete this product? This will also delete all associated order history and files. This action CANNOT be undone.')) {
        return;
    }

    try {
        // Call the RPC function to clean up all DB dependencies (bypasses RLS)
        const { error: cleanupError } = await supabase.rpc('cleanup_product_dependencies', { 
            product_id_to_delete: productId 
        });
        if (cleanupError) throw cleanupError;

        // Now that dependencies are gone, delete the main product record
        const { error: productDeleteError } = await supabase.from('products').delete().eq('id', productId);
        if (productDeleteError) throw productDeleteError;

        alert('Product permanently deleted successfully!');
        loadProducts(currentPage);

    } catch (error) {
        console.error('Error deleting product permanently:', error);
        alert('Error deleting product: ' + error.message);
    }
}

// Featured toggle functions
async function toggleFeatured(productId, currentlyFeatured){
    try{
        let featuredCount = 0;
        try{
            const { count } = await supabase
              .from('products')
              .select('id', { count: 'exact', head: true })
              .eq('is_featured', true);
            featuredCount = count || 0;
        }catch(_){ }
        if(!currentlyFeatured && featuredCount >= 5){
            alert('Maximum 5 featured items reached. Disable one before adding another.');
            return;
        }
        let newPos = null;
        if(!currentlyFeatured){
            try{
                const { data: rows } = await supabase
                  .from('products')
                  .select('featured_position')
                  .eq('is_featured', true);
                const used = (rows||[]).map(r=>Number(r.featured_position)).filter(Boolean);
                for(let i=1;i<=5;i++){ if(!used.includes(i)){ newPos = i; break; } }
                if(newPos===null) newPos = 5;
            }catch(_){ newPos = 5; }
        }
        const { error } = await supabase.from('products').update({
            is_featured: !currentlyFeatured,
            featured_position: !currentlyFeatured ? newPos : null
        }).eq('id', productId);
        if(error) throw error;
        await loadProducts(currentPage);
    }catch(e){
        console.error('toggleFeatured error:', e);
        alert('Failed to update featured: ' + (e.message||e));
    }
}

async function saveFeaturedPosition(productId){
    try{
        const input = document.getElementById('featpos-' + productId);
        if(!input) return;
        let pos = parseInt(input.value,10);
        if(isNaN(pos) || pos < 1) pos = 1;
        if(pos > 5) pos = 5;
        input.value = pos;
        const { error } = await supabase.from('products').update({
            featured_position: pos
        }).eq('id', productId);
        if(error) throw error;
        await loadProducts();
    }catch(e){
        console.error('saveFeaturedPosition error:', e);
        alert('Failed to save position: ' + (e.message||e));
    }
}

// Best selling toggle functions
async function toggleBest(productId, currentlyBest){
    try{
        let bestCount = 0;
        try{
            const { count } = await supabase
              .from('products')
              .select('id', { count: 'exact', head: true })
              .eq('is_best_selling', true);
            bestCount = count || 0;
        }catch(_){ }
        if(!currentlyBest && bestCount >= 6){
            alert('Maximum 6 Best Selling items reached. Disable one before adding another.');
            return;
        }
        let newPos = null;
        if(!currentlyBest){
            try{
                const { data: rows } = await supabase
                    .from('products')
                    .select('bestselling_position')
                    .eq('is_best_selling', true);
                const used = (rows||[]).map(r=>Number(r.bestselling_position)).filter(Boolean);
                for(let i=1;i<=6;i++){ if(!used.includes(i)){ newPos = i; break; } }
                if(newPos===null) newPos = 6;
            }catch(_){ newPos = 6; }
        }
        const { error } = await supabase.from('products').update({
            is_best_selling: !currentlyBest,
            bestselling_position: !currentlyBest ? newPos : null
        }).eq('id', productId);
        if(error) throw error;
        await loadProducts(currentPage);
    }catch(e){
        console.error('toggleBest error:', e);
        alert('Failed to update best selling: ' + (e.message||e));
    }
}

async function saveBestPosition(productId){
    try{
        const input = document.getElementById('bestpos-' + productId);
        if(!input) return;
        let pos = parseInt(input.value,10);
        if(isNaN(pos) || pos < 1) pos = 1;
        if(pos > 6) pos = 6;
        input.value = pos;
        const { error } = await supabase.from('products').update({ bestselling_position: pos }).eq('id', productId);
        if(error) throw error;
        await loadProducts();
    }catch(e){
        console.error('saveBestPosition error:', e);
        alert('Failed to save Best Selling position: ' + (e.message||e));
    }
}

// Edit product function (simplified)
async function editProduct(productId) {
    try {
        const { data: product, error } = await supabase
            .from('products')
            .select(`
                *,
                product_images (id, image_url, is_thumbnail, position),
                product_videos (id, video_url, thumbnail_url),
                product_files (id, file_name, file_size)
            `)
            .eq('id', productId)
            .single();
        
        if (error) throw error;
        
        await loadMembershipTiers();
        
        // Fill form with product data
        document.getElementById('productTitle').value = product.title;
        document.getElementById('productDescription').value = product.description;
        document.getElementById('productCategory').value = product.category_id;
        document.getElementById('productPrice').value = product.price;
        document.getElementById('productDiscount').value = product.discount_price || '';
        document.getElementById('productStatus').value = product.status;
        document.getElementById('productTags').value = product.tags?.join(', ') || '';
        document.getElementById('productIsExclusive').checked = !!product.is_exclusive;
        document.getElementById('exclusiveTierSelect').value = product.exclusive_tier_id || '';
        document.getElementById('productIsBundle').checked = !!product.is_bundle;
        document.getElementById('grantsTierSelect').value = product.grants_tier_id || '';
        document.getElementById('grantsDurationDays').value = product.grants_duration_days || '';
        
        // Update modal title and button
        document.querySelector('#addProductModal .modal-title').innerHTML = '<i class="fas fa-edit"></i> Edit Product';
        document.getElementById('submitProduct').innerHTML = '<i class="fas fa-save"></i> Update Product';
        
        // Store product ID for update
        document.getElementById('addProductForm').dataset.productId = productId;
        
        // Show modal
        $('#addProductModal').modal('show');
        
    } catch (error) {
        console.error('Error fetching product for edit:', error);
        alert('Error fetching product details: ' + error.message);
    }
}

// Form submission handler (simplified)
document.getElementById('addProductForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const submitBtn = document.getElementById('submitProduct');
    const productId = this.dataset.productId;
    const isUpdate = !!productId;
    
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> ' + (isUpdate ? 'Updating...' : 'Uploading...');
    
    try {
        const user = await EmbropAuth.getCurrentUser();
        
        const title = document.getElementById('productTitle').value;
        let slug;
        if (isUpdate) {
            slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
        } else {
            slug = await createUniqueSlug(title);
        }
        
        const productData = {
            user_id: user.id,
            title,
            slug,
            description: document.getElementById('productDescription').value,
            category_id: document.getElementById('productCategory').value,
            price: document.getElementById('productPrice').value,
            discount_price: document.getElementById('productDiscount').value || null,
            status: document.getElementById('productStatus').value,
            tags: document.getElementById('productTags').value.split(',').map(t => t.trim()).filter(t => t).slice(0, 13),
            is_exclusive: document.getElementById('productIsExclusive').checked,
            exclusive_tier_id: document.getElementById('exclusiveTierSelect').value || null,
            is_bundle: document.getElementById('productIsBundle').checked,
            grants_tier_id: document.getElementById('grantsTierSelect').value || null,
            grants_duration_days: (function(){ const v = document.getElementById('grantsDurationDays').value; return v ? parseInt(v, 10) : null; })()
        };
        
        let savedProduct;
        if (isUpdate) {
            const { data, error } = await supabase
                .from('products')
                .update(productData)
                .eq('id', productId)
                .select()
                .single();
            if (error) throw error;
            savedProduct = data;
        } else {
            const { data, error } = await supabase
                .from('products')
                .insert(productData)
                .select()
                .single();
            if (error) throw error;
            savedProduct = data;
        }
        
        alert(isUpdate ? 'Product updated successfully!' : 'Product added successfully!');
        $('#addProductModal').modal('hide');
        this.reset();
        delete this.dataset.productId;
        
        document.querySelector('#addProductModal .modal-title').innerHTML = '<i class="fas fa-plus-circle"></i> Add New Product';
        document.getElementById('submitProduct').innerHTML = '<i class="fas fa-save"></i> Save Product';
        
        loadProducts();
        
    } catch (error) {
        console.error('Error saving product:', error);
        alert('Error saving product: ' + error.message);
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-save"></i> ' + (isUpdate ? 'Update Product' : 'Save Product');
    }
});

// Modal event handlers
$('#addProductModal').on('show.bs.modal', function (event) {
    const isAddAction = event.relatedTarget !== undefined;

    if (isAddAction) {
        const form = document.getElementById('addProductForm');
        form.reset();
        delete form.dataset.productId;

        document.querySelector('#addProductModal .modal-title').innerHTML = '<i class="fas fa-plus-circle"></i> Add New Product';
        document.getElementById('submitProduct').innerHTML = '<i class="fas fa-save"></i> Save Product';

        document.getElementById('imagePreview').innerHTML = '';
        document.getElementById('existingImages').innerHTML = '';
        document.getElementById('existingFile').innerHTML = '';
        document.getElementById('existingVideo').innerHTML = '';
        document.getElementById('existingBundleFiles').innerHTML = '';
    }
});

$('#addProductModal').on('hidden.bs.modal', function() {
    $('.modal-backdrop').remove();
    $('body').removeClass('modal-open');
    $('body').css('padding-right', '');
    document.getElementById('addProductForm').reset();
    delete document.getElementById('addProductForm').dataset.productId;
    document.querySelector('#addProductModal .modal-title').innerHTML = '<i class="fas fa-plus-circle"></i> Add New Product';
    document.getElementById('submitProduct').innerHTML = '<i class="fas fa-save"></i> Save Product';
    
    document.getElementById('imagePreview').innerHTML = '';
    
    document.getElementById('productIsExclusive').checked = false;
    document.getElementById('exclusiveTierSelect').value = '';
    document.getElementById('productIsBundle').checked = false;
    document.getElementById('grantsTierSelect').value = '';
    document.getElementById('grantsDurationDays').value = '';
});

// Initialize
loadCategories();
loadMembershipTiers();
loadProducts();
