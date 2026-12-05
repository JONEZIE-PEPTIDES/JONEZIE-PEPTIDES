(() => {
  if (!document.body.hasAttribute('data-home-seasonal')) return;
  const row = document.querySelector('[data-home-discount]');
  const button = document.querySelector('[data-home-copy-code]');
  const status = document.querySelector('[data-home-code-status]');
  const fallback = document.querySelector('[data-home-code-fallback]');
  let currentCode = '';
  let statusTimer;
  function refresh() {
    const active = window.JONEZIE_HOME_SEASONAL?.isActive() === true;
    document.documentElement.classList.toggle('december-home-active', active);
    const promo = window.JONEZIE_PROMO?.getActivePromo();
    const valid = Boolean(promo?.code && Number(promo.rate) > 0 && window.JONEZIE_PROMO.isPromoActive(promo));
    if (row) row.hidden = !valid;
    if (valid) {
      currentCode = promo.code;
      button.textContent = currentCode;
      button.setAttribute('aria-label', `Copy discount code ${currentCode}`);
      document.querySelector('[data-home-discount-copy]').textContent = `${Math.round(promo.rate * 100)}% off sitewide`;
    }
  }
  button?.addEventListener('click', async () => {
    if (!currentCode) return;
    clearTimeout(statusTimer);
    status.textContent = '';
    fallback.hidden = true;
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(currentCode);
      status.textContent = 'Copied!';
      statusTimer = setTimeout(() => { status.textContent = ''; }, 4000);
    } catch {
      fallback.value = currentCode;
      fallback.hidden = false;
      status.textContent = 'Select and copy the code below.';
      fallback.focus();
      fallback.select();
    }
  });
  const lights = document.createElement('span');
  lights.className = 'december-lights';
  lights.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 20; i++) {
    const bulb = document.createElement('i');
    const t = ((i % 5) + .5) / 5;
    bulb.style.setProperty('--light-x', `${(i + .5) * 5}%`);
    bulb.style.setProperty('--light-y', `${5 + 20 * t * (1 - t)}px`);
    lights.appendChild(bulb);
  }
  const wire = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  wire.setAttribute('viewBox', '0 0 1000 20');
  wire.setAttribute('preserveAspectRatio', 'none');
  wire.setAttribute('focusable', 'false');
  wire.setAttribute('aria-hidden', 'true');
  const curve = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  curve.setAttribute('d', 'M0 2 Q125 12 250 2 Q375 12 500 2 Q625 12 750 2 Q875 12 1000 2');
  curve.setAttribute('fill', 'none');
  curve.setAttribute('stroke', '#314939');
  curve.setAttribute('stroke-width', '1.25');
  curve.setAttribute('vector-effect', 'non-scaling-stroke');
  wire.appendChild(curve);
  lights.appendChild(wire);
  document.querySelector('.site-header-home')?.appendChild(lights);
  document.addEventListener('jonezie:promo-updated', refresh);
  document.addEventListener('visibilitychange', refresh);
  refresh();
  setInterval(refresh, 15000); // Expire an already-open static page at the Detroit date boundary.
})();
