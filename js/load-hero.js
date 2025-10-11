// Dynamic Hero Loader
// Renders slides into #hero-slides from Supabase table `hero_slides`
(function(){
  function escapeHtml(s){
    return String(s||'').replace(/[&<>"']/g, c=>({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  }
  function renderSlide(sl){
    const img = sl.image_url || 'https://via.placeholder.com/1600x600?text=Hero+Slide';
    const pre = escapeHtml(sl.pretitle||'');
    const title = escapeHtml(sl.title||'');
    const desc = escapeHtml(sl.description||'');
    const raw = (typeof sl.price_text === 'string') ? sl.price_text : '';
    let pricePrefix = '';
    let priceRest = raw;
    const m = raw.match(/^(Starting at\s+)/i);
    if (m){ pricePrefix = m[1]; priceRest = raw.slice(m[1].length); }
    const btnLabel = escapeHtml(sl.button_label||'EXPLORE COLLECTION');
    const btnUrl = sl.button_url || '#';
    const overlay = Math.max(0, Math.min(1, Number(sl.overlay_opacity ?? 0.7)));
    const overlayBg = `rgba(0,0,0,${overlay})`;
    return `
<div class="single-slider bg-img slider-item" style="background-image:url(${img});">
  <div class="container item_container d-flex align-items-center justify-content-start text-left">
    <div class="slider-content slider-animated-1" style="margin-left:0px;margin-right:0px;background:${overlayBg};padding:60px;border-radius:10px;max-width:600px;">
      ${pre ? `<h5 class="animated" style="color:#d4af37;font-size:16px;">${pre}</h5>`: ''}
      ${title ? `<h2 class="animated" style="color:#ffffff;font-size:60px;">${title}</h2>`: ''}
      ${desc ? `<p class="animated" style="color:#dddddd;font-size:16px;">${desc}</p>`: ''}
      ${(pricePrefix || priceRest) ? `<h3 class="animated" style="color:#d4af37;font-size:48px;">${pricePrefix ? `<span>${escapeHtml(pricePrefix)}</span>` : ''}${escapeHtml(priceRest)}</h3>`: ''}
      <div class="slider-btn mt-95">
        <a class="animated" href="${btnUrl}" style="font-size:13px;">${btnLabel}</a>
      </div>
    </div>
  </div>
</div>`;
  }
  async function ensureSupabase(){
    if (typeof supabase !== 'undefined' && typeof supabase.from === 'function') return true;
    // try to load config
    try{
      const s = document.createElement('script'); s.src = './js/supabase-config.js'; s.async = true;
      await new Promise((res, rej)=>{ s.onload=res; s.onerror=rej; document.head.appendChild(s); });
    }catch(_){ }
    return (typeof supabase !== 'undefined' && typeof supabase.from === 'function');
  }
  async function loadHero(){
    const container = document.getElementById('hero-slides');
    if (!container) return;
    const ok = await ensureSupabase(); if (!ok) return;
    try{
      let q = supabase
        .from('hero_slides')
        .select('*')
        .eq('is_active', true)
        .order('position', { ascending: true })
        .order('created_at', { ascending: true });
      const { data: slides, error } = await q;
      if (error) { console.warn('hero_slides error:', error.message||error); return; }
      if (!slides || !slides.length) return; // keep default static slide
      
      // Destroy any existing carousel first
      try{
        const $ = window.jQuery || window.$;
        if ($){
          const $el = $(container);
          if ($el.hasClass('owl-loaded')){
            $el.trigger('destroy.owl.carousel');
            $el.removeClass('owl-loaded owl-drag owl-carousel owl-theme');
            $el.find('.owl-stage-outer').children().unwrap();
            $el.find('.owl-stage').children().unwrap();
            $el.find('.owl-item').children().unwrap();
          }
        }
      }catch(e){ /* non-fatal */ }
      
      // Clear container and add new slides
      container.innerHTML = slides.map(renderSlide).join('');
      
      // Re-init Owl carousel
      try{
        const $ = window.jQuery || window.$;
        if ($){
          const $el = $(container);
          $el.addClass('owl-carousel');
          $el.owlCarousel({
            loop:true, nav:true, autoplay:true, autoplayTimeout:5000,
            animateOut:'fadeOut', animateIn:'fadeIn', items:1,
            navText:['<i class="ion-ios-arrow-back"></i>','<i class="ion-ios-arrow-forward"></i>']
          });
          // Make visible after initialization
          container.style.opacity = '1';
          container.style.visibility = 'visible';
        }
      }catch(e){ /* non-fatal */ }
    }catch(e){ 
      console.warn('loadHero failed:', e); 
      if (container) container.innerHTML = '<div style="text-align:center; padding:100px; color:#999;">An error occurred while loading the hero content.</div>';
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', loadHero);
  else loadHero();
})();
