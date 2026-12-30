const menuToggle = document.querySelector('.menu-toggle');
const siteNav = document.querySelector('.site-nav');
const catalogData = window.JONEZIE_CATALOG || null;
const contentData = window.JONEZIE_PRODUCT_CONTENT || null;
const siteLibrary = window.JONEZIE_SITE_LIBRARY || null;
const CART_KEY = 'jonezie_cart';
const PRODUCT_FALLBACK_IMAGE = 'product-placeholder.svg';
const IMAGE_ASSET_VERSION = '20260409e';

if (menuToggle && siteNav && !menuToggle.dataset.menuBound) {
  menuToggle.dataset.menuBound = 'true';
  menuToggle.addEventListener('click', () => {
    const isOpen = siteNav.classList.toggle('is-open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });

  siteNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      siteNav.classList.remove('is-open');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

const browsingHeader = document.querySelector('.site-header-home-sticky');
let browsingHeaderScrollAnchor = window.scrollY;
function updateBrowsingHeaderVisibility() {
  if (!browsingHeader) return;
  const scrollY = window.scrollY;
  if (window.innerWidth > 860 || scrollY < 180 || siteNav?.classList.contains('is-open')) {
    browsingHeader.classList.remove('header-scrolled-away');
    browsingHeaderScrollAnchor = scrollY;
    return;
  }
  if (Math.abs(scrollY - browsingHeaderScrollAnchor) < 14) return;
  browsingHeader.classList.toggle('header-scrolled-away', scrollY > browsingHeaderScrollAnchor);
  browsingHeaderScrollAnchor = scrollY;
}
menuToggle?.addEventListener('click', () => browsingHeader?.classList.remove('header-scrolled-away'));
browsingHeader?.addEventListener('focusin', () => browsingHeader.classList.remove('header-scrolled-away'));
window.addEventListener('scroll', updateBrowsingHeaderVisibility, { passive: true });
window.addEventListener('resize', updateBrowsingHeaderVisibility);
updateBrowsingHeaderVisibility();

function initBrandMenus() {
  const menus = document.querySelectorAll('[data-brand-menu]');
  if (!menus.length) return;

  const closeMenu = (menu) => {
    const trigger = menu.querySelector('.brand-menu-trigger');
    const panel = menu.querySelector('.brand-menu-panel');
    if (!trigger || !panel) return;
    trigger.setAttribute('aria-expanded', 'false');
    panel.hidden = true;
  };

  menus.forEach((menu) => {
    const trigger = menu.querySelector('.brand-menu-trigger');
    const panel = menu.querySelector('.brand-menu-panel');
    if (!trigger || !panel || trigger.dataset.menuBound) return;
    trigger.dataset.menuBound = 'true';

    trigger.addEventListener('click', () => {
      const isOpen = trigger.getAttribute('aria-expanded') === 'true';
      menus.forEach((candidate) => closeMenu(candidate));
      if (!isOpen) {
        trigger.setAttribute('aria-expanded', 'true');
        panel.hidden = false;
      }
    });

    panel.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => closeMenu(menu));
    });
  });

  document.addEventListener('click', (event) => {
    menus.forEach((menu) => {
      if (!menu.contains(event.target)) closeMenu(menu);
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    menus.forEach((menu) => closeMenu(menu));
  });
}

initBrandMenus();

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getAccent(category) {
  if (['Metabolic', 'Cellular', 'Growth'].includes(category)) return 'accent-cyan';
  if (['Aesthetics', 'Performance'].includes(category)) return 'accent-pink';
  return 'accent-cyan';
}

function getProductUrl(slug) {
  return siteLibrary?.getProductUrl ? siteLibrary.getProductUrl(slug) : `products/${encodeURIComponent(slug)}.html`;
}

function withFallbackImage(path) {
  return escapeHtml((path || '').replace('../', ''));
}

function getImageSrc(path) {
  const sanitized = withFallbackImage(path).trim();
  const fallback = `${PRODUCT_FALLBACK_IMAGE}?v=${IMAGE_ASSET_VERSION}`;
  if (!sanitized) return fallback;
  if (sanitized.includes('?')) return sanitized;
  return `${sanitized}?v=${IMAGE_ASSET_VERSION}`;
}

function renderStrengthChips(options) {
  const limit = 4;
  const strengthList = (options || [])
    .map((option) => {
      const strength = escapeHtml(option.mgOption);
      if (!strength) return '';
      const isBackorder = String(option.inventoryStatus || '').toLowerCase() === 'backorder';
      return `<span${isBackorder ? ' class="backorder-chip"' : ''}>${strength}${isBackorder ? ' (Backorder)' : ''}</span>`;
    })
    .filter(Boolean);

  const visible = strengthList.slice(0, limit);
  if (strengthList.length > limit) {
    visible.push(`<span class="more-chip">+${strengthList.length - limit}</span>`);
  }

  return visible.join('');
}

function getProductContent(product) {
  return contentData?.products?.[product.slug] || null;
}

function getProductDisplaySummary(product, productContent) {
  if (window.JONEZIE_SITE_LIBRARY?.getProductDisplaySummary) {
    return window.JONEZIE_SITE_LIBRARY.getProductDisplaySummary(product, productContent);
  }
  return productContent?.shortDescription || product.description || '';
}

function getCardSummary(product, productContent) {
  const description = getProductDisplaySummary(product, productContent).trim();
  const firstSentence = description.match(/^.*?[.!?](?=\s|$)/);
  return firstSentence ? firstSentence[0] : description;
}

function getCardTitle(product) {
  if (product.slug === 'retatrutide') return 'GLP-3 (RT)';
  return window.JONEZIE_SITE_LIBRARY?.getProductDisplayName?.(product) || product.name;
}

function getCardStockLabel(product) {
  const statuses = (product.options || []).map((option) => String(option.inventoryStatus || 'in_stock').toLowerCase());
  if (statuses.length && statuses.every((status) => status === 'sold_out')) return 'Sold out';
  if (statuses.includes('in_stock')) return 'In stock';
  if (statuses.includes('backorder')) return 'Backorder';
  return 'Check availability';
}

function getLowestOfferedPrice(product) {
  const candidates = [];
  (product.options || []).forEach((option) => {
    const status = String(option.inventoryStatus || '').toLowerCase();
    if (['sold_out', 'discontinued', 'hidden', 'test', 'gift', 'complimentary'].includes(status)) return;

    ['singleVialPrice', 'eightVialPrice', 'tenVialPrice'].forEach((field) => {
      const numeric = parsePrice(option[field]);
      if (numeric > 0) candidates.push({ numeric, display: option[field] });
    });
  });

  if (!candidates.length) return product.startingPriceSingle || '';
  candidates.sort((a, b) => a.numeric - b.numeric);
  return candidates[0].display;
}

let cardPromoSource;

function normalizeCardPromo(promo) {
  const code = String(promo?.code || '').trim();
  const rate = Number(promo?.rate || 0);
  if (!code || !Number.isFinite(rate) || rate <= 0) return null;
  return { code, rate, auto: Boolean(promo?.auto) };
}

function getActiveCardPromo() {
  if (cardPromoSource !== undefined) return cardPromoSource;
  return normalizeCardPromo(window.JONEZIE_PROMO?.getActivePromo?.());
}

function formatDiscountedPrice(price, rate) {
  const numeric = parsePrice(price);
  if (!numeric || !Number.isFinite(rate) || rate <= 0) return '';
  return `$${(numeric * (1 - rate)).toFixed(2)}`;
}

function renderCardPricing(product, selectedPrice, selection) {
  const chosen = selection || getFeaturedQuickAdd(product);
  if (!chosen) return '<span class="catalog-price-rule">View all pricing</span>';
  return window.JONEZIE_STOREFRONT.markup({slug:product.slug, code:chosen.option.code, packKey:chosen.pack.key, quantity:1});
}

function getFeaturedQuickAdd(product) {
  for (const option of product.options || []) {
    if (String(option.inventoryStatus || 'in_stock').toLowerCase() !== 'in_stock') continue;
    const packs = [
      { key: 'singleVialPrice', label: 'Single Vial', price: option.singleVialPrice },
      { key: 'eightVialPrice', label: '8-Kit', price: option.eightVialPrice },
      { key: 'tenVialPrice', label: 'Full 10-Kit', price: option.tenVialPrice }
    ];
    const pack = packs.find((candidate) => parsePrice(candidate.price) > 0);
    if (pack) return { option, pack };
  }
  return null;
}

function getCatalogCardSelection(product, strength, stock, format) {
  const matchingOptions = (product.options || []).filter((candidate) =>
    (!strength || candidate.mgOption === strength) &&
    (!stock || String(candidate.inventoryStatus || 'in_stock').toLowerCase() === stock) &&
    (!format || parsePrice(candidate[format]) > 0));
  const option = matchingOptions.find((candidate) => String(candidate.inventoryStatus || 'in_stock').toLowerCase() === 'in_stock') || matchingOptions[0];
  if (!option) return null;
  const packs = [
    { key: 'singleVialPrice', label: 'Single Vial', price: option.singleVialPrice },
    { key: 'eightVialPrice', label: '8-Kit', price: option.eightVialPrice },
    { key: 'tenVialPrice', label: 'Full 10-Kit', price: option.tenVialPrice }
  ];
  const pack = packs.find((candidate) => (!format || candidate.key === format) && parsePrice(candidate.price) > 0);
  return pack ? { option, pack } : null;
}

// Retain the selected variant when the shared cart or pricing layer refreshes.
const cardChoices = new Map();

function renderShopCard(product, selectionOverride) {
  const format = document.querySelector('[data-catalog-format]')?.value || '';
  const stock = document.querySelector('[data-catalog-stock]')?.value || '';
  const strength = document.querySelector('[data-catalog-strength]')?.value || '';
  const choices = product.options.filter(option =>
    (!stock || (option.inventoryStatus || 'in_stock') === stock) &&
    (!strength || option.mgOption === strength) &&
    (!format || parsePrice(option[format]) > 0));
  // When all strengths are sold out, lead with an exact image if one exists.
  const fallback = choices.every(o => o.inventoryStatus === 'sold_out')
    ? choices.find(o => window.jonezieStudioPhoto?.(o)) : null;
  const chosen = choices.find(o => o.code === cardChoices.get(product.slug)) || fallback;
  const selection = (chosen && getCatalogCardSelection(product, chosen.mgOption, stock, format)) ||
    selectionOverride || getFeaturedQuickAdd(product) || getCatalogCardSelection(product, strength, stock, format);
  const option = selection?.option || choices[0];
  const status = option?.inventoryStatus || 'in_stock';
  const preview = Boolean(product.hideUntilNewImage);
  const view = window.jonezieVialView?.(product.slug, option);
  const canAdd = !preview && selection && status === 'in_stock';
  const stockLabel = option?.availabilityPending ? 'Unavailable' : preview ? 'Preview only' : canAdd ? 'In stock' : status === 'backorder' ? 'Backorder' : 'Sold out';
  const title = escapeHtml(getCardTitle(product));
  const photo = window.jonezieStudioPhoto?.(option);
  const imageSrc = getImageSrc(photo || product.cardImage || product.image);
  const productUrl = getProductUrl(product.slug);
  const variantUrl = selection ? productUrl + '?variant=' + encodeURIComponent(option.code) +
    '&amp;pack=' + encodeURIComponent(selection.pack.key) : productUrl;
  const price = !selection ? '' : preview
    ? window.JONEZIE_STOREFRONT.previewMarkup({slug:product.slug, code:option.code, packKey:selection.pack.key})
    : renderCardPricing(product, selection.pack.price, selection);
  const formatText = selection?.pack.label || 'Single Vial';
  const picker = choices.length > 1
    ? `<label class="card-choice"><span>Strength</span>
         <select data-card-choice="${escapeHtml(product.slug)}" aria-label="${title} strength">
           ${choices.map(o => `<option value="${escapeHtml(o.code)}"${o === option ? ' selected' : ''}>${escapeHtml(o.mgOption)}</option>`).join('')}
         </select>
       </label>`
    : `<p class="card-choice">${escapeHtml(option?.mgOption)} · ${formatText}</p>`;
  return `<article class="product-card featured-shop-card studio-card" data-updated-label="${Boolean(product.hasUpdatedLabel)}">
    <a class="featured-card-image" data-product-slug="${product.slug}" href="${variantUrl}" aria-label="View ${title} options">
      <div class="product-card-media">
        <img src="${imageSrc}" width="768" height="768" alt="${escapeHtml(view?.caption || product.name)}${view?.pending ? ' · Image pending' : ''}"
          loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${getImageSrc(PRODUCT_FALLBACK_IMAGE)}'">
        ${!photo && product.options.length > 1 ? '<span class="sample-photo">Representative image</span>' : ''}
      </div>
    </a>
    <div class="product-copy">
      <a class="featured-card-name" data-product-slug="${product.slug}" href="${variantUrl}">
        <h3>${title}</h3>
        ${canAdd ? '<span class="card-details-link">View details <span aria-hidden="true">→</span></span>' : ''}
      </a>
      ${picker}
      <div class="card-quote" aria-live="polite">
        <div>${price}</div><span class="stock-note${canAdd ? ' is-in-stock' : ''}">${stockLabel}</span>
      </div>
      <div class="featured-card-actions">
        ${canAdd ? `<button type="button" data-featured-add="${product.slug}" data-option-code="${escapeHtml(option.code)}"
          data-pack-key="${selection.pack.key}" aria-label="Add ${title}, ${escapeHtml(option.mgOption)}, ${formatText}, to cart">Add to cart${formatText === 'Single Vial' ? '' : ' · ' + formatText}</button>`
        : `<a data-product-slug="${product.slug}" href="${variantUrl}">${status === 'backorder' ? 'View backorder details' : 'View details'} →</a>`}
      </div>
    </div>
  </article>`;
}

function defaultCardOrder(list) {
  const order = ['retatrutide','tirzepatide','semaglutide'];
  const head = order.map(slug => list.find(item => item.slug === slug)).filter(Boolean);
  const rest = list.filter(item => !order.includes(item.slug));
  const mt1 = rest.find(item => item.slug === 'mt-1'), mt2 = rest.find(item => item.slug === 'mt-2');
  if (mt1 && mt2) {
    const at = Math.min(rest.indexOf(mt1),rest.indexOf(mt2));
    const others = rest.filter(item => item !== mt1 && item !== mt2);
    others.splice(at,0,mt1,mt2);
    return head.concat(others);
  }
  return head.concat(rest);
}

function renderFeatured() {
  const grid = document.querySelector('[data-featured-grid]');
  if (!grid || !catalogData) return;
  const lead = ['bac-water', 'cjc-1295-without-dac', 'retatrutide', 'eloralintide'];
  const rank = p => lead.includes(p.slug) ? lead.indexOf(p.slug) : lead.length;
  grid.innerHTML = defaultCardOrder((catalogData.featured || []).filter(product => product && !product.hideUntilNewImage)
    .concat((catalogData.products || []).filter(p => p.hideUntilNewImage && window.jonezieCanPreview?.(p)))
    .sort((a,b) => rank(a) - rank(b)))
    .map((product) => renderShopCard(product)).join('');
}

function bindShopCardQuickAdds(grid) {
  if (!grid) return;
  grid.addEventListener('change', event => {
    const select = event.target.closest('[data-card-choice]');
    if (!select) return;
    const slug = select.dataset.cardChoice;
    const product = [...(catalogData.featured || []), ...(catalogData.products || [])].find(item => item.slug === slug);
    if (!product) return;
    cardChoices.set(slug, select.value);
    const card = select.closest('.studio-card');
    const template = document.createElement('template');
    template.innerHTML = renderShopCard(product);
    const next = template.content.firstElementChild;
    card.replaceWith(next);
    bindProductClickTracking(next);
    next.querySelector('select')?.focus({preventScroll: true});
  });
  grid.addEventListener('click', (event) => {
    const button = event.target.closest('[data-featured-add]');
    if (!button || !grid.contains(button)) return;
    const product = [...(catalogData?.featured || []), ...(catalogData?.products || [])]
      .find((item) => item.slug === button.dataset.featuredAdd);
    const selectedOption = product?.options?.find((candidate) => String(candidate.code) === button.dataset.optionCode);
    const selection = product && selectedOption && getCatalogCardSelection(product, selectedOption.mgOption, 'in_stock', button.dataset.packKey);
    if (!selection) return;
    const { option, pack } = selection;
    const item = {
      slug: product.slug,
      name: product.name,
      code: option.code,
      mgOption: option.mgOption,
      packKey: pack.key,
      packLabel: pack.label,
      unitPrice: parsePrice(pack.price),
      unitPriceDisplay: pack.price,
      quantity: 1,
      image: window.jonezieStudioPhoto?.(option) || product.image,
      inventoryStatus: 'in_stock',
      backorderNote: ''
    };
    addItemToCart(item);
    window.JONEZIE_ANALYTICS?.addToCart(item);
    const current = grid.querySelector(`[data-featured-add="${CSS.escape(product.slug)}"]`);
    if (current) {
      const text = current.textContent;
      current.textContent = 'Added to cart ✓';
      current.focus({preventScroll: true});
      window.setTimeout(() => { if (current.isConnected) current.textContent = text; }, 1400);
    }
  });
}

function renderCatalog() {
  const grid = document.querySelector('[data-catalog-grid]');
  if (!grid || !catalogData) return;
  const search = document.querySelector('[data-catalog-search]')?.value.trim().toLowerCase() || '';
  const strength = document.querySelector('[data-catalog-strength]')?.value || '';
  const stock = document.querySelector('[data-catalog-stock]')?.value || '';
  const format = document.querySelector('[data-catalog-format]')?.value || '';
  const products = [...(catalogData.products || [])]
    .filter((product) => {
      if (product.hideUntilNewImage && (stock || !window.jonezieCanPreview?.(product))) return false;
      const options = product.options || [];
      const searchTerms = [getCardTitle(product), product.name, product.sourceName, product.slug, ...(product.searchAliases || []), ...options.map((option) => option.mgOption)]
        .filter(Boolean).join(' ').toLowerCase();
      if (search && !searchTerms.includes(search)) return false;
      if (!options.some((option) =>
        (!strength || option.mgOption === strength) &&
        (!stock || String(option.inventoryStatus || 'in_stock').toLowerCase() === stock) &&
        (!format || parsePrice(option[format]) > 0))) return false;
      return true;
    })
    .sort((a, b) => getCardTitle(a).localeCompare(getCardTitle(b)));
  const resultCount = document.querySelector('[data-catalog-result-count]');
  if (resultCount) resultCount.textContent = `${products.length} ${products.length === 1 ? 'product' : 'products'} found`;
  if (!products.length) {
    grid.innerHTML = '<div class="catalog-empty"><h2>No products found</h2><p>Try a different name, strength, or filter.</p></div>';
    return;
  }
  const cards = search || strength || stock || format ? products : defaultCardOrder(products);
  grid.innerHTML = cards.map((product) =>
    renderShopCard(product, getCatalogCardSelection(product, strength, stock, format))).join('');
}

function initCatalogControls() {
  const strengthSelect = document.querySelector('[data-catalog-strength]');
  if (!strengthSelect || !catalogData) return;
  const strengths = [...new Set((catalogData.products || []).filter((product) => !product.hideUntilNewImage || window.jonezieCanPreview?.(product)).flatMap((product) =>
    (product.options || []).map((option) => option.mgOption).filter(Boolean)))];
  strengths.sort((a, b) => (parsePrice(a) || 0) - (parsePrice(b) || 0) || a.localeCompare(b));
  strengthSelect.insertAdjacentHTML('beforeend', strengths.map((value) => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join(''));
  document.querySelectorAll('[data-catalog-search], [data-catalog-strength], [data-catalog-stock], [data-catalog-format]')
    .forEach((control) => control.addEventListener(control.tagName === 'INPUT' ? 'input' : 'change', () => {
      ensureCatalogRendered();
      renderCatalog();
      bindProductClickTracking(document.querySelector('[data-catalog-grid]'));
    }));
  document.querySelector('[data-catalog-clear]')?.addEventListener('click', () => {
    document.querySelectorAll('[data-catalog-search], [data-catalog-strength], [data-catalog-stock], [data-catalog-format]')
      .forEach((control) => { control.value = ''; });
    renderCatalog();
    bindProductClickTracking(document.querySelector('[data-catalog-grid]'));
  });
}

let hasRenderedCatalog = false;

function ensureCatalogRendered() {
  if (hasRenderedCatalog) return;
  renderCatalog();
  bindProductClickTracking(document.querySelector('[data-catalog-grid]'));
  hasRenderedCatalog = true;
}

function refreshProductCardPricing() {
  renderFeatured();
  bindProductClickTracking(document.querySelector('[data-featured-grid]'));
  if (!hasRenderedCatalog) return;
  renderCatalog();
  bindProductClickTracking(document.querySelector('[data-catalog-grid]'));
}

function handlePromoUpdated(event) {
  cardPromoSource = normalizeCardPromo(event.detail);
  refreshProductCardPricing();
}

function renderCounts() {
  if (!catalogData) return;
  const visibleProducts = (catalogData.products || []).filter((product) => !product.hideUntilNewImage || window.jonezieCanPreview?.(product));
  document.querySelectorAll('[data-total-products]').forEach((node) => {
    node.textContent = String(visibleProducts.length);
  });
  document.querySelectorAll('[data-total-configurations]').forEach((node) => {
    node.textContent = String(visibleProducts.reduce((total, product) => total + (product.options || []).length, 0));
  });
}

function initMerchImageLightbox() {
  const lightbox = document.querySelector('[data-image-lightbox]');
  const triggers = document.querySelectorAll('[data-merch-zoom]');
  if (!lightbox || !triggers.length) return;

  const previewImage = lightbox.querySelector('[data-image-lightbox-img]');
  const caption = lightbox.querySelector('[data-image-lightbox-caption]');
  const closeButtons = lightbox.querySelectorAll('[data-image-lightbox-close]');
  if (!previewImage) return;

  const close = () => {
    if (lightbox.hidden) return;
    lightbox.hidden = true;
    previewImage.removeAttribute('src');
    previewImage.removeAttribute('alt');
    if (caption) caption.textContent = '';
    document.body.classList.remove('lightbox-open');
  };

  const openFrom = (trigger) => {
    const image = trigger.querySelector('img');
    if (!image) return;

    previewImage.src = image.currentSrc || image.src;
    previewImage.alt = image.alt || 'Expanded merch image';
    if (caption) caption.textContent = image.alt || '';

    lightbox.hidden = false;
    document.body.classList.add('lightbox-open');
  };

  triggers.forEach((trigger) => {
    trigger.addEventListener('click', () => openFrom(trigger));
    trigger.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      openFrom(trigger);
    });
  });

  closeButtons.forEach((button) => {
    button.addEventListener('click', close);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') close();
  });
}

function getCart() {
  try {
    return JSON.parse(window.localStorage.getItem(CART_KEY) || '[]');
  } catch {
    return [];
  }
}

function setCart(cart) {
  window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
  window.dispatchEvent(new CustomEvent('jonezie:cart-updated'));
}

function addItemToCart(item) {
  const cart = getCart();
  const existing = cart.find((entry) => entry.slug === item.slug && entry.code === item.code && entry.packKey === item.packKey);
  if (existing) {
    existing.quantity += item.quantity;
  } else {
    cart.push(item);
  }
  setCart(cart);
}

function sanitizeCode(value) {
  return String(value || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function parsePrice(value) {
  if (!value) return 0;
  const cleaned = String(value).replace(/[^0-9.]/g, '');
  const numeric = Number.parseFloat(cleaned);
  return Number.isFinite(numeric) ? numeric : 0;
}

function initMerchPurchases() {
  const cards = document.querySelectorAll('[data-merch-purchase]');
  if (!cards.length) return;

  cards.forEach((card) => {
    const sizeSelect = card.querySelector('[data-merch-size]');
    const qtyInput = card.querySelector('[data-merch-qty]');
    const qtyMinus = card.querySelector('[data-merch-qty-minus]');
    const qtyPlus = card.querySelector('[data-merch-qty-plus]');
    const addButton = card.querySelector('[data-merch-add]');
    const feedback = card.querySelector('[data-merch-feedback]');
    const name = card.getAttribute('data-merch-name') || 'Merch Item';
    const slug = card.getAttribute('data-merch-slug') || sanitizeCode(name).toLowerCase();
    const image = card.getAttribute('data-merch-image') || PRODUCT_FALLBACK_IMAGE;
    const unitPrice = Number.parseFloat(card.getAttribute('data-merch-price') || '0');

    const clampQuantity = () => {
      const parsed = Number.parseInt(qtyInput?.value || '1', 10);
      const quantity = Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
      if (qtyInput) qtyInput.value = String(quantity);
      return quantity;
    };

    qtyMinus?.addEventListener('click', () => {
      const current = clampQuantity();
      if (qtyInput) qtyInput.value = String(Math.max(1, current - 1));
    });

    qtyPlus?.addEventListener('click', () => {
      const current = clampQuantity();
      if (qtyInput) qtyInput.value = String(current + 1);
    });

    qtyInput?.addEventListener('blur', clampQuantity);

    addButton?.addEventListener('click', () => {
      const quantity = clampQuantity();
      const size = sizeSelect?.value || 'Standard';
      const optionCode = sanitizeCode(size) || 'STANDARD';
      const priceDisplay = Number.isFinite(unitPrice) ? `$${unitPrice.toFixed(2)}` : 'Pending';

      addItemToCart({
        slug,
        code: `MERCH_${sanitizeCode(slug)}_${optionCode}`,
        packKey: `merch_${optionCode.toLowerCase()}`,
        packLabel: 'Merch',
        name,
        mgOption: `Size ${size}`,
        image,
        quantity,
        unitPrice: Number.isFinite(unitPrice) ? unitPrice : 0,
        unitPriceDisplay: priceDisplay,
        inventoryStatus: 'in_stock'
      });
      window.JONEZIE_ANALYTICS?.addToCart({
        slug,
        code: `MERCH_${sanitizeCode(slug)}_${optionCode}`,
        packLabel: 'Merch',
        name,
        category: 'Merch',
        mgOption: `Size ${size}`,
        quantity,
        unitPrice: Number.isFinite(unitPrice) ? unitPrice : 0
      });

      if (feedback) feedback.textContent = `${name} (${size}) added to cart.`;
      if (addButton) {
        const original = addButton.textContent;
        addButton.textContent = 'Added';
        window.setTimeout(() => {
          addButton.textContent = original;
        }, 900);
      }
    });
  });
}

function bindProductClickTracking(scope = document) {
  if (!scope || !catalogData) return;
  const allProducts = [...(catalogData.featured || []), ...(catalogData.products || [])];
  const bySlug = new Map(allProducts.map((product) => [product.slug, product]));
  scope.querySelectorAll('[data-product-slug]').forEach((link) => {
    if (link.dataset.analyticsBound) return;
    link.dataset.analyticsBound = 'true';
    link.addEventListener('click', () => {
      const product = bySlug.get(link.getAttribute('data-product-slug'));
      if (!product) return;
      window.JONEZIE_ANALYTICS?.selectItem({
        slug: product.slug,
        name: product.name,
        category: product.category,
        unitPrice: parsePrice(product.startingPriceSingle),
        itemListName: link.closest('[data-featured-grid]') ? 'Featured products' : 'Catalog'
      });
    });
  });
}

function initDeferredCatalogRender() {
  const section = document.querySelector('#full-catalog');
  const grid = document.querySelector('[data-catalog-grid]');
  if (!section || !grid || !catalogData) return;

  if (window.location.hash === '#full-catalog') {
    ensureCatalogRendered();
    return;
  }

  const renderOnDemand = () => {
    ensureCatalogRendered();
    window.removeEventListener('hashchange', handleHashChange);
  };

  const handleHashChange = () => {
    if (window.location.hash === '#full-catalog') {
      renderOnDemand();
    }
  };

  window.addEventListener('hashchange', handleHashChange);

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      renderOnDemand();
    }, { rootMargin: '320px 0px' });
    observer.observe(section);
    return;
  }

  window.setTimeout(renderOnDemand, 1200);
}

renderCounts();
initCatalogControls();
renderFeatured();
bindShopCardQuickAdds(document.querySelector('[data-featured-grid]'));
bindShopCardQuickAdds(document.querySelector('[data-catalog-grid]'));
bindProductClickTracking(document.querySelector('[data-featured-grid]'));
document.addEventListener('jonezie:promo-updated', handlePromoUpdated);
initDeferredCatalogRender();
initMerchImageLightbox();
initMerchPurchases();

window.addEventListener('jonezie:pricing-updated', refreshProductCardPricing);
window.addEventListener('jonezie:cart-updated', refreshProductCardPricing);
