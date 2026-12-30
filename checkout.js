const CART_KEY = 'jonezie_cart';
const menuToggle = document.querySelector('.menu-toggle');
const siteNav = document.querySelector('.site-nav');
const cartRoot = document.querySelector('[data-checkout-cart]');
const cartHome = document.querySelector('[data-checkout-cart-home]');
const completedOrderHost = document.querySelector('[data-checkout-completed-host]');
const cartToggle = document.querySelector('[data-cart-toggle]');
let cartPreviewExpanded = false;
const summaryItems = document.querySelector('[data-summary-items]');
const summarySubtotal = document.querySelector('[data-summary-subtotal]');
const summaryDiscount = document.querySelector('[data-summary-discount]');
const summaryShipping = document.querySelector('[data-summary-shipping]');
const summaryTotal = document.querySelector('[data-summary-total]');
const summaryTotalLabel = document.querySelector('[data-summary-total-label]');
const form = document.querySelector('[data-checkout-form]');
const phoneInput = form?.querySelector('input[name="customerPhone"]') || null;
const phoneHelp = document.getElementById('checkout-phone-help');
const shippingCountryInput = form?.querySelector('[name="shippingCountry"]');
const shippingPostalInput = form?.querySelector('[name="shippingZip"]');
const submitButton = form?.querySelector('button[type="submit"]') || null;
const formFeedback = document.querySelector('[data-checkout-feedback]');
const successCard = document.querySelector('[data-checkout-success]');
const clearCartButton = document.querySelector('[data-clear-cart]');
const promoCodeInput = document.querySelector('[data-promo-code]');
const activePromoCopy = document.querySelector('[data-active-promo-copy]');
const partnerOfferCard = document.querySelector('[data-partner-offer]');
const partnerShippingStatus = document.querySelector('[data-partner-shipping-status]');
const partnerProgress = document.querySelector('[data-partner-progress]');
const cashCard = document.querySelector('.checkout-cash');
const cashCodeInput = document.querySelector('[data-cash-code]');
const cashAmountInput = document.querySelector('[data-cash-amount]');
const cashStatus = document.querySelector('[data-cash-status]');
const summaryCashRow = document.querySelector('[data-summary-cash-row]');
const summaryCash = document.querySelector('[data-summary-cash]');
const affiliatePricing = window.JONEZIE_AFFILIATE_PRICING;
const activePartnerCodes = new Set();
const partnerRefCodes = new Map();
const affiliatePreview = /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname)
  && new URLSearchParams(window.location.search).has('affiliatePreview');
if (affiliatePreview) activePartnerCodes.add('JONEZIE30');
const AD_SALE_MODE = Boolean(window.JONEZIE_PROMO?.isAdSaleContext?.());
if (promoCodeInput) promoCodeInput.value = window.JONEZIE_STOREFRONT.getCode();

const shippingMethodInput = document.querySelector('[data-shipping-method]');
const shippingHelp = document.querySelector('[data-shipping-help]');
const PRODUCT_FALLBACK_IMAGE = 'product-placeholder.svg';
function getCartDisplayName(item) {
  const product = window.JONEZIE_CATALOG?.products?.find((entry) => entry.slug === item.slug);
  return product && window.JONEZIE_SITE_LIBRARY?.getProductDisplayName
    ? window.JONEZIE_SITE_LIBRARY.getProductDisplayName(product)
    : item.name;
}
function getCartImage(item) {
  const product = window.JONEZIE_CATALOG?.products?.find((entry) => entry.slug === item.slug);
  const path = String(window.jonezieProofPhoto?.(item.slug, item) || product?.image || item.image || PRODUCT_FALLBACK_IMAGE).replace(/^(\.\.\/)+/, '').trim();
  return path.includes('?') ? path : `${path}?v=20261029checkoutcards1`;
}
function getCartProductUrl(item) {
  if (!window.JONEZIE_CATALOG?.products?.some((product) => product.slug === item.slug)) return null;
  const path = window.JONEZIE_SITE_LIBRARY?.getProductUrl?.(item.slug) || `products/${encodeURIComponent(item.slug)}.html`;
  return path + '?' + new URLSearchParams({variant: item.code, pack: item.packKey}).toString();
}
function getCurrentCatalogCartItem(item) {
  return window.JONEZIE_PRICING.resolveItem(item,window.JONEZIE_STOREFRONT.catalog());
}
const ORDER_REQUEST_CONFIG = window.JONEZIE_ORDER_REQUEST_CONFIG || {};
const ORDER_REQUEST_FALLBACK_EMAIL = String(ORDER_REQUEST_CONFIG.fallbackEmail || 'orders@jonezielabs.com').trim() || 'orders@jonezielabs.com';
const ORDER_REQUEST_RESPONSE_TIMEOUT_MS = 12000;
const ORDER_REQUEST_SUCCESS_MESSAGE = 'Thank you for your order request. We will review your order and email a secure invoice link shortly. Payment must be completed before your order is shipped. Orders with unpaid invoices after 48 hours may be automatically canceled. Once payment is completed, your order will be prepared for shipment and tracking information will be sent by email.';
const FIRST_ORDER_CODE_REDEMPTIONS_KEY = 'jonezie_first_order_code_redeemed_emails';
const LEGACY_WELCOME_CODE_REDEMPTIONS_KEY = 'jonezie_welcome7_redeemed_emails';
const PROMO_CODES = window.JONEZIE_PROMO_CODES || {};
const SHIPPING_OPTIONS = [
  {
    id: 'ground-advantage',
    label: 'USPS Ground Advantage',
    window: '2-5 business days',
    price: 8.00,
    note: 'Everyday shipping'
  },
  {
    id: 'priority-mail',
    label: 'USPS Priority Mail',
    window: '1-3 business days',
    price: 12.25,
    note: 'Packages with tracking'
  },
  {
    id: 'ups-2nd-day-air',
    label: 'UPS 2nd Day Air',
    window: '2 business days',
    price: 25.00,
    note: 'Faster delivery option'
  },
  {
    id: 'backorder-fulfillment',
    label: 'Backorder Fulfillment',
    window: '10-15 business days',
    price: 29.00,
    note: 'For backorder items only',
    backorderOnly: true
  }
];
const AUSTRALIA_SHIPPING = {
  id: 'australia-quote',
  label: 'Australia shipping quote',
  window: 'Shipping confirmed before payment',
  note: 'We review your order and confirm the shipping cost on your invoice.',
  quoteRequired: true
};
const SHIPPING_QUOTE_DISPLAY = 'Quoted on invoice';

let isSubmittingOrderRequest = false;
let submittedOrderSnapshot = null;
let hasTrackedBeginCheckout = false;
let lastTrackedPromoCode = '';
let lastTrackedShippingId = '';
let shippingChoiceTouched = false;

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
installManualFallbackStyles();
initCheckoutForm();

function initCheckoutForm() {
  if (!form) return;

  if (shippingCountryInput && new URLSearchParams(window.location.search).get('country') === 'AU') {
    shippingCountryInput.value = 'AU';
  }
  syncShippingCountryFields();
  shippingCountryInput?.addEventListener('change', () => {
    syncShippingCountryFields();
    syncPhoneValidity();
    shippingChoiceTouched = false;
    clearFeedback();
    renderCart();
    const cart = getCart();
    if (cart.length) trackShippingIfChanged(cart, getSelectedShipping(cart), getPromoDetails());
  });

  if (phoneInput) {
    phoneInput.addEventListener('input', () => {
      if (getShippingCountry() === 'US') phoneInput.value = formatPhoneDisplay(phoneInput.value);
      syncPhoneValidity();
      if (formFeedback?.dataset.state === 'error') clearFeedback();
    });

    phoneInput.addEventListener('blur', () => {
      if (getShippingCountry() === 'US') phoneInput.value = formatPhoneDisplay(phoneInput.value);
      syncPhoneValidity();
    });

    syncPhoneValidity();
  }

  form.addEventListener('input', (event) => {
    if (event.target !== phoneInput && formFeedback?.dataset.state === 'error') {
      clearFeedback();
    }
  });
}

function getShippingCountry() {
  return shippingCountryInput?.value === 'AU' ? 'AU' : 'US';
}

