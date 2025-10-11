// Admin Products helper script
// Ensures a Video Thumbnail input exists under the Product Video input
// and can be used by the inline submit handler in products.html

(function(){
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ensureVideoThumbInput);
  } else {
    ensureVideoThumbInput();
  }

  function ensureVideoThumbInput(){
    try{
      var videoInput = document.getElementById('productVideo');
      if (!videoInput) return;
      var group = closestByClass(videoInput, 'form-group') || videoInput.parentElement;
      if (!group) return;
      if (document.getElementById('productVideoThumb')) return; // already present

      var help = group.querySelector('small.form-text');
      var existingVideoDiv = document.getElementById('existingVideo');

      var wrap = document.createElement('div');
      wrap.style.marginTop = '8px';
      wrap.innerHTML = [
        '<label style="font-weight: 600;"><i class="fas fa-image"></i> Video Thumbnail (Optional)</label>',
        '<input type="file" class="form-control-file" id="productVideoThumb" accept="image/*">',
        '<small class="form-text text-muted">This image appears as the video\'s preview in product galleries.</small>'
      ].join('');

      // insert before existingVideo block if present; otherwise after help text
      if (existingVideoDiv && existingVideoDiv.parentElement === group){
        group.insertBefore(wrap, existingVideoDiv);
      } else if (help && help.parentElement === group){
        if (help.nextSibling) {
          group.insertBefore(wrap, help.nextSibling);
        } else {
          group.appendChild(wrap);
        }
      } else {
        group.appendChild(wrap);
      }
    }catch(e){
      // Non-fatal
      console.warn('ensureVideoThumbInput failed:', e);
    }
  }

  function closestByClass(el, cls){
    while (el && el !== document.body){
      if (el.classList && el.classList.contains(cls)) return el;
      el = el.parentElement;
    }
    return null;
  }
})();
