(() => {
  const rules = window.JONEZIE_PRICING;
  const CODE_KEY = 'jonezie_promo_code';
  const partners = new Map();
  const normalize = value => String(value || '').trim().toUpperCase();
  function getCode() {
    try { const value = normalize(localStorage.getItem(CODE_KEY)); return value === 'VIXEN' ? '' : value; } catch { return ''; }
  }
  function saveCode(code) {
    const value = normalize(code);
    try { if (!value || value === 'VIXEN') localStorage.removeItem(CODE_KEY); else localStorage.setItem(CODE_KEY,value); } catch {}
    window.dispatchEvent(new CustomEvent('jonezie:pricing-updated'));
  }
  // Discard only retired promotion selections. Never erase a saved cart or historical receipt.
  try {
    const storedCart=JSON.parse(localStorage.getItem('jonezie_cart') || '[]');
    if(Array.isArray(storedCart)) {
      let changed=false;
      for(const item of storedCart) if(item && typeof item==='object') for(const field of ['promoCode','coupon','discountCode']) if(normalize(item[field])==='VIXEN') {delete item[field];changed=true;}
      if(changed) localStorage.setItem('jonezie_cart',JSON.stringify(storedCart));
    }
    ['jonezie_promo_code','jonezie_active_promo','jonezie_promo','jonezie_discount_code'].forEach(key => {
      const value = localStorage.getItem(key);
      if (value && /^(?:"?VIXEN"?|\{[^}]*"code"\s*:\s*"VIXEN"[^}]*\})$/i.test(value.trim())) localStorage.removeItem(key);
    });
  } catch {}
  function promo(code = getCode()) {
    code = normalize(code);
    if (partners.has(code)) return {code, rate:.30, partnerCode:true, refCode:partners.get(code),isValid:true};
    const def = window.JONEZIE_PROMO_CODES?.[code];
    let valid = !!def && def.active !== false;
    const now = Date.now();
    if (def?.startsAt) valid = valid && now >= Date.parse(def.startsAt);
    if (def?.endsAt) valid = valid && now < Date.parse(def.endsAt);
    if (def?.durationHours) valid = valid && now >= Date.parse(def.enabledAt) && now < Date.parse(def.enabledAt) + def.durationHours * 3600000;
    return { ...def, code, isValid:valid, rate:valid ? Number(def.rate) : 0 };
  }
  function catalog() { return {...window.JONEZIE_CATALOG,merch:window.JONEZIE_MERCH_PRICING || []}; }
  function cart() {
    try { const stored = JSON.parse(localStorage.getItem('jonezie_cart') || '[]'); return Array.isArray(stored) ? stored.filter(item => { try { return !!rules.resolveItem(item,catalog()); } catch { return false; } }) : []; } catch { return []; }
  }
  function quote(items = cart(), offer = promo()) { return rules.quote(items,catalog(),offer); }
  function markup(item, {support=true,quantity=1,items=cart()}={}) {
    const price = rules.displayPrice(item,catalog(),items,promo());
    return formatPrice(price, quantity, support);
  }
  // Isolated preview prices. The cart is always validated with the original catalog.
  // Only a string escapes this scope. No order eligibility or saved item changes.
  function previewMarkup(item, {support=true}={}) {
    const data = catalog();
    const product = data.products.find(p => p.slug === item.slug);
    if (!product?.hideUntilNewImage || !window.jonezieCanPreview?.(product)) return '';
    const option = product.options.find(o => o.code === item.code);
    if (!option?.[item.packKey]) return '';
    const row = {slug: product.slug, category: product.category, name: product.name,
      automaticDiscountEligible: product.automaticDiscountEligible, options: [option]};
    const displayData = {...data, products: data.products.map(p => p === product ? row : p)};
    const price = rules.displayPrice(item, displayData, cart(), promo());
    return formatPrice(price, 1, support);
  }
  function formatPrice(price, quantity, support) {
    const original = rules.money(price.regularCents * quantity), current = rules.money(price.currentCents * quantity);
    if (!price.bps) return `<span class="tier-pricing"><strong class="tier-current" aria-label="Current price ${current}">${current}</strong></span>`;
    return `<div class="tier-pricing"><div class="tier-price-row"><s class="tier-original" aria-label="Original price ${original}">${original}</s><span class="tier-current-group"><strong class="tier-current" aria-label="Current price ${current}">${current}</strong><span class="tier-discount">${Math.round(price.bps / 100)}% off</span></span></div>${support && price.support ? `<p class="tier-support">${price.support.replace(/&/g,'&amp;')}</p>`:''}</div>`;
  }
  window.JONEZIE_STOREFRONT = { rules,catalog,cart,quote,promo,getCode,saveCode,markup,previewMarkup,partners };
  fetch('affiliate-codes.json?v=20261208',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(data=>{
    for(const entry of data.activeCodes || []) if (/^[A-Z0-9_-]{4,32}$/.test(entry.code) && /^[A-Za-z0-9_-]{4,128}$/.test(entry.refCode)) partners.set(entry.code,entry.refCode);
    window.dispatchEvent(new CustomEvent('jonezie:pricing-updated'));
  }).catch(()=>{});
  window.addEventListener('storage', event => { if(['jonezie_cart',CODE_KEY].includes(event.key)) window.dispatchEvent(new CustomEvent('jonezie:pricing-updated')); });
})();