function syncShippingCountryFields() {
  const australia = getShippingCountry() === 'AU';
  form.querySelectorAll('[data-shipping-state-us], [data-shipping-state-au]').forEach((field) => {
    field.hidden = field.hasAttribute('data-shipping-state-au') !== australia;
    field.querySelector('input, select').disabled = field.hidden;
  });
  form.querySelector('[data-shipping-city-label]')?.replaceChildren(australia ? 'Suburb or Locality' : 'City');
  form.querySelector('[data-shipping-postal-label]')?.replaceChildren(australia ? 'Postcode' : 'ZIP Code');
  if (shippingPostalInput) {
    shippingPostalInput.pattern = australia ? '[0-9]{4}' : '[0-9]{5}(-[0-9]{4})?';
  }
  if (phoneInput) phoneInput.maxLength = australia ? 24 : 14;
  if (phoneHelp) {
    phoneHelp.textContent = australia
      ? 'Enter your Australian mobile or landline, with or without +61.'
      : 'Required for order confirmation and invoice delivery updates.';
  }
}

function getCart() {
  try {
    const removed = new Set(window.JONEZIE_ADMIN_CONFIG?.removeProductSlugs || []);
    const removedOptions = new Set(window.JONEZIE_ADMIN_CONFIG?.removeOptionCodes || []);
    const items = JSON.parse(window.localStorage.getItem(CART_KEY) || '[]');
    if (!Array.isArray(items)) return [];
    const grouped = new Map();
    items.filter((item) => item && !removed.has(item.slug) && !removedOptions.has(item.code)).forEach((rawItem) => {
      let item;
      try { item = getCurrentCatalogCartItem(rawItem); } catch { return; }
      if(!item) return;
      const quantity = Math.max(1, Math.trunc(Number(item.quantity) || 1));
      const unitCents = Math.round(Number(item.unitPrice || 0) * 100);
      const variant = [item.slug || item.name, item.mgOption, item.packKey || item.packLabel, unitCents,
        item.inventoryStatus, item.backorderNote].map((value) => String(value || '').trim().toLowerCase()).join('|');
      if (grouped.has(variant)) grouped.get(variant).quantity += quantity;
      else grouped.set(variant, { ...item, quantity });
    });
    return [...grouped.values()];
  } catch {
    return [];
  }
}

