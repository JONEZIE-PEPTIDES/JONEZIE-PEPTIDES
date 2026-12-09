/* Shared, integer-cent rules. This exact file is also installed in Apps Script. */
var JoneziePricing = (function () {
  'use strict';
  var VERSION = '20261208-tiers2';
  var PACKS = { 'single vial': 'singleVialPrice', '8-kit': 'eightVialPrice',
    '8-vial kit': 'eightVialPrice', 'full 10-kit': 'tenVialPrice', '10-vial pack': 'tenVialPrice' };
  function cents(value) {
    var n = Number(String(value == null ? '' : value).replace(/[$,]/g, ''));
    if (!Number.isFinite(n) || n < 0) throw new Error('Invalid monetary amount');
    return Math.round((n + Number.EPSILON) * 100);
  }
  function money(value) { return '$' + (value / 100).toFixed(2); }
  function quantity(value) {
    var n = Number(value);
    if (!Number.isSafeInteger(n) || n < 1 || n > 10000) throw new Error('Invalid paid quantity');
    return n;
  }
  function isGift(item) { return Boolean(item.complimentary || item.isGift || item.gift || item.packKey === 'gift'); }
  function resolveItem(item, catalog, allowUnavailable) {
    if (!item || isGift(item)) return null;
    var product = (catalog.products || []).concat(catalog.merch || []).find(function (p) { return p.slug === item.slug; });
    if (!product || product.hideUntilNewImage) throw new Error('Product is no longer available: ' + String(item.slug || 'unknown'));
    var option = (product.options || []).find(function (o) { return o.code === item.code; });
    var packKey = item.packKey || PACKS[String(item.packLabel || '').toLowerCase()];
    var merchandise = product.category === 'Merch' && /^MERCH_/.test(String(item.code));
    var priceKey = merchandise ? 'singleVialPrice' : packKey;
    if (!option || !['singleVialPrice', 'eightVialPrice', 'tenVialPrice'].includes(priceKey) || !option[priceKey]) {
      throw new Error('Product option is no longer available: ' + String(item.code || 'unknown'));
    }
    var status = String(option.inventoryStatus || 'in_stock').toLowerCase();
    if (!allowUnavailable && ['sold_out', 'discontinued', 'hidden', 'test', 'gift', 'complimentary'].includes(status)) throw new Error('Product option is unavailable: ' + option.code);
    var regularCents = cents(option[priceKey]);
    if (!regularCents) throw new Error('Missing catalog price');
    return Object.assign({}, item, {
      name: product.name, code: option.code, mgOption: option.mgOption, packKey: packKey,
      packLabel: merchandise ? 'Merch' : ({singleVialPrice:'Single Vial',eightVialPrice:'8-Kit',tenVialPrice:'Full 10-Kit'})[packKey],
      image: product.image, inventoryStatus: status, quantity: quantity(item.quantity),
      unitPrice: regularCents / 100, unitPriceDisplay: money(regularCents), regularCents: regularCents,
      // Preserve the existing merchandise eligibility; a kit still counts once.
      eligible: product.automaticDiscountEligible !== false && option.automaticDiscountEligible !== false,
      researchProduct: !merchandise && product.category !== 'Support',
      backorderNote: option.backorderNote || product.backorderNote || ''
    });
  }
  function codeEligible(item, promo) {
    if (!promo || !promo.isValid) return false;
    if (!promo.eligibleVariants) return true;
    return (promo.eligibleVariants[String(item.slug).toLowerCase()] || []).includes(String(item.mgOption).toLowerCase())
      && (promo.eligiblePackKeys || []).includes(item.packKey);
  }
  function saleCents(regularCents, bps) { return Math.round(regularCents * (10000 - bps) / 10000); }
  function quote(cart, catalog, promo) {
    var lines = (cart || []).map(function (item) { return resolveItem(item, catalog); }).filter(Boolean);
    var eligibleCount = lines.reduce(function (sum, item) { return sum + (item.eligible && item.slug !== 'bac-water' ? item.quantity : 0); }, 0);
    var automaticBps = eligibleCount >= 3 ? 4000 : 2500;
    var codeBps = promo && promo.isValid ? Math.round(Number(promo.rate || 0) * 10000) : 0;
    if (codeBps < 0 || codeBps > 10000) throw new Error('Invalid discount');
    var automaticDiscount = 0, codeDiscount = 0, subtotal = 0;
    lines.forEach(function (item) {
      subtotal += item.regularCents * item.quantity;
      if (item.eligible) automaticDiscount += (item.regularCents - saleCents(item.regularCents, automaticBps)) * item.quantity;
      if (codeEligible(item, promo)) codeDiscount += (item.regularCents - saleCents(item.regularCents, codeBps)) * item.quantity;
    });
    // Compare whole offers once. Never stack percentage discounts.
    var codeWins = codeDiscount > automaticDiscount;
    lines = lines.map(function (item) {
      var bps = codeWins ? (codeEligible(item, promo) ? codeBps : 0) : (item.eligible ? automaticBps : 0);
      var currentCents = saleCents(item.regularCents, bps);
      return Object.assign({}, item, { discountBps: bps, currentCents: currentCents, lineCents: currentCents * item.quantity });
    });
    var discount = codeWins ? codeDiscount : automaticDiscount;
    var message = eligibleCount >= 3 ? '40% savings applied.' : eligibleCount ?
      '25% savings applied. Add ' + (3 - eligibleCount) + ' more eligible item' + (eligibleCount === 1 ? 's' : '') + ' for 40% off.' : '';
    if (!eligibleCount && lines.some(function (item) { return item.eligible; })) message = '25% savings applied. BAC Water does not count toward the 3-item threshold.';
    if (codeWins) message = Math.round(codeBps / 100) + '% savings applied with ' + promo.code + '.';
    return { version: VERSION, lines: lines, eligibleCount: eligibleCount, automaticBps: automaticBps,
      codeWins: codeWins, discountBps: codeWins ? codeBps : automaticBps, discountLabel: codeWins ? promo.code : 'Automatic savings',
      subtotalCents: subtotal, discountCents: discount, merchandiseCents: subtotal - discount, message: message };
  }
  function displayPrice(item, catalog, cart, promo) {
    var resolved = resolveItem(Object.assign({quantity:1}, item), catalog, true);
    var q = quote(cart || [], catalog, promo);
    var codeBps = codeEligible(resolved, promo) ? Math.round(promo.rate * 10000) : 0;
    var automaticBps = resolved.eligible ? q.automaticBps : 0;
    var bps = q.lines.length ? (q.codeWins ? codeBps : automaticBps) : Math.max(codeBps,automaticBps);
    var currentCents = saleCents(resolved.regularCents, bps);
    var support = bps === 4000 && resolved.eligible ? '40% savings applied' : '';
    if (resolved.eligible && q.eligibleCount < 3 && bps < 4000) support = money(saleCents(resolved.regularCents, 4000)) + ' each when you mix & match 3+ eligible items.';
    return { regularCents: resolved.regularCents, currentCents: currentCents, bps: bps, support: support };
  }
  function bacOffer(cart, catalog, promo) {
    var lines = quote(cart, catalog, promo).lines;
    if (!lines.length || lines.some(function (i) { return i.slug === 'bac-water'; })) return null;
    if (!lines.some(function (i) { return i.researchProduct; })) return null;
    var product = (catalog.products || []).find(function (p) { return p.slug === 'bac-water'; });
    var option = product && product.options.find(function (o) { return /10\s*ml/i.test(o.mgOption) && String(o.inventoryStatus || 'in_stock') === 'in_stock' && cents(o.singleVialPrice) > 0; });
    if (!option) return null;
    var item = resolveItem({slug:product.slug,code:option.code,packKey:'singleVialPrice',quantity:1},catalog);
    var after = quote(lines.concat([item]), catalog, promo);
    return { item: item, priceCents: after.lines[after.lines.length - 1].currentCents };
  }
  return { VERSION:VERSION, cents:cents, money:money, saleCents:saleCents, resolveItem:resolveItem,
    quote:quote, displayPrice:displayPrice, bacOffer:bacOffer, isGift:isGift };
})();
if (typeof module === 'object' && module.exports) module.exports = JoneziePricing;
if (typeof window !== 'undefined') window.JONEZIE_PRICING = JoneziePricing;
