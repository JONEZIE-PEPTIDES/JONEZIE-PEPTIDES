(() => {
  if (!document.body.hasAttribute('data-home-seasonal')) return;
  function refresh() {
    window.JONEZIE_HOME_SEASONAL?.refresh();
  }
  const lights = document.createElement('span');
  lights.className = 'december-lights';
  lights.setAttribute('aria-hidden', 'true');
  const wire = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  wire.setAttribute('viewBox', '0 0 1000 20');
  wire.setAttribute('preserveAspectRatio', 'none');
  wire.setAttribute('focusable', 'false');
  wire.setAttribute('aria-hidden', 'true');
  const curve = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  curve.setAttribute('class', 'december-wire');
  curve.setAttribute('fill', 'none');
  curve.setAttribute('stroke', '#314939');
  curve.setAttribute('stroke-width', '1.25');
  curve.setAttribute('vector-effect', 'non-scaling-stroke');
  const highlight = curve.cloneNode();
  highlight.setAttribute('class', 'december-wire-highlight');
  wire.append(curve, highlight);
  lights.appendChild(wire);
  const header = document.querySelector('.site-header-home');
  header?.appendChild(lights);
  const cycles = [3.7, 4.3, 3.2, 4.7, 2.9];
  let bulbCount = 0;
  let measuredWidth = 0;
  function fitLights() {
    const width = lights.clientWidth;
    if (!width || width === measuredWidth) return;
    measuredWidth = width;
    // The wire reaches both navigation corners; sockets follow the same curved path.
    const spans = Math.max(2, Math.round(width / 200));
    const spanWidth = width / spans;
    const anchors = Array.from({ length: spans + 1 }, (_, i) => i === 0 || i === spans ? -6 : 4);
    const commands = [`M0 ${anchors[0]}`];
    for (let i = 0; i < spans; i++) {
      commands.push(`Q${(i + .5) * spanWidth} 12 ${(i + 1) * spanWidth} ${anchors[i + 1]}`);
    }
    wire.setAttribute('viewBox', `0 0 ${width} 24`);
    curve.setAttribute('d', commands.join(' '));
    highlight.setAttribute('d', commands.join(' '));
    const count = Math.max(7, Math.round(width / (width <= 760 ? 58 : 80)) + 1);
    if (count !== bulbCount) {
      lights.querySelectorAll('i').forEach(bulb => bulb.remove());
      for (let i = 0; i < count; i++) {
        const bulb = document.createElement('i');
        bulb.appendChild(document.createElement('b'));
        bulb.style.setProperty('--glow-speed', `${cycles[Math.floor(i / 4) % cycles.length]}s`);
        bulb.style.setProperty('--glow-delay', `${-((i % 4) * .34 + Math.floor(i / 4) * .83)}s`);
        lights.appendChild(bulb);
      }
      bulbCount = count;
    }
    const edge = Math.min(26, Math.max(14, width * .025));
    lights.querySelectorAll('i').forEach((bulb, i) => {
      const x = edge + i * (width - edge * 2) / (count - 1);
      const segment = Math.min(spans - 1, Math.floor(x / spanWidth));
      const t = (x - segment * spanWidth) / spanWidth;
      const y = (1 - t) ** 2 * anchors[segment] + 2 * (1 - t) * t * 12 + t ** 2 * anchors[segment + 1];
      bulb.style.setProperty('--light-x', `${x / width * 100}%`);
      bulb.style.setProperty('--light-y', `${y + 4}px`);
    });
  }
  if (window.ResizeObserver && header) new ResizeObserver(fitLights).observe(header);
  else window.addEventListener('resize', fitLights, { passive: true });
  document.addEventListener('jonezie:promo-updated', fitLights);
  document.addEventListener('jonezie:promo-updated', refresh);
  document.addEventListener('visibilitychange', refresh);
  refresh();
  fitLights();
  // Align updates to the minute so open tabs change at Detroit midnight.
  function scheduleRefresh() {
    setTimeout(() => {
      refresh();
      scheduleRefresh();
    }, 60000 - (Date.now() % 60000));
  }
  scheduleRefresh();
})();
