(() => {
  if (!document.body.hasAttribute('data-home-seasonal')) return;
  const header = document.querySelector('.site-header-home');
  if (!header || header.hasAttribute('data-holiday-nav')) return;
  header.dataset.holidayNav = window.JONEZIE_HOME_SEASONAL?.navigationEnabled === false ? 'off' : 'on';
  const snow = document.createElement('span');
  snow.className = 'holiday-snow';
  snow.setAttribute('aria-hidden', 'true');
  header.appendChild(snow);
  const cycles = [3.7, 4.3, 3.2, 4.7, 2.9];
  header.querySelectorAll('.december-lights i').forEach((bulb, index) => {
    const glass = document.createElement('b');
    bulb.appendChild(glass);
    bulb.style.setProperty('--glow-speed', `${cycles[Math.floor(index / 4) % cycles.length]}s`);
    // Neighbouring bulbs share a cadence, with staggered peaks; each group has its own period.
    bulb.style.setProperty('--glow-delay', `${-((index % 4) * .34 + Math.floor(index / 4) * .83)}s`);
  });

  const loop = document.querySelector('.promo-loop');
  const ticker = document.querySelector('.promo-ticker');
  const originals = loop ? [...loop.querySelectorAll(':scope > .promo-track')] : [];
  let frame;
  function measureTicker() {
    if (!loop || !ticker || originals.length < 2) return;
    loop.querySelectorAll('[data-holiday-ticker-copy]').forEach(copy => copy.remove());
    const width = originals[0].getBoundingClientRect().width;
    if (!width) return;
    const oldDuration = parseFloat(loop.style.getPropertyValue('--holiday-ticker-duration'));
    const animation = loop.getAnimations?.().find(item => item.animationName === 'holiday-promo-scroll');
    const phase = animation && oldDuration ? (Number(animation.currentTime) % (oldDuration * 1000)) / (oldDuration * 1000) : 0;
    // Keep enough identical copies beyond the viewport even on a wide desktop.
    const copies = Math.max(2, Math.ceil(ticker.clientWidth / width) + 1);
    for (let i = originals.length; i < copies; i++) {
      const copy = originals[0].cloneNode(true);
      copy.dataset.holidayTickerCopy = 'true';
      copy.setAttribute('aria-hidden', 'true');
      copy.inert = true;
      loop.appendChild(copy);
    }
    const duration = width / 32;
    loop.style.setProperty('--holiday-ticker-width', `${width}px`);
    loop.style.setProperty('--holiday-ticker-duration', `${duration}s`);
    loop.dataset.holidayTicker = 'ready';
    if (animation && Number.isFinite(phase)) animation.currentTime = phase * duration * 1000;
  }
  function queueMeasure() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(measureTicker);
  }
  function updateVisibility() {
    const state = document.hidden ? 'paused' : 'running';
    header.style.setProperty('--holiday-play-state', state);
    loop?.style.setProperty('--holiday-play-state', state);
  }
  originals.slice(1).forEach(copy => { copy.inert = true; });
  if (window.ResizeObserver && ticker && originals[0]) {
    const observer = new ResizeObserver(queueMeasure);
    observer.observe(ticker);
    observer.observe(originals[0]);
  } else window.addEventListener('resize', queueMeasure, { passive: true });
  document.addEventListener('jonezie:promo-updated', queueMeasure);
  document.addEventListener('visibilitychange', updateVisibility);
  Promise.resolve(document.fonts?.ready).then(queueMeasure);
  updateVisibility();
})();