function setCart(cart) {
  window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
  window.dispatchEvent(new CustomEvent('jonezie:cart-updated'));
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatMoney(value) {
  return `$${Number(value || 0).toFixed(2)}`;
}

function isPromoCurrentlyActive(promo) {
  if (promo?.active === false) return false;
  if (promo?.durationHours) {
    const enabledAt = Date.parse(promo.enabledAt);
    if (!Number.isFinite(enabledAt)) return false;
    const now = Date.now();
    return now >= enabledAt && now < enabledAt + promo.durationHours * 60 * 60 * 1000;
  }
  if (!promo?.startsAt || !promo?.endsAt) return true;
  const startsAt = Date.parse(promo.startsAt);
  const endsAt = Date.parse(promo.endsAt);
  if (!Number.isFinite(startsAt) || !Number.isFinite(endsAt)) return false;
  const now = Date.now();
  return now >= startsAt && now < endsAt;
}

function getPromoRate(promo, now = Date.now()) {
  if (!promo) return 0;
  const temporaryRate = promo.temporaryRate;
  if (temporaryRate) {
    const startsAt = Date.parse(temporaryRate.startsAt);
    const endsAt = Date.parse(temporaryRate.endsAt);
    const hasValidWindow = Number.isFinite(startsAt) && Number.isFinite(endsAt);
    if (hasValidWindow && now >= startsAt && now < endsAt) {
      return Number(temporaryRate.rate || promo.rate || 0);
    }
  }
  return Number(promo.rate || 0);
}

function getPhoneDigits(value) {
  return String(value || '').replace(/\D/g, '');
}

function normalizePhoneDigits(value) {
  const digits = getPhoneDigits(value);
  if (digits.length === 11 && digits.startsWith('1')) return digits.slice(1);
  return digits.slice(0, 10);
}

function formatPhoneDisplay(value) {
  const digits = normalizePhoneDigits(value);
  if (!digits) return '';
  if (digits.length < 4) return `(${digits}`;
  if (digits.length < 7) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
}

function normalizeAustralianPhone(value) {
  const text = String(value || '').trim();
  if (!/^\+?[0-9\s().-]+$/.test(text)) return '';
  const digits = getPhoneDigits(text);
  if (!text.startsWith('+') && /^0[1-9][0-9]{8}$/.test(digits)) return `+61${digits.slice(1)}`;
  if (/^61[1-9][0-9]{8}$/.test(digits)) return `+${digits}`;
  return '';
}

function syncPhoneValidity() {
  if (!phoneInput) return true;

  if (!phoneInput.value.trim()) {
    phoneInput.setCustomValidity('Phone number is required.');
    return false;
  }

  const australia = getShippingCountry() === 'AU';
  const valid = australia ? Boolean(normalizeAustralianPhone(phoneInput.value)) : normalizePhoneDigits(phoneInput.value).length === 10;
  phoneInput.setCustomValidity(valid ? '' : australia
    ? 'Enter an Australian mobile or landline, with or without +61.'
    : 'Enter a valid 10-digit phone number.');
  return valid;
}

function setFeedback(message, state = '') {
  if (!formFeedback) return;
  formFeedback.textContent = message;
  formFeedback.dataset.state = state;
  formFeedback.className = 'checkout-form-feedback';
  if (state) formFeedback.classList.add(`is-${state}`);
}

function clearFeedback() {
  setFeedback('');
}

function installManualFallbackStyles() {
  if (document.getElementById('checkout-manual-fallback-styles')) return;
  const style = document.createElement('style');
  style.id = 'checkout-manual-fallback-styles';
  style.textContent = `
    .checkout-success-card h2 {
      margin: 0 0 10px;
      font-family: "Space Grotesk", sans-serif;
      font-size: 1.35rem;
      line-height: 1.15;
    }
    .checkout-manual-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin: 18px 0;
    }
    .checkout-manual-actions .button {
      margin: 0;
    }
    .checkout-manual-order-text {
      width: 100%;
      min-height: 240px;
      padding: 16px;
      border: 1px solid rgba(98, 219, 240, 0.18);
      border-radius: 18px;
      background: rgba(3, 10, 14, 0.88);
      color: #f4fbff;
      font: 0.86rem/1.5 "Manrope", sans-serif;
      resize: vertical;
    }
  `;
  document.head.appendChild(style);
}

function isLocalPreview() {
  const host = window.location.hostname || '';
  return !host || host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
}

function getOrderRequestEndpoint() {
  return String(ORDER_REQUEST_CONFIG.endpoint || '').trim();
}

function createOrderId() {
  const timestamp = new Date().toISOString().replace(/\D/g, '').slice(0, 14);
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `JL-${timestamp}-${suffix}`;
}

function getReferralHandle() {
  const cookie = document.cookie.split('; ').find((part) => part.startsWith('refref_handle='));
  if (!cookie) return '';
  try {
    const handle = decodeURIComponent(cookie.slice('refref_handle='.length));
    return handle.length > 0 && handle.length <= 4096 && !/[\x00-\x1F\x7F]/.test(handle) ? handle : '';
  } catch {
    return '';
  }
}

function getInventoryLabel(status) {
  const value = String(status || 'in_stock').toLowerCase();
  if (value === 'backorder') return 'Backorder';
  if (value === 'sold_out') return 'Sold Out';
  return 'In Stock';
}

function getPromoDetails() {
  return window.JONEZIE_STOREFRONT.promo(promoCodeInput?.value || '');
}
function getPricingQuote(cart=getCart(), promo=getPromoDetails()) {
  return window.JONEZIE_PRICING.quote(cart,window.JONEZIE_STOREFRONT.catalog(),promo);
}

function isAdSaleEligibleItem(item) {
  const product = window.JONEZIE_CATALOG?.products?.find((entry) => entry.slug === item.slug);
  if (!product || product.hideUntilNewImage) return false;
  const option = product.options?.find((entry) => entry.code === item.code)
    || product.options?.find((entry) => entry.mgOption === item.mgOption);
  const packKey = item.packKey || ({ 'single vial': 'singleVialPrice', '8-kit': 'eightVialPrice',
    '8-vial kit': 'eightVialPrice', 'full 10-kit': 'tenVialPrice',
    '10-vial pack': 'tenVialPrice' })[String(item.packLabel || '').toLowerCase()];
  if (!option || !packKey || !option[packKey]) return false;
  const regularCents = Math.round(Number(String(option[packKey]).replace(/[$,]/g, '')) * 100);
  return regularCents > 0 && regularCents === Math.round(Number(item.unitPrice) * 100);
}

function getAdSaleLineTotal(item, quantity = item.quantity) {
  return window.JONEZIE_PROMO.getAdSaleUnitPrice(item.unitPrice) * quantity;
}

function renderCheckoutItemPrice(item, quantity=1) {
  const line = getPricingQuote().lines.find(line=>line.slug===item.slug && line.code===item.code && line.packKey===item.packKey);
  if (!line || !line.discountBps) return formatMoney(item.unitPrice*quantity);
  return '<span class="checkout-price-pair"><s aria-label="Original price">'+formatMoney(item.unitPrice*quantity)+'</s><strong aria-label="Current price">'+window.JONEZIE_PRICING.money(line.currentCents*quantity)+'</strong></span>';
}

function isPromoEligibleItem(item, promo) {
  if (!promo?.eligibleVariants) return true;
  const slug = String(item.slug || '').toLowerCase();
  const strength = String(item.mgOption || '').toLowerCase();
  if (!promo.eligibleVariants[slug]?.includes(strength)) return false;

  const packKey = item.packKey || (String(item.packLabel || '').toLowerCase() === 'single vial' ? 'singleVialPrice' : '');
  if (!promo.eligiblePackKeys?.includes(packKey)) return false;

  const product = window.JONEZIE_CATALOG?.products?.find((entry) => entry.slug === slug);
  const option = product?.options?.find((entry) => String(entry.mgOption || '').toLowerCase() === strength);
  if (!option || String(option.inventoryStatus || '').toLowerCase() === 'sold_out') return false;
  const catalogPriceCents = Math.round(Number(String(option[packKey] || '').replace(/[$,]/g, '')) * 100);
  const cartPriceCents = Math.round(Number(item.unitPrice) * 100);
  return catalogPriceCents > 0 && cartPriceCents === catalogPriceCents;
}

function getPromoDiscount(cart,promo) { return getPricingQuote(cart,promo).discountCents / 100; }

function renderPromoStatus(promo,cart=[]) {
  const quote=getPricingQuote(cart,promo);
  if (activePromoCopy) {
    activePromoCopy.textContent = promo.partnerCode ? 'Partner code '+promo.code+' saved. '+(quote.codeWins ? '30% partner savings applied.' : 'Automatic savings applied; your referral stays linked.') : promo.code ? (promo.isValid ? (quote.codeWins ? quote.message : 'Code '+promo.code+' saved. Automatic savings give you the better price.') : 'This code is not active. Automatic savings still apply.') : 'Your best eligible discount is applied automatically.';
    activePromoCopy.dataset.state = promo.code && !promo.isValid ? 'invalid' : 'valid';
  }
  const status=document.querySelector('[data-tier-status]');
  if(status) status.textContent=quote.message;
}

function renderPartnerOffer(cart, promo) {
  if (!partnerOfferCard) return;
  partnerOfferCard.hidden = !promo.partnerCode || !cart.length;
  if (partnerOfferCard.hidden || !affiliatePricing) return;
  const shippingQuote = getShippingCountry() === 'AU';
  partnerProgress.parentElement.hidden = shippingQuote;
  if (shippingQuote) {
    partnerShippingStatus.textContent = 'Australian shipping is quoted on your invoice.';
    return;
  }
  const subtotalCents = cart.reduce((sum, item) => sum + Math.round(item.unitPrice * 100) * item.quantity, 0);
  const discountedMerchandiseCents = getPricingQuote(cart,promo).merchandiseCents;
  const remainingCents = Math.max(0, affiliatePricing.FREE_GROUND_THRESHOLD_CENTS - discountedMerchandiseCents);
  partnerShippingStatus.textContent = remainingCents
    ? `${formatMoney(remainingCents / 100)} more after discount unlocks free USPS Ground Advantage.`
    : (shippingMethodInput?.value === 'ground-advantage'
      ? 'Free USPS Ground Advantage is included with this order.'
      : 'Free USPS Ground Advantage unlocked. Select it below to use it.');
  partnerProgress.style.width = `${Math.min(100, discountedMerchandiseCents / affiliatePricing.FREE_GROUND_THRESHOLD_CENTS * 100)}%`;
}

function normalizePromoEmail(value) {
  return String(value || '').trim().toLowerCase();
}

function getFirstOrderCodeRedemptions() {
  try {
    const redemptions = JSON.parse(window.localStorage.getItem(FIRST_ORDER_CODE_REDEMPTIONS_KEY) || '{}');
    return redemptions && typeof redemptions === 'object' ? redemptions : {};
  } catch {
    return {};
  }
}

function getLegacyWelcomeRedemptions() {
  try {
    const redemptions = JSON.parse(window.localStorage.getItem(LEGACY_WELCOME_CODE_REDEMPTIONS_KEY) || '{}');
    return redemptions && typeof redemptions === 'object' ? redemptions : {};
  } catch {
    return {};
  }
}

function hasRedeemedFirstOrderCode(email, code) {
  const emailKey = normalizePromoEmail(email);
  const promoCode = String(code || '').trim().toUpperCase();
  if (!emailKey || !promoCode) return false;
  const redemptions = getFirstOrderCodeRedemptions();
  const record = redemptions[emailKey];
  if (record?.[promoCode]) return true;
  return promoCode === 'WELCOME7' && Boolean(getLegacyWelcomeRedemptions()[emailKey]);
}

function markFirstOrderCodeRedeemed(email, code) {
  const emailKey = normalizePromoEmail(email);
  const promoCode = String(code || '').trim().toUpperCase();
  if (!emailKey || !promoCode) return;
  const redemptions = getFirstOrderCodeRedemptions();
  redemptions[emailKey] = {
    ...(redemptions[emailKey] || {}),
    [promoCode]: {
      code: promoCode,
      redeemedAt: Date.now()
    },
    redeemedAt: Date.now()
  };
  window.localStorage.setItem(FIRST_ORDER_CODE_REDEMPTIONS_KEY, JSON.stringify(redemptions));
}

function trackBeginCheckoutOnce(cart, promo, shippingOption) {
  if (hasTrackedBeginCheckout || !cart.length) return;
  hasTrackedBeginCheckout = true;
  window.JONEZIE_TIKTOK_PIXEL?.trackCheckoutStart();
  window.JONEZIE_ANALYTICS?.beginCheckout(cart, {
    coupon: promo?.isValid ? promo.code : '',
    shipping_tier: shippingOption?.label || ''
  });
}

function trackPromoIfValid(promo, cart) {
  const discountValue = getPromoDiscount(cart, promo);
  if (!promo?.isValid || !promo.code || !discountValue || promo.code === lastTrackedPromoCode) return;
  lastTrackedPromoCode = promo.code;
  window.JONEZIE_ANALYTICS?.applyPromoCode(promo.code, {
    discount_rate: promo.rate,
    discount_value: discountValue
  });
}

function trackShippingIfChanged(cart, shippingOption, promo) {
  if (!shippingOption || shippingOption.id === lastTrackedShippingId) return;
  lastTrackedShippingId = shippingOption.id;
  window.JONEZIE_ANALYTICS?.addShippingInfo(cart, shippingOption, {
    coupon: promo?.isValid ? promo.code : '',
    ...(shippingOption.quoteRequired ? {} : { shipping_cost: getEffectiveShippingCost(shippingOption, promo) })
  });
}

function getAvailableShippingOptions(cart) {
  if (getShippingCountry() === 'AU') return [AUSTRALIA_SHIPPING];
  const hasBackorder = cart.some((item) => String(item.inventoryStatus || '').toLowerCase() === 'backorder');
  return SHIPPING_OPTIONS.filter((option) => !option.backorderOnly || hasBackorder);
}

function getSelectedShipping(cart) {
  const availableOptions = getAvailableShippingOptions(cart);
  if (!availableOptions.length) return null;

  const allBackorder = cart.length > 0 && cart.every((item) => String(item.inventoryStatus || '').toLowerCase() === 'backorder');
  const preferredId = shippingMethodInput?.value;
  const matched = availableOptions.find((option) => option.id === preferredId);
  if (matched) return matched;

  const defaultOption = allBackorder
    ? availableOptions.find((option) => option.backorderOnly) || availableOptions[0]
    : availableOptions[0];

  if (shippingMethodInput) shippingMethodInput.value = defaultOption.id;
  return defaultOption;
}

function hasFreeShipping(cart, shippingOption, promo) {
  if (!shippingOption || shippingOption.quoteRequired) return false;
  if (promo?.freeShipping) return true;
  if (shippingOption.id !== 'priority-mail' && !(shippingOption.id === 'ground-advantage' && promo?.partnerCode && affiliatePricing)) return false;
  const subtotalCents = cart.reduce((sum, item) =>
    sum + Math.round(Number(item.unitPrice) * 100) * Number(item.quantity), 0);
  const discountedMerchandiseCents = subtotalCents - Math.round(getPromoDiscount(cart, promo) * 100);
  return shippingOption.id === 'priority-mail'
    ? discountedMerchandiseCents > 100000
    : discountedMerchandiseCents >= affiliatePricing.FREE_GROUND_THRESHOLD_CENTS;
}

function getEffectiveShippingCost(shippingOption, promo, cart = getCart()) {
  if (shippingOption?.quoteRequired) return null;
  if (!shippingOption) return 0;
  return hasFreeShipping(cart, shippingOption, promo) ? 0 : (shippingOption.price || 0);
}

function renderShippingOptions(cart, promo = null) {
  if (!shippingMethodInput) return null;
  const availableOptions = getAvailableShippingOptions(cart);
  const previousValue = shippingMethodInput.value;
  const quoteOption = availableOptions.find((option) => option.quoteRequired);
  if (quoteOption) {
    shippingMethodInput.replaceChildren(new Option(quoteOption.label, quoteOption.id));
    shippingMethodInput.disabled = true;
    if (shippingHelp) shippingHelp.textContent = quoteOption.note;
    return quoteOption;
  }

  shippingMethodInput.innerHTML = availableOptions.map((option) => `
    <option value="${option.id}">
      ${option.label} - ${option.window} - ${hasFreeShipping(cart, option, promo) ? 'FREE' : formatMoney(option.price)}
    </option>`).join('');

  if (!availableOptions.length) {
    shippingMethodInput.disabled = true;
    if (shippingHelp) shippingHelp.textContent = 'Add products to your cart to choose a shipping option.';
    return null;
  }

  shippingMethodInput.disabled = false;
  if (previousValue && availableOptions.some((option) => option.id === previousValue)) {
    shippingMethodInput.value = previousValue;
  }
  const freePriority = availableOptions.find((option) =>
    option.id === 'priority-mail' && hasFreeShipping(cart, option, promo));
  if (freePriority && !shippingChoiceTouched) shippingMethodInput.value = freePriority.id;
  const selected = getSelectedShipping(cart);
  if (shippingHelp && selected) {
    shippingHelp.textContent = promo?.freeShipping
      ? `Free shipping applied with ${promo.code}. ${selected.window} delivery window.`
      : hasFreeShipping(cart, selected, promo)
        ? (selected.id === 'ground-advantage'
          ? `Free USPS Ground Advantage with ${promo.code}. ${selected.window} delivery window.`
          : `Free USPS Priority Mail on orders over $1,000 after discounts. ${selected.window} delivery window.`)
        : `${selected.note}. ${selected.window} delivery window. USPS Priority Mail is free on orders over $1,000 after discounts.`;
  }
  return selected;
}

function buildShippingAddressDisplay(streetAddress, city, state, zipCode, country) {
  const street = String(streetAddress || '').trim();
  if (country === 'AU') {
    const locality = [city, state, zipCode].map((value) => String(value || '').trim()).filter(Boolean).join(' ');
    return [street, locality, 'Australia'].filter(Boolean).join(', ');
  }
  const locality = [String(city || '').trim(), String(state || '').trim()]
    .filter(Boolean)
    .join(', ');
  const localityWithZip = [locality, String(zipCode || '').trim()]
    .filter(Boolean)
    .join(' ');

  return [street, localityWithZip].filter(Boolean).join(', ');
}

function getCashRequest(availableCents) {
  if (AD_SALE_MODE || !activePartnerCodes.size) return { code: '', requestedCents: 0, appliedCents: 0, error: '' };
  const code = String(cashCodeInput?.value || '').trim().toUpperCase();
  const rawAmount = String(cashAmountInput?.value || '').trim();
  const amount = Number(rawAmount);
  if (!code && !rawAmount) return { code: '', requestedCents: 0, appliedCents: 0, error: '' };
  if (!code) return { code: '', requestedCents: 0, appliedCents: 0, error: 'Enter your private credit code.' };
  if (!/^[A-Z0-9_-]{4,40}$/.test(code)) return { code, requestedCents: 0, appliedCents: 0, error: 'Check your credit code and try again.' };
  if (!rawAmount || !Number.isFinite(amount) || amount <= 0 || !/^\d+(?:\.\d{1,2})?$/.test(rawAmount)
    || !Number.isSafeInteger(Math.round(amount * 100))) {
    return { code, requestedCents: 0, appliedCents: 0, error: 'Enter a credit amount greater than $0, with no more than two decimal places.' };
  }
  const requestedCents = Math.round(amount * 100);
  const appliedCents = Math.min(requestedCents, Math.max(0, availableCents));
  return { code, requestedCents, appliedCents, error: '' };
}

function renderCashStatus(request) {
  if (!cashStatus) return;
  cashStatus.textContent = request.error || (request.appliedCents
    ? `${formatMoney(request.appliedCents / 100)} requested${request.requestedCents > request.appliedCents ? ' (limited to this order total)' : ''}. Your balance will be verified before the invoice is sent.`
    : '');
  cashStatus.dataset.state = request.error ? 'error' : 'valid';
}

function checkoutTotalLabel(quoteRequired) {
  return quoteRequired ? 'Merchandise Total (USD)' : 'Estimated Total';
}

function renderSummaryValues({ itemCount, subtotal, discountAmount, shippingCost, cashAmount = 0, total, isFreeShipping = false, quoteRequired = false }) {
  if (summaryItems) summaryItems.textContent = String(itemCount || 0);
  if (summarySubtotal) summarySubtotal.textContent = formatMoney(subtotal || 0);
  if (summaryDiscount) summaryDiscount.textContent = discountAmount ? `- ${formatMoney(discountAmount)}` : '$0.00';
  if (summaryShipping) {
    summaryShipping.textContent = quoteRequired ? SHIPPING_QUOTE_DISPLAY
      : isFreeShipping && itemCount ? 'FREE' : formatMoney(shippingCost || 0);
  }
  if (summaryTotalLabel) summaryTotalLabel.textContent = checkoutTotalLabel(quoteRequired);
  if (summaryCashRow) summaryCashRow.hidden = !cashAmount;
  if (summaryCash) summaryCash.textContent = cashAmount ? `- ${formatMoney(cashAmount)}` : '$0.00';
  if (summaryTotal) summaryTotal.textContent = formatMoney(total || 0);
}

function buildSubmittedOrderSnapshot(payload) {
  return {
    orderId: payload.orderId,
    customerFirstName: payload.customer.firstName || payload.customer.name || 'there',
    customerName: payload.customer.name || 'Customer',
    itemCount: payload.totals.itemCount,
    subtotal: payload.totals.subtotal,
    discountAmount: payload.totals.discount,
    shippingCost: payload.totals.shipping,
    cashAmount: payload.totals.creditRequested || 0,
    creditRequest: payload.creditRequest || null,
    total: payload.totals.estimatedTotal,
    isFreeShipping: payload.totals.shippingDisplay === 'FREE',
    quoteRequired: Boolean(payload.shippingMethod?.quoteRequired),
    shippingLabel: payload.shippingMethod
      ? `${payload.shippingMethod.label} | ${payload.shippingMethod.window}`
      : 'Shipping pending',
    shippingMethodName: payload.shippingMethod?.label || 'Shipping pending',
    shippingWindow: payload.shippingMethod?.window || 'Invoice follow-up pending',
    includedWithOrder: payload.includedWithOrder,
    discountMessage: payload.discountMessage,
    items: payload.items
  };
}

function renderSubmittedOrder() {
  if (!cartRoot || !submittedOrderSnapshot) return;

  renderSummaryValues(submittedOrderSnapshot);
  const orderLines = submittedOrderSnapshot.items.map((item) => `
    <li>
      <span>${escapeHtml(getCartDisplayName(item))} | ${escapeHtml(item.mgOption)} | ${escapeHtml(item.packLabel)} | Qty ${item.quantity}</span>
      <strong>${escapeHtml(item.lineTotalDisplay)}</strong>
    </li>`).join('');
  cartRoot.innerHTML = `
    <div class="empty-cart-card checkout-complete-card">
      <h2>Order request received.</h2>
      <p>We are reviewing ${escapeHtml(submittedOrderSnapshot.customerName)}'s order and will send a secure invoice link by email shortly.</p>
      <p class="checkout-complete-meta">${escapeHtml(submittedOrderSnapshot.shippingLabel)}</p>
      <ul class="checkout-complete-list">
        ${submittedOrderSnapshot.items.map((item) => `<li>${escapeHtml(getCartDisplayName(item))} | ${escapeHtml(item.mgOption)} | ${escapeHtml(item.packLabel)} | Qty ${item.quantity} | ${escapeHtml(item.lineTotalDisplay)}</li>`).join('')}
      </ul>
    </div>`;
}

function renderSubmittedOrderPremium() {
  if (!cartRoot || !submittedOrderSnapshot) return;

  renderSummaryValues(submittedOrderSnapshot);
  const orderLines = submittedOrderSnapshot.items.map((item) => `
    <li>
      <span>${escapeHtml(getCartDisplayName(item))} | ${escapeHtml(item.mgOption)} | ${escapeHtml(item.packLabel)} | Qty ${item.quantity}</span>
      <strong>${escapeHtml(item.lineTotalDisplay)}</strong>
    </li>`).join('');

  cartRoot.innerHTML = `
    <div class="checkout-complete-card">
      <div class="checkout-complete-hero">
        <div class="checkout-complete-icon" aria-hidden="true">&#10003;</div>
        <div>
          <h1>Order request received.</h1>
          <p class="checkout-complete-thanks">Thanks, ${escapeHtml(submittedOrderSnapshot.customerFirstName)} - we're reviewing your order now.</p>
          <p class="checkout-complete-id">Request ID <strong>${escapeHtml(submittedOrderSnapshot.orderId)}</strong></p>
          <p>No payment was collected on this page. Once your order is reviewed and confirmed, Jonezie Labs will email a secure invoice link to the email address on your order. Please check your inbox and spam folder.</p>
          ${submittedOrderSnapshot.creditRequest ? '<p>Your Jonezie Cash request is pending balance verification. The final invoice may differ.</p>' : ''}
          ${submittedOrderSnapshot.quoteRequired
            ? '<p class="checkout-payment-options">Your invoice will include the shipping quote and available payment options.</p>'
            : '<p class="checkout-payment-options"><strong>Payment options include:</strong> credit or debit card, Apple Pay, Google Pay, Cash App Pay, ACH bank transfer, and Afterpay.</p>'}
        </div>
      </div>

      <div class="checkout-invoice-alert">
        <span>48 HR</span>
        <div>
          <strong>Invoice must be paid before your order ships.</strong>
          <p>Orders with unpaid invoices for more than 48 hours may be automatically canceled.</p>
        </div>
      </div>

      <div class="checkout-complete-request">
        <div>
          <span class="checkout-complete-label">Shipping</span>
          <strong>${escapeHtml(submittedOrderSnapshot.shippingMethodName)}</strong>
          <p>${escapeHtml(submittedOrderSnapshot.shippingWindow)}</p>
        </div>
        <div>
          <span class="checkout-complete-label">${checkoutTotalLabel(submittedOrderSnapshot.quoteRequired)}</span>
          <strong>${escapeHtml(formatMoney(submittedOrderSnapshot.total))}</strong>
          <p>Final confirmation arrives by email.</p>
        </div>
      </div>

      <div class="checkout-complete-order">
        <span class="checkout-complete-label">Your Request</span>
        <ul class="checkout-complete-list">${orderLines}<li><span>Jonezie Gift</span><strong>Complimentary</strong></li></ul>
      </div>
      <dl class="confirmation-totals">
        <div><dt>Merchandise subtotal</dt><dd>${formatMoney(submittedOrderSnapshot.subtotal)}</dd></div>
        <div><dt>Discount</dt><dd>− ${formatMoney(submittedOrderSnapshot.discountAmount)}</dd></div>
        <div><dt>Shipping</dt><dd>${submittedOrderSnapshot.quoteRequired ? 'Quoted on invoice' : formatMoney(submittedOrderSnapshot.shippingCost)}</dd></div>
        <div><dt>Jonezie Cash requested</dt><dd>− ${formatMoney(submittedOrderSnapshot.cashAmount)}</dd></div>
      </dl>
      <p class="tier-cart-status">${escapeHtml(submittedOrderSnapshot.discountMessage || '')}</p>


      <h3>What happens next</h3>
      <div class="checkout-next-grid">
        <article><span>1</span><strong>Review</strong><p>We confirm your order request.</p></article>
        <article><span>2</span><strong>Invoice</strong><p>We email your secure invoice link.</p></article>
        <article><span>3</span><strong>Payment</strong><p>You pay the secure invoice.</p></article>
        <article><span>4</span><strong>Ship</strong><p>Tracking is sent after label creation.</p></article>
      </div>

      <div class="checkout-complete-actions">
        <a class="button primary" href="catalog.html">Continue Shopping</a>
        <a class="button secondary" href="mailto:orders@jonezielabs.com?subject=Order%20request%20help%20-%20${encodeURIComponent(submittedOrderSnapshot.orderId || 'Jonezie')}">Need Help?</a>
      </div>
    </div>`;
}

function renderCart() {
  if (cashCard) cashCard.hidden = false;
  if (!cartRoot) return;
  if (submittedOrderSnapshot) {
    if (completedOrderHost && cartRoot.parentElement !== completedOrderHost) completedOrderHost.appendChild(cartRoot);
    renderSubmittedOrderPremium();
    return;
  }

  if (cartHome && cartRoot.parentElement !== cartHome) cartHome.prepend(cartRoot);

  const cart = getCart();
  renderBacOffer(cart);
  document.body.classList.toggle('checkout-cart-empty', !cart.length);
  if (!cart.length) cartPreviewExpanded = false;
  updateCartPreview(cart.length);

  if (!cart.length) {
    renderPromoStatus(getPromoDetails());
    if (partnerOfferCard) partnerOfferCard.hidden = true;
    cartRoot.innerHTML = `
      <div class="empty-cart-card">
        <h2>Your cart is empty.</h2>
        <p>Go back to the catalog, choose a product option, and add it to cart to begin checkout.</p>
        <a class="button primary" href="${AD_SALE_MODE ? 'research-store.html?ad=fall40#full-catalog' : 'catalog.html'}">Browse Catalog</a>
      </div>`;
    renderSummaryValues({
      itemCount: 0,
      subtotal: 0,
      discountAmount: 0,
      shippingCost: 0,
      total: 0,
      quoteRequired: getShippingCountry() === 'AU'
    });
    renderShippingOptions(cart, getPromoDetails());
    return;
  }

  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
  const promo = getPromoDetails();
  renderPromoStatus(promo, cart);
  const shippingOption = renderShippingOptions(cart, promo);
  renderPartnerOffer(cart, promo);
  const shippingCost = getEffectiveShippingCost(shippingOption, promo, cart);
  const discountAmount = getPromoDiscount(cart, promo);
  const beforeCashCents = Math.round((subtotal - discountAmount + (shippingCost ?? 0)) * 100);
  const cashRequest = getCashRequest(beforeCashCents);
  renderCashStatus(cashRequest);
  const cashAmount = cashRequest.appliedCents / 100;
  const total = (beforeCashCents - cashRequest.appliedCents) / 100;
  trackBeginCheckoutOnce(cart, promo, shippingOption);

  renderSummaryValues({
    itemCount,
    subtotal,
    discountAmount,
    shippingCost,
    cashAmount,
    total,
    isFreeShipping: hasFreeShipping(cart, shippingOption, promo),
    quoteRequired: Boolean(shippingOption?.quoteRequired)
  });

  cartRoot.innerHTML = cart.map((item, index) => `
    <article class="checkout-item-card"${index >= 3 && !cartPreviewExpanded && cartToggle ? ' hidden' : ''}>
      ${getCartProductUrl(item) ? `<a class="checkout-item-visual" href="${escapeHtml(getCartProductUrl(item))}" aria-label="View ${escapeHtml(getCartDisplayName(item))} product">` : '<div class="checkout-item-visual">'}<img src="${escapeHtml(getCartImage(item))}" alt="${escapeHtml(getCartDisplayName(item))} product image" onerror="this.onerror=null;this.src='${PRODUCT_FALLBACK_IMAGE}'" />${getCartProductUrl(item) ? '</a>' : '</div>'}
      <div class="checkout-item-copy">
        <div class="checkout-item-topline"><h2>${getCartProductUrl(item) ? `<a class="checkout-product-link" href="${escapeHtml(getCartProductUrl(item))}">${escapeHtml(getCartDisplayName(item))}</a>` : escapeHtml(getCartDisplayName(item))}</h2><strong>${renderCheckoutItemPrice(item, item.quantity)}</strong></div>
        <p class="checkout-item-variant">${escapeHtml(item.mgOption)} · ${escapeHtml(item.packLabel)}</p>
        <p class="checkout-item-unit">${renderCheckoutItemPrice(item)} each · ${escapeHtml(getInventoryLabel(item.inventoryStatus))}</p>
        ${item.backorderNote ? `<p class="checkout-item-note">${escapeHtml(item.backorderNote)}</p>` : ''}
      </div>
      <div class="checkout-item-controls">
        <div class="checkout-item-stepper" role="group" aria-label="Quantity for ${escapeHtml(getCartDisplayName(item))} ${escapeHtml(item.mgOption)} ${escapeHtml(item.packLabel)}">
          <button type="button" data-quantity-index="${index}" data-quantity-delta="-1" aria-label="Decrease quantity">−</button>
          <span aria-live="polite">${item.quantity}</span>
          <button type="button" data-quantity-index="${index}" data-quantity-delta="1" aria-label="Increase quantity">+</button>
        </div>
        <button class="remove-item-button" type="button" data-remove-index="${index}">Remove</button>
      </div>
    </article>`).join('');

  cartRoot.querySelectorAll('[data-quantity-index]').forEach((button) => {
    button.addEventListener('click', () => {
      const nextCart = getCart();
      const index = Number(button.dataset.quantityIndex);
      const delta = Number(button.dataset.quantityDelta);
      const item = nextCart[index];
      if (!item || ![-1, 1].includes(delta)) return;
      if (delta < 0) window.JONEZIE_ANALYTICS?.removeFromCart({ ...item, quantity: 1 });
      else window.JONEZIE_ANALYTICS?.addToCart({ ...item, quantity: 1 });
      item.quantity += delta;
      if (item.quantity <= 0) nextCart.splice(index, 1);
      setCart(nextCart);
      renderCart();
    });
  });

  cartRoot.querySelectorAll('[data-remove-index]').forEach((button) => {
    button.addEventListener('click', () => {
      const nextCart = getCart();
      const removed = nextCart.splice(Number(button.getAttribute('data-remove-index')), 1)[0];
      if (removed) window.JONEZIE_ANALYTICS?.removeFromCart(removed);
      setCart(nextCart);
      renderCart();
    });
  });
}

function updateCartPreview(productCount) {
  if (!cartToggle) return;
  cartToggle.hidden = productCount <= 3;
  cartToggle.setAttribute('aria-expanded', String(cartPreviewExpanded));
  cartToggle.textContent = cartPreviewExpanded ? 'Show fewer products' : `Show all ${productCount} products`;
  cartRoot?.querySelectorAll('.checkout-item-card').forEach((card, index) => {
    card.hidden = index >= 3 && !cartPreviewExpanded;
  });
}

cartToggle?.addEventListener('click', () => {
  cartPreviewExpanded = !cartPreviewExpanded;
  updateCartPreview(getCart().length);
});

document.querySelector('[data-apply-promo]')?.addEventListener('click', () => {
  if (submittedOrderSnapshot) return;
  window.JONEZIE_STOREFRONT.saveCode(promoCodeInput?.value || '');
  const cart = getCart();
  trackPromoIfValid(getPromoDetails(), cart);
  renderCart();
  if (activePromoCopy) {
    activePromoCopy.setAttribute('role', 'status');
    activePromoCopy.setAttribute('aria-live', 'polite');
  }
});

function buildOrderRequestPayload({
  cart,
  firstName,
  lastName,
  email,
  phone,
  streetAddress,
  city,
  state,
  zipCode,
  country,
  notes,
  promo,
  shippingOption,
  shippingCost,
  subtotal,
  discountAmount,
  cashRequest,
  total
}) {
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const orderId = createOrderId();
  const requestedAt = new Date().toISOString();
  const formattedPhone = country === 'AU' ? normalizeAustralianPhone(phone) : formatPhoneDisplay(phone);
  const normalizedFirstName = String(firstName || '').trim();
  const normalizedLastName = String(lastName || '').trim();
  const shippingAddress = buildShippingAddressDisplay(streetAddress, city, state, zipCode, country);
  const quoteRequired = Boolean(shippingOption?.quoteRequired);
  const shippingDisplay = quoteRequired ? SHIPPING_QUOTE_DISPLAY
    : hasFreeShipping(cart, shippingOption, promo) ? 'FREE' : formatMoney(shippingCost);

  return {
    orderId,
    requestedAt,
    invoiceFlow: 'Review and confirm order, then email a secure invoice link.',
    paymentNotice: 'All invoices must be paid before an order is shipped. Orders with unpaid invoices for more than 48 hours may be automatically canceled.',
    researchUseNotice: 'Items requested below are for laboratory research only.',
    customer: {
      firstName: normalizedFirstName,
      lastName: normalizedLastName,
      name: `${normalizedFirstName} ${normalizedLastName}`.trim(),
      email: String(email || '').trim(),
      phone: formattedPhone,
      phoneDigits: getPhoneDigits(formattedPhone),
      shippingStreetAddress: String(streetAddress || '').trim(),
      shippingCity: String(city || '').trim(),
      shippingState: String(state || '').trim().toUpperCase(),
      shippingZip: String(zipCode || '').trim(),
      shippingCountry: country,
      shippingAddress
    },
    pricingVersion: window.JONEZIE_PRICING.VERSION,
    discountLabel: getPricingQuote(cart,promo).discountLabel,
    discountMessage: getPricingQuote(cart,promo).message,
    eligibleItemCount: getPricingQuote(cart,promo).eligibleCount,
    promoCode: promo.isValid ? promo.code : '',
    partnerOffer: promo.partnerCode ? {
      code: promo.code,
      refCode: promo.refCode,
      discountRate: getPricingQuote(cart,promo).codeWins ? .30 : getPricingQuote(cart,promo).automaticBps / 10000,
      attributionPreserved: true,
      reviewStatus: 'Verify active partner code before invoicing',
      rewardNote: 'Partner credit is earned only after full invoice payment'
    } : null,
    referralHandle: getReferralHandle() || null,
    creditRequest: cashRequest?.appliedCents ? {
      code: cashRequest.code,
      amountRequested: cashRequest.appliedCents / 100,
      amountRequestedDisplay: formatMoney(cashRequest.appliedCents / 100),
      reviewStatus: 'Pending balance and code verification before invoicing'
    } : null,
    notes: String(notes || '').trim(),
    shippingMethod: shippingOption ? {
      id: shippingOption.id,
      label: shippingOption.label,
      window: shippingOption.window,
      note: shippingOption.note,
      cost: shippingCost,
      costDisplay: shippingDisplay,
      quoteRequired
    } : null,
    totals: {
      itemCount,
      subtotal,
      subtotalDisplay: formatMoney(subtotal),
      discount: discountAmount,
      discountDisplay: discountAmount > 0 ? `- ${formatMoney(discountAmount)}` : '$0.00',
      shipping: shippingCost,
      shippingDisplay,
      creditRequested: cashRequest?.appliedCents ? cashRequest.appliedCents / 100 : 0,
      creditRequestedDisplay: cashRequest?.appliedCents ? `- ${formatMoney(cashRequest.appliedCents / 100)}` : '$0.00',
      estimatedTotal: total,
      estimatedTotalDisplay: quoteRequired ? `${formatMoney(total)} USD + shipping` : formatMoney(total)
    },
    items: getPricingQuote(cart,promo).lines.map(line => ({
      slug:line.slug,name:line.name,code:line.code,mgOption:line.mgOption,packKey:line.packKey,packLabel:line.packLabel,
      quantity:line.quantity,inventoryStatus:getInventoryLabel(line.inventoryStatus),backorderNote:line.backorderNote,
      unitPrice:line.currentCents/100,unitPriceDisplay:window.JONEZIE_PRICING.money(line.currentCents),
      regularUnitPrice:line.regularCents/100,regularUnitPriceDisplay:window.JONEZIE_PRICING.money(line.regularCents),
      lineTotal:line.lineCents/100,lineTotalDisplay:window.JONEZIE_PRICING.money(line.lineCents),discountBps:line.discountBps
    })),
    includedWithOrder: ['Jonezie Gift'],
    decemberCoolerOffer: new Date().toISOString().slice(0,7)==='2026-12' ? 'December first-order Jonezie Retro Cooler offer; eligibility confirmed during review.' : null,


    pageUrl: window.location.href,
    timezone: String(Intl.DateTimeFormat().resolvedOptions().timeZone || '').trim(),
    locale: String(navigator.language || '').trim(),
    userAgent: String(navigator.userAgent || '').trim()
  };
}

function buildOrderRequestLines(payload) {
  const australia = payload.customer.shippingCountry === 'AU';
  const shippingLine = payload.shippingMethod
    ? `${payload.shippingMethod.label} | ${payload.shippingMethod.window} | ${payload.shippingMethod.costDisplay}`
    : 'Not selected';

  const lines = [
    'New Jonezie order request',
    '',
    `Order ID: ${payload.orderId}`,
    `Submitted At: ${payload.requestedAt}`,
    `Invoice Flow: ${payload.invoiceFlow}`,
    `Payment Notice: ${payload.paymentNotice}`,
    '',
    `Research-use notice: ${payload.researchUseNotice}`,
    '',
    `Customer: ${payload.customer.name || 'Not provided'}`,
    `First Name: ${payload.customer.firstName || 'Not provided'}`,
    `Last Name: ${payload.customer.lastName || 'Not provided'}`,
    `Email: ${payload.customer.email || 'Not provided'}`,
    `Phone: ${payload.customer.phone || 'Not provided'}`,
    `Street Address: ${payload.customer.shippingStreetAddress || 'Not provided'}`,
    `${australia ? 'Suburb or Locality' : 'City'}: ${payload.customer.shippingCity || 'Not provided'}`,
    `${australia ? 'State or Territory' : 'State'}: ${payload.customer.shippingState || 'Not provided'}`,
    `${australia ? 'Postcode' : 'ZIP Code'}: ${payload.customer.shippingZip || 'Not provided'}`,
    `Country: ${australia ? 'Australia' : 'United States'}`,
    `Shipping Address: ${payload.customer.shippingAddress || 'Not provided'}`,
    `Shipping Method: ${shippingLine}`,
    `Promo code: ${payload.promoCode || 'None'}`,
    ...(payload.partnerOffer ? [`Partner attribution: verify code ${payload.partnerOffer.code} before invoicing`,
      ...(payload.partnerOffer.refCode ? [`RefRef tracking code: ${payload.partnerOffer.refCode}`] : []),
      'Partner reward: confirm full invoice payment before issuing Jonezie Cash'] : []),
    ...(payload.creditRequest ? [`Jonezie Cash code: ${payload.creditRequest.code}`,
      `Jonezie Cash requested: ${payload.creditRequest.amountRequestedDisplay}; verify balance before invoicing`] : []),
    '',
    'Order items:'
  ];

  payload.items.forEach((item) => {
    lines.push(`- ${item.name} | ${item.mgOption} | ${item.packLabel} | ${item.inventoryStatus} | Qty ${item.quantity} | ${item.unitPriceDisplay} each | ${item.lineTotalDisplay} total`);
    if (item.backorderNote) lines.push(`  Backorder note: ${item.backorderNote}`);
  });

  lines.push('');
  lines.push(`Subtotal: ${payload.totals.subtotalDisplay}`);
  lines.push(`Discount: ${payload.totals.discountDisplay} (${payload.discountLabel || 'Automatic savings'})`);
  lines.push(`Shipping: ${payload.shippingMethod ? `${payload.totals.shippingDisplay} (${payload.shippingMethod.label})` : '$0.00'}`);
  if (payload.creditRequest) lines.push(`Jonezie Cash requested: ${payload.totals.creditRequestedDisplay} (pending verification)`);
  lines.push(`Estimated Total: ${payload.totals.estimatedTotalDisplay}`);
  lines.push('');
  lines.push(`Included with order: ${payload.includedWithOrder.join(' + ')}`);
  lines.push('');
  lines.push(`Notes: ${payload.notes || 'None'}`);

  return lines;
}

function buildOrderRequestMailtoUrl(payload) {
  const subject = encodeURIComponent(`Jonezie Order Request - ${payload.customer.name || 'Customer'} - ${payload.orderId}`);
  const body = encodeURIComponent(buildOrderRequestLines(payload).join('\n'));
  return `mailto:${ORDER_REQUEST_FALLBACK_EMAIL}?subject=${subject}&body=${body}`;
}

function openOrderRequestMailto(payload) {
  window.location.href = buildOrderRequestMailtoUrl(payload);
}

function renderManualOrderFallback(payload) {
  if (!successCard) return;

  const orderText = buildOrderRequestLines(payload).join('\n');
  const mailtoUrl = buildOrderRequestMailtoUrl(payload);
  successCard.hidden = false;
  successCard.innerHTML = `
    <h2>Finish this order request by email.</h2>
    <p>Your desktop may not have an email app connected, so we built the order request below. Send it to <strong>${escapeHtml(ORDER_REQUEST_FALLBACK_EMAIL)}</strong> and we will review it for invoice follow-up.</p>
    <div class="checkout-manual-actions">
      <a class="button primary" href="${escapeHtml(mailtoUrl)}">Open Email Draft</a>
      <button class="button secondary" type="button" data-copy-order-request>Copy Order Request</button>
    </div>
    <textarea class="checkout-manual-order-text" readonly rows="12">${escapeHtml(orderText)}</textarea>
  `;

  const copyButton = successCard.querySelector('[data-copy-order-request]');
  copyButton?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(orderText);
      setFeedback('Order request copied. Paste it into an email to orders@jonezielabs.com.', 'success');
    } catch {
      const textArea = successCard.querySelector('.checkout-manual-order-text');
      textArea?.focus();
      textArea?.select();
      setFeedback('Select and copy the order request text, then email it to orders@jonezielabs.com.', 'info');
    }
  });
}

