// Account Dashboard logic: Purchases, Downloads, Wishlist
(async function initAccount(){
  try{
    if(typeof supabase === 'undefined'){ console.error('Supabase not loaded'); return; }
    const user = await EmbropAuth.getCurrentUser();
    if(!user){
      document.querySelector('.container-acc').innerHTML = '<div class="acc-card">Please <a href="index.html">login</a> to view your account.</div>';
      return;
    }
    document.getElementById('userEmail').textContent = user.email;

    // Tabs helpers
    function setActiveTab(tab){
      const t = (tab==='wishlist'||tab==='purchases') ? tab : 'purchases';
      document.querySelectorAll('.tab-btn').forEach(b=>{
        b.classList.toggle('active', b.dataset.tab===t);
      });
      document.getElementById('tab-purchases').style.display = (t==='purchases')?'block':'none';
      document.getElementById('tab-wishlist').style.display = (t==='wishlist')?'block':'none';
    }
    document.querySelectorAll('.tab-btn').forEach(btn=>{
      btn.addEventListener('click',()=> setActiveTab(btn.dataset.tab));
    });
    // Deep link: ?tab=downloads / ?tab=purchases / ?tab=wishlist
    const qsTab = new URLSearchParams(window.location.search).get('tab');
    setActiveTab(qsTab||'purchases');

    // Purchases
    const orders = await EmbropDownloads.getUserPurchases();
    const purch = document.getElementById('purchasesList');
    if(!orders || !orders.length){
      purch.innerHTML = '<div class="muted">No purchases yet.</div>';
    }else{
      purch.innerHTML = orders.map(o=>{
        const items = (o.order_items||[]).slice(0,3).map(oi=>{
          const img = oi.products?.product_images?.find(x=>x.is_thumbnail)?.image_url || oi.products?.product_images?.[0]?.image_url || 'https://via.placeholder.com/120';
          return `<div class="mini"><img src="${img}"><div><div class="t">${oi.products?.title||''}</div><div class="p">Qty ${oi.quantity} · $${Number(oi.price).toFixed(2)}</div></div></div>`;
        }).join('');
        const showDl = (String(o.status).toLowerCase()==='paid' || String(o.status).toLowerCase()==='completed');
        return `
          <div class="order">
            <h5>Order ${o.id.substring(0,8)} · $${Number(o.total_amount||0).toFixed(2)}</h5>
            <div class="small">${new Date(o.created_at).toLocaleString()} · Status: ${o.status}</div>
            <div style="margin-top:8px;display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px;">${items}</div>
            <div style="margin-top:10px;">
              ${showDl ? `<a href="order-success.html?orderId=${o.id}" style="border:1px solid #444;color:#ddd;padding:8px 12px;border-radius:8px;text-decoration:none;">Download Files</a>` : ''}
            </div>
          </div>`;
      }).join('');
    }

    // Downloads tab removed per request

    // Wishlist
    const wishlist = await EmbropWishlist.list();
    const wgrid = document.getElementById('wishlistGrid');
    if(!wishlist || !wishlist.length){
      wgrid.innerHTML = '<div class="muted">Your wishlist is empty.</div>';
    }else{
      wgrid.innerHTML = wishlist.map(p=>{
        const thumb = p.product_images?.find(x=>x.is_thumbnail)?.image_url || p.product_images?.[0]?.image_url || 'https://via.placeholder.com/400x400?text=No+Image';
        return `
          <div class="etsy-card">
            <a class="etsy-thumb-box" href="product-new.html?slug=${p.slug}">
              <div class="etsy-thumb">
                <img src="${thumb}" alt="${p.title}">
              </div>
            </a>
            <div class="etsy-card-body">
              <div class="etsy-title"><a href="product-new.html?slug=${p.slug}">${p.title}</a></div>
              <div class="etsy-price"><span class="now">$${Number(p.discount_price||p.price||0).toFixed(2)}</span></div>
            </div>
          </div>`;
      }).join('');
    }
  }catch(e){
    console.error('Account dashboard error', e);
    const c = document.querySelector('.container-acc');
    if(c) c.innerHTML += `<div class="acc-card" style="color:#f55;">${e.message||e}</div>`;
  }
})();
