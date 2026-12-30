(() => {
  const stage = document.querySelector('[data-label-reveal] .label-studio');
  if (!stage || !('IntersectionObserver' in window) || !stage.animate) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const control = document.createElement('button');
  control.type = 'button';
  control.className = 'label-motion-toggle';
  control.hidden = true;
  stage.after(control);
  let visible = false, ready = false, paused = false, decoding = false;
  // One closed camera path. The lead shifts from centre to left to right,
  // with the same speed and tangent at both ends. Each base carries its shadow.
  let shots = [];
  function compose() {
    const frames = [[], [], [], []];
    const rear = 71 / 87;
    for (let i = 0; i <= 144; i++) {
      const t = (i % 144) * 2 * Math.PI / 144;
      const turn = Math.sin(t);
      const depth = (1 - Math.cos(t)) / 2;
      const track = 6.2 * turn * (.42 + .94 * depth);
      const west = depth * (1 + turn) / 1.4571;
      const east = depth * (1 - turn) / 1.4571;
      // A cubic ease transfers the foreground to the side vials as a pair.
      const field = depth * depth * (3 - 2 * depth);
      function pose(k, x, y, scale) {
        frames[k].push({transform:'translate3d(' + (x - 50) + '%, ' + y + '%, 0) scale(' + scale + ')'});
      }
      pose(0, track - 1.6 * west, 7.8 * west, rear + .165 * west);
      pose(1, track + 1.6 * east, 7.8 * east, rear + .165 * east);
      pose(2, track, -7.2 * field, 1 - .148 * field);
      frames[3].push({transform:'translate3d(' + (-7.5 * turn) + '%,0,0)',opacity:1 - .22 * depth});
    }
    return ['.west','.east','.center','.label-stage'].map((key, i) =>
      stage.querySelector(key).animate(frames[i], {duration:12000, iterations:Infinity, easing:'linear'}));
  }
  function sync() {
    const enabled = ready && !reduce.matches && !navigator.connection?.saveData;
    const running = enabled && visible && !paused && !document.hidden;
    control.hidden = !enabled;
    control.textContent = paused ? 'Resume label motion' : 'Pause label motion';
    stage.classList.toggle('is-visible', running);
    if (!enabled) {
      shots.forEach(shot => shot.cancel());
      shots = [];
      return;
    }
    if (!shots.length && running) shots = compose();
    shots.forEach(shot => running ? shot.play() : shot.pause());
  }
  control.addEventListener('click', () => { paused = !paused; sync(); });
  document.addEventListener('visibilitychange', sync);
  reduce.addEventListener('change', sync);
  navigator.connection?.addEventListener?.('change',sync);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio >= .25;
    sync();
    if (!visible || decoding) return;
    decoding = true;
    Promise.all(Array.from(stage.querySelectorAll('img'), img => img.decode()))
      .then(() => { ready = true; sync(); })
      .catch(() => { decoding = false; });
  }, {threshold:[0,.25]});
  observer.observe(stage);
})();