function buildOrderRequestSubmission(payload) {
  if (!payload.partnerOffer && !payload.creditRequest) return payload;
  const partner = payload.partnerOffer;
  const credit = payload.creditRequest;
  const notes = [
    payload.notes,
    ...(partner ? [
      `Partner discount code: ${partner.code}`,
      `RefRef tracking code: ${partner.refCode}`,
      'Verify the partner code and discount before invoicing. Award Jonezie Cash only after full Square payment.'
    ] : []),
    ...(credit ? [
      `Jonezie Cash code: ${credit.code}`,
      `Jonezie Cash requested: ${credit.amountRequestedDisplay}`,
      'Verify the balance and record the redemption before sending the Square invoice.'
    ] : [])
  ].filter(Boolean).join('\n');
  return { ...payload, notes };
}

let receiptCallbackSequence=0;
function readOrderReceipt(endpoint,params) {
  return new Promise((resolve,reject)=>{
    const callback='jonezieReceipt'+Date.now()+(++receiptCallbackSequence);
    const url=new URL(endpoint); Object.entries({...params,callback}).forEach(([key,value])=>url.searchParams.set(key,value));
    const script=document.createElement('script');
    let timer;
    const cleanup=()=>{clearTimeout(timer);delete window[callback];script.remove();};
    window[callback]=data=>{cleanup();resolve(data);};
    script.onerror=()=>{cleanup();reject(new Error('Order verification is unavailable. Please try again.'));};
    timer=setTimeout(()=>{cleanup();reject(new Error('Order verification timed out. Please retry.'));},10000);
    script.src=url.href;document.head.appendChild(script);
  });
}
async function submitOrderRequest(payload) {
  const endpoint=getOrderRequestEndpoint();
  if(!endpoint) return {ok:false};
  try {
    const token=Array.from(crypto.getRandomValues(new Uint8Array(16)),byte=>byte.toString(16).padStart(2,'0')).join('');
    payload.receiptToken=token;
    if(isLocalPreview() && endpoint.startsWith('/preview/')) {
      const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(buildOrderRequestSubmission(payload))});
      const accepted=await response.json();
      if(!accepted.ok) throw new Error(accepted.error||'Preview validation failed.');
      return {ok:true,mode:'preview'};
    }
    // Refuse to send to a backend that has not installed the matching pricing release.
    const capabilities=await readOrderReceipt(endpoint,{action:'capabilities'});
    if(!capabilities.ok || capabilities.pricingVersion!==payload.pricingVersion) throw new Error('Checkout is being updated. Please refresh and try again.');
    await fetch(endpoint,{method:'POST',mode:'no-cors',cache:'no-store',credentials:'omit',keepalive:true,
      headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(buildOrderRequestSubmission(payload))});
    for(let attempt=0;attempt<8;attempt++) {
      const receipt=await readOrderReceipt(endpoint,{action:'receipt',orderId:payload.orderId,receiptToken:token});
      if(receipt.ok) return {ok:true,mode:'remote'};
      if(!receipt.pending) throw new Error(receipt.error||'The request could not be accepted. Please refresh checkout.');
      await new Promise(resolve=>setTimeout(resolve,1500));
    }
    throw new Error('We could not verify receipt yet. Your cart is saved. Please contact orders@jonezielabs.com with order '+payload.orderId+' before resubmitting.');
  } catch(error) {
    console.warn('Order request not confirmed.',error);
    return {ok:false,error:error.message};
  }
}

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (isSubmittingOrderRequest) return;

  const cart = getCart();
  if (!cart.length) {
    setFeedback('Your cart is empty. Add products before submitting an order request.', 'error');
    return;
  }

  const phoneIsValid = syncPhoneValidity();
  if (!form.reportValidity() || !phoneIsValid) {
    phoneInput?.reportValidity();
    return;
  }

  isSubmittingOrderRequest = true;
  setFeedback('Submitting order request...', 'pending');
  if (submitButton) submitButton.disabled = true;
  if (clearCartButton) clearCartButton.disabled = true;

  const formData = new FormData(form);
  const firstName = formData.get('customerFirstName') || '';
  const lastName = formData.get('customerLastName') || '';
  const email = formData.get('customerEmail') || '';
  const phone = formData.get('customerPhone') || '';
  const streetAddress = formData.get('shippingStreetAddress') || '';
  const city = formData.get('shippingCity') || '';
  const state = formData.get('shippingState') || '';
  const zipCode = formData.get('shippingZip') || '';
  const country = getShippingCountry();
  const notes = formData.get('customerNotes') || '';
  const promo = getPromoDetails();
  if (promo.isValid && promo.firstOrderOnly && hasRedeemedFirstOrderCode(email, promo.code)) {
    isSubmittingOrderRequest = false;
    if (submitButton) submitButton.disabled = false;
    if (clearCartButton) clearCartButton.disabled = false;
    setFeedback(`${promo.code} has already been used with this email address.`, 'error');
    return;
  }
  const shippingOption = getSelectedShipping(cart);
  const shippingCost = getEffectiveShippingCost(shippingOption, promo, cart);
  const subtotal = cart.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
  const discountAmount = getPromoDiscount(cart, promo);
  const beforeCashCents = Math.round((subtotal - discountAmount + (shippingCost ?? 0)) * 100);
  const cashRequest = getCashRequest(beforeCashCents);
  if (cashRequest.error) {
    isSubmittingOrderRequest = false;
    if (submitButton) submitButton.disabled = false;
    if (clearCartButton) clearCartButton.disabled = false;
    setFeedback(cashRequest.error, 'error');
    cashAmountInput?.focus();
    return;
  }
  const total = (beforeCashCents - cashRequest.appliedCents) / 100;

  const payload = buildOrderRequestPayload({
    cart,
    firstName,
    lastName,
    email,
    phone,
    streetAddress,
    city,
    state,
    zipCode,
    country,
    notes,
    promo,
    shippingOption,
    shippingCost,
    subtotal,
    discountAmount,
    cashRequest,
    total
  });

  const submission = await submitOrderRequest(payload);

  isSubmittingOrderRequest = false;
  if (submitButton) submitButton.disabled = false;
  if (clearCartButton) clearCartButton.disabled = false;

  if (!submission.ok) {
    setFeedback(submission.error || 'We could not submit your order request. Your cart is saved. Please try again or email orders@jonezielabs.com for help.', 'error');
    return;
  }

  if (submission.mode === 'manual-email') {
    window.JONEZIE_ANALYTICS?.orderRequestSubmit(payload);
    if (promo.isValid && promo.firstOrderOnly) markFirstOrderCodeRedeemed(email, promo.code);
    renderManualOrderFallback(payload);
    openOrderRequestMailto(payload);
    setFeedback(
      submission.reason === 'network-error'
        ? 'Automatic submission was blocked. Use the email draft or copy the order request below and send it to orders@jonezielabs.com.'
        : 'Email draft opened if your desktop has a mail app. If nothing opened, use the copy button below and email the order request to orders@jonezielabs.com.',
      'info'
    );
    successCard?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }

  if (submission.reason === 'response-timeout') {
    window.JONEZIE_ANALYTICS?.event('order_request_response_timeout', {
      order_id: String(payload.orderId || '').slice(0, 80)
    });
  }
  window.JONEZIE_ANALYTICS?.orderRequestSubmit(payload);
  if (submission.mode === 'remote' && !submission.reason) {
    window.JONEZIE_TIKTOK_PIXEL?.trackOrderRequest(payload.orderId);
  }
  if (promo.isValid && promo.firstOrderOnly) markFirstOrderCodeRedeemed(email, promo.code);
  submittedOrderSnapshot = buildSubmittedOrderSnapshot(payload);
  document.body.classList.add('checkout-order-complete');
  if (successCard) {
    successCard.hidden = false;
    successCard.innerHTML = `
      <h2>Reminder</h2>
      <p>Please check your inbox and spam folder for your secure invoice link. No payment was collected at checkout.</p>
    `;
  }
  if (form) form.hidden = true;

  clearFeedback();
  setCart([]);
  renderCart();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

