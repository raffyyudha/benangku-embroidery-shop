// Simple currency switcher (USD / EUR)
// Usage: EmbropCurrency.set('USD'|'EUR'); EmbropCurrency.apply();
(function(){
  const KEY='embrop_currency';
  const RATE_USD_TO_EUR = 0.92; // static rate; adjust as needed
  function format(amount, cur){
    const n = Number(amount||0);
    if (cur==='EUR') return `€${n*RATE_USD_TO_EUR>=0? (n*RATE_USD_TO_EUR).toFixed(2):'0.00'}`;
    return `$${n.toFixed(2)}`; // USD default
  }
  const api = {
    current: (localStorage.getItem(KEY) || 'USD'),
    rate: RATE_USD_TO_EUR,
    set(c){ c = (c==='EUR')?'EUR':'USD'; this.current=c; try{ localStorage.setItem(KEY,c);}catch(_){ }
      this.apply();
      if (typeof window.onCurrencyChange==='function') window.onCurrencyChange(c);
    },
    apply(){
      try{
        document.querySelectorAll('.money-amount[data-usd]').forEach(el=>{
          const usd = Number(el.getAttribute('data-usd')||'0');
          el.textContent = format(usd, this.current);
        });
        const curEls = document.querySelectorAll('.current-currency');
        curEls.forEach(el=> el.textContent = this.current);
      }catch(_){ }
    },
    format(amountUSD){ return format(Number(amountUSD||0), this.current); }
  };
  window.EmbropCurrency = api;
  // Auto-apply on DOM ready
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded', ()=>api.apply());
  else api.apply();
})();
