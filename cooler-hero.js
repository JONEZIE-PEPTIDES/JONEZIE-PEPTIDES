// Optional motion. The poster, heading and links are independent of this script.
(() => {
  const box = document.querySelector('[data-cooler-clip]');
  const still = box?.querySelector('img');
  if (!still) return;
  // Pick one matched film per visit. Rotation never triggers a second transfer.
  const mobile = matchMedia('(max-width: 850px), (pointer: coarse) and (max-width: 1080px)').matches;
  // Select an animated image on phones before fetching anything. It needs
  // no video autoplay permission, even inside an iOS app web view.
  const phone = /iPhone|iPod|Android.+Mobile|ChatGPT/i.test(navigator.userAgent);
  const imageMode = Boolean(box.dataset.mobileImage && (phone || matchMedia("(max-width: 850px)").matches));
  const url = new URL(imageMode ? box.dataset.mobileImage :
    mobile ? box.dataset.mobileClip : box.dataset.coolerClip,document.baseURI);
  if (url.origin !== location.origin) return;
  box.dataset.selectedClip = url.pathname;

  const preference = matchMedia('(prefers-reduced-motion: reduce), (prefers-reduced-data: reduce)');
  const connection = navigator.connection;
  const limited = () => preference.matches || connection?.saveData ||
    ['slow-2g','2g','3g'].includes(connection?.effectiveType) ||
    connection?.type === 'none' || connection?.downlink < 3 || connection?.rtt > 200;
  function visible() {
    const r = box.getBoundingClientRect();
    return document.visibilityState === 'visible' && r.height > 0 && r.width > 0 &&
      Math.min(innerHeight,r.bottom) - Math.max(0,r.top) >= r.height * .5 &&
      Math.min(innerWidth,r.right) - Math.max(0,r.left) >= r.width * .75;
  }

  const control = document.createElement('button');
  control.type = 'button';
  control.hidden = true;
  control.className = 'cooler-motion-control';
  box.after(control);
  let animation;
  let source, player, holdFrame, deadline, frame, idle, request;
  let state = 'poster', generation = 0, painted = false, explicit = false;
  const useIdle = window.requestIdleCallback && window.cancelIdleCallback;
  function cancel() {
    generation++;
    clearTimeout(deadline);
    if (useIdle) window.cancelIdleCallback(idle);
    else clearTimeout(idle);
    request?.abort();
    request = null;
    if (frame != null) {
      cancelAnimationFrame(frame);
      frame = null;
    }
  }
  function afterIdle(fn) {
    const token = generation;
    const run = () => { if (token === generation) fn(); };
    idle = useIdle ? window.requestIdleCallback(run,{timeout:500}) : setTimeout(run,80);
  }
  function setState(next) {
    state = next;
    const playing = ['playing','suspended'].includes(next);
    const label = playing ? 'Pause motion' : next === 'paused' ? 'Resume motion' : 'Play animation';
    control.hidden = next === 'poster' || (next === 'blocked' && (limited() || imageMode));
    control.toggleAttribute('data-pause',playing);
    control.setAttribute('aria-label',label);
    control.title = label;
    control.textContent = '';
  }
  function stopImage() {
    if (animation) {
      animation.remove();
      animation.removeAttribute('src');
      animation = null;
    }
  }
  function showImage(token) {
    const image = animation = new Image();
    image.alt = '';
    image.setAttribute('aria-hidden','true');
    image.onload = () => {
      if (token !== generation || animation !== image) return;
      if (!visible()) return suspend();
      clearTimeout(deadline);
      box.append(image);
      setState('playing');
    };
    image.onerror = () => { if (token === generation && animation === image) fallback(); };
    image.src = source;
  }
  function fallback() {
    stopImage();
    cancel();
    if (player) {
      const node = player;
      player = null;
      node.pause();
      node.remove();
      node.removeAttribute('src');
      node.load();
    }
    setState('blocked');
  }
  function monitor(node, token) {
    let last = -1;
    const tick = () => {
      if (token !== generation || node !== player || node.ended || node.paused) return;
      if (!visible()) return suspend();
      // WebKit can suppress video-frame callbacks on an initially transparent
      // layer. Observe decoded playback from the document's animation clock.
      if (node.readyState >= 2 && !node.seeking && node.currentTime > 0 && node.currentTime !== last) {
        last = node.currentTime;
        if (state === 'starting') {
          node.style.opacity = '1';
          if (holdFrame) holdFrame.hidden = true;
          setState('playing');
        }
        clearTimeout(deadline);
        deadline = setTimeout(fallback,1800);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }
  let resumeTime = 0;
  function freeze(node) {
    if (!holdFrame) {
      holdFrame = document.createElement('canvas');
      holdFrame.width = node.videoWidth;
      holdFrame.height = node.videoHeight;
      holdFrame.setAttribute('aria-hidden','true');
      box.insertBefore(holdFrame,node);
    }
    holdFrame.getContext('2d').drawImage(node,0,0);
    holdFrame.hidden = false;
    node.style.opacity = '0';
  }
  function makePlayer() {
    const node = document.createElement('video');
    node.width = mobile ? 1280 : 1920;
    node.height = mobile ? 720 : 1080;
    node.loop = true;
    node.setAttribute('muted','');
    node.setAttribute('playsinline','');
    node.setAttribute('webkit-playsinline','');
    node.defaultMuted = node.muted = node.playsInline = true;
    node.disablePictureInPicture = node.disableRemotePlayback = true;
    node.setAttribute('aria-hidden','true');
    node.preload = 'auto';
    for (const name of ['error','stalled','waiting','pause']) node.addEventListener(name, () => {
      if (node !== player || node.ended || !['starting','playing'].includes(state)) return;
      if (name === 'pause' && (!node.paused || state === 'starting')) return;
      if (name === 'waiting' && (state !== 'playing' || node.seeking || node.readyState >= 2)) return;
      if (!visible()) suspend();
      else fallback();
    });
    box.append(node);
    return node;
  }
  function play(src,token) {
    const node = player ||= makePlayer();
    if (node.src !== src) {
      node.style.opacity = '0.01';
      node.autoplay = !explicit;
      node.src = src;
    }
    if (resumeTime && !node.ended) {
      node.currentTime = resumeTime;
      resumeTime = 0;
    }
    // A deliberate tap calls play synchronously, on the same inline element throughout.
    try {
      node.play().then(() => { monitor(node,token); }).catch(error => {
        if (token === generation) fallback();
      });
    } catch { fallback(); }
  }
  function start(tap) {
    cancel();
    if (!visible()) return setState('suspended');
    if (!explicit && limited()) return fallback();
    const token = generation;
    state = 'starting';
    // The still and links remain usable during an authenticated cold start.
    deadline = setTimeout(fallback, explicit || mobile ? 8000 : 3200);
    if (imageMode && source) return showImage(token);
    if (source) return play(source,token);
    if (!imageMode && (tap || (player?.src === url.href && resumeTime))) return play(url.href,token);
    // One same-origin Blob per visit avoids repeated requests on private hosts
    // that answer range requests with the entire MP4. Reuse it on a gesture.
    request = new AbortController();
    fetch(url,{signal:request.signal,mode:'same-origin',cache:'force-cache'})
      .then(response => {
        if (!response.ok) throw Error('Media unavailable');
        return response.blob();
      }).then(blob => {
        if (generation !== token) return;
        request = null;
        if (!blob.size || /^text\//i.test(blob.type)) return fallback();
        if (imageMode) {
          if (!['image/webp','application/octet-stream',''].includes(blob.type)) return fallback();
          source = URL.createObjectURL(blob.slice(0,blob.size,'image/webp'));
          return showImage(token);
        }
        source = URL.createObjectURL(blob.type === 'video/mp4' ? blob : blob.slice(0,blob.size,'video/mp4'));
        if (!visible()) return suspend();
        play(source,token);
      }).catch(() => { if (token === generation) fallback(); });
  }
  function pause(reason) {
    cancel();
    stopImage();
    // WebKit can discard a paused frame and reset the clock when scrolled away.
    if (state === 'playing' && player?.readyState >= 2 && !player.ended) {
      resumeTime = player.currentTime;
      freeze(player);
    }
    setState(reason);
    if (player) { player.autoplay = false; player.pause(); }
  }
  function suspend() {
    if (['starting','playing'].includes(state)) pause('suspended');
  }
  control.addEventListener('click', () => {
    if (state === 'starting' && control.hasAttribute('data-pause')) return pause('paused');
    if (state === 'starting') return;
    if (['playing','suspended'].includes(state)) return pause('paused');
    explicit = true;
    start(true);
  });
  // A protected page may finish loading before the host reveals its web view.
  // Keep the first attempt pending only until the hero becomes visible.
  let waitingForView = false;
  function queueFirstPlay() {
    if (state !== 'poster') return;
    if (limited() || (location.hash && location.hash !== '#top')) {
      waitingForView = false;
      return setState('poster');
    }
    if (!visible()) {
      waitingForView = true;
      return setState('poster');
    }
    waitingForView = false;
    afterIdle(() => {
      if (state !== 'poster') return;
      if (visible() && !limited()) start(false);
      else {
        waitingForView = !limited();
        setState('poster');
      }
    });
  }
  function check() {
    if (!painted) return;
    if (!visible()) suspend();
    else if (waitingForView && state === 'poster') queueFirstPlay();
    else if (state === 'suspended') start(false);
    else if (state === 'paused' && resumeTime && player?.readyState &&
             Math.abs(player.currentTime - resumeTime) > .05) player.currentTime = resumeTime;
  }
  function preferenceChanged() {
    if (!painted) return;
    if (!limited()) { if (state === 'poster') queueFirstPlay(); return; }
    explicit = false;
    if (state !== 'paused') { fallback(); setState('poster'); }
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(check,{threshold:[0,.5,.75,1]}).observe(box);
  }
  window.visualViewport?.addEventListener('resize',check);
  document.addEventListener('visibilitychange',check);
  window.addEventListener('scroll',check,{passive:true});
  window.addEventListener('resize',check);
  window.addEventListener('pagehide', event => {
    suspend();
    if (!event.persisted && source) URL.revokeObjectURL(source);
  });
  window.addEventListener('pageshow',check);
  preference.addEventListener('change',preferenceChanged);
  connection?.addEventListener?.('change',preferenceChanged);
  async function init() {
    try { await still.decode(); } catch { if (!still.naturalWidth) return setState('poster'); }
    requestAnimationFrame(() => requestAnimationFrame(() => {
      painted = true;
      queueFirstPlay();
    }));
  }
  // Slow unrelated resources in a web view must not prevent the first
  // attempt. The decoded poster and two paints remain prerequisites.
  let started = false;
  function boot() {
    if (!started) { started = true; init(); }
  }
  if (document.readyState === 'complete') boot();
  else {
    window.addEventListener('load',boot,{once:true});
    if (imageMode) setTimeout(boot,1200);
  }
})();