clearCartButton?.addEventListener('click', () => {
  if (isSubmittingOrderRequest) return;
  submittedOrderSnapshot = null;
  document.body.classList.remove('checkout-order-complete');
  if (successCard) successCard.hidden = true;
  if (form) form.hidden = false;
  clearFeedback();
  setCart([]);
  renderCart();
});

promoCodeInput?.addEventListener('input', () => {
  if (submittedOrderSnapshot) return;
  window.JONEZIE_STOREFRONT.saveCode(promoCodeInput?.value || '');
  const cart = getCart();
  trackPromoIfValid(getPromoDetails(), cart);
  renderCart();
});

shippingMethodInput?.addEventListener('change', () => {
  if (submittedOrderSnapshot) return;
  shippingChoiceTouched = true;
  const cart = getCart();
  trackShippingIfChanged(cart, getSelectedShipping(cart), getPromoDetails());
  renderCart();
});

[cashCodeInput, cashAmountInput].forEach((input) => input?.addEventListener('input', () => {
  if (!submittedOrderSnapshot) renderCart();
}));

renderCart();

async function loadActivePartnerCodes() {
  try {
    const response = await fetch('affiliate-codes.json?v=20261110b', { cache: 'no-store' });
    if (!response.ok) return;
    const data = await response.json();
    if (!Array.isArray(data.activeCodes)) return;
    for (const value of data.activeCodes) {
      if (!value || typeof value !== 'object') continue;
      const code = String(value.code || '').trim().toUpperCase();
      const refCode = String(value.refCode || '').trim();
      if (!/^[A-Z0-9_-]{4,32}$/.test(code)) continue;
      if (!/^[A-Za-z0-9_-]{4,128}$/.test(refCode)) continue;
      activePartnerCodes.add(code);
      partnerRefCodes.set(code, refCode);
    }
    renderCart();
  } catch (error) {
    console.warn('Partner offers are temporarily unavailable.', error);
  }
}

