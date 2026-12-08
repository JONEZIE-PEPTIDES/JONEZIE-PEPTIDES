(() => {
  if (!document.body.hasAttribute('data-home-seasonal')) return;
  function refresh() {
    document.documentElement.classList.toggle('december-home-active',window.JONEZIE_HOME_SEASONAL?.isActive()===true);
  }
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