loadActivePartnerCodes();

// Inline add-on mutates only cart data; contact, shipping, attribution and credit inputs stay mounted.
let addingBacWater = false;
function renderBacOffer(cart) {
  const host=document.querySelector('[data-bac-offer]');
  if(!host) return;
  const offer=window.JONEZIE_PRICING.bacOffer(cart,window.JONEZIE_STOREFRONT.catalog(),getPromoDetails());
  host.hidden=!offer || !!submittedOrderSnapshot;
  if(!offer) { host.replaceChildren(); return; }
  host.innerHTML=`<div class="bac-offer-top"><img src="${escapeHtml(window.jonezieProofPhoto?.(offer.item.slug, offer.item) || offer.item.image)}" alt="" width="52" height="52" /><div><strong>Need BAC Water?</strong><span>10 mL BAC Water</span></div><strong>${window.JONEZIE_PRICING.money(offer.priceCents)}</strong><button type="button" data-add-bac>Add</button></div><p>Optional paid add-on · Does not count toward the 3-item offer.</p>`;
  host.querySelector('[data-add-bac]').addEventListener('click',event=>{
    if(addingBacWater || submittedOrderSnapshot) return;
    addingBacWater=true; event.currentTarget.disabled=true;
    try {
      const latest=getCart();
      const checked=window.JONEZIE_PRICING.bacOffer(latest,window.JONEZIE_STOREFRONT.catalog(),getPromoDetails());
      if(checked) { setCart([...latest,checked.item]); window.JONEZIE_ANALYTICS?.addToCart({...checked.item,quantity:1}); }
      renderCart();
    } finally { addingBacWater=false; }
  });
}
window.addEventListener('jonezie:pricing-updated',()=>{if(!submittedOrderSnapshot)renderCart();});
window.addEventListener('storage',event=>{if(event.key===CART_KEY && !submittedOrderSnapshot)renderCart();});
