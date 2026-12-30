const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const code = read('new-labels.js');
const window = {};
vm.runInNewContext(read('new-label-products.js'), { window });
const approved = window.JONEZIE_NEW_LABELS;
assert.equal(new Set(approved.map(item => item.slug)).size, approved.length);
assert(!approved.some(item => item.image.endsWith('/tirzepatide.webp')));
const totalBytes = approved.reduce((n, item) => n + fs.statSync(path.join(root, item.thumbnail)).size, 0);
assert(totalBytes < 410000);

const html = read('index.html');
assert(html.indexOf('trust-section-home section-shell') < html.indexOf('id="new-labels"'));
assert(html.indexOf('id="new-labels"') < html.indexOf('id="featured"'));
assert(html.indexOf('id="featured"') < html.indexOf('data-shipping-countdown'));
assert.match(html, /class="label-reveal-link" href="catalog.html">Explore the new look<\/a>/);
const strip = html.split('id="new-labels"')[1].split('</section>')[0];
assert.match(strip, /class="label-studio" aria-hidden="true" inert/);
assert.doesNotMatch(strip, /video|label-reveal-rain|<button/);
assert.equal(strip.match(/<img /g).length, 3);
let bytes = 0;
for (const [side, sku] of [['west','M210MG'], ['center','TES5MG'], ['east','B113000MCG']]) {
  const tag = strip.split('class="label-vial ' + side + '">')[1].split('>')[0];
  assert.match(tag, /loading="lazy"/);
  const src = tag.match(/src="([^"]+)"/)[1];
  assert(src.startsWith('assets/products/optical/' + sku + '-'));
  bytes += fs.statSync(path.join(root, src.split('?')[0])).size;
}
assert(bytes < 160000);
assert.match(read('new-labels.css'), /prefers-reduced-motion:\s*reduce/);

require('node:test')('Studio loop respects visibility, explicit pause and motion preferences', async () => {
  const events = {};
  const control = { addEventListener(type, fn) { events[type] = fn; } };
  const reduce = { matches: false, addEventListener(type, fn) { events.reduce = fn; } };
  const connection = { saveData: false, addEventListener(type, fn) { events.data = fn; } };
  const shots = new Map();
  const stage = {
    animate() {}, after(button) { assert.equal(button, control); },
    classList: { toggle() {} },
    querySelectorAll() { return [{ decode: () => Promise.resolve() }]; },
    querySelector(key) {
      return { animate(frames, timing) {
        assert.equal(timing.duration, 12000);
        assert.equal(timing.iterations, Infinity);
        assert.deepEqual(frames[0], frames.at(-1));
        assert.notDeepEqual(frames[0], frames[frames.length >> 1]);
        return {
          play() { shots.set(key, 'running'); },
          pause() { shots.set(key, 'paused'); },
          cancel() { shots.delete(key); }
        };
      } };
    }
  };
  const document = {
    querySelector: () => stage, createElement: () => control,
    addEventListener(type, fn) { events[type] = fn; }
  };
  class IntersectionObserver {
    constructor(fn) { events.view = fraction => fn([{ isIntersecting: fraction > 0, intersectionRatio: fraction }]); }
    observe(target) { assert.equal(target, stage); }
  }
  vm.runInNewContext(code, { window: { IntersectionObserver }, IntersectionObserver,
    document, matchMedia: () => reduce, navigator: { connection } });
  function expect(state) {
    assert.equal(shots.size, state ? 4 : 0);
    for (const value of shots.values()) assert.equal(value, state);
  }
  expect(null);
  events.view(.1); expect(null);
  events.view(1); expect(null);
  await new Promise(resolve => setImmediate(resolve));
  expect('running');
  events.view(0); expect('paused');
  events.view(1); expect('running');
  document.hidden = true; events.visibilitychange(); expect('paused');
  document.hidden = false; events.visibilitychange(); expect('running');
  events.click(); events.view(0); events.view(1); expect('paused');
  events.click(); expect('running');
  reduce.matches = true; events.reduce(); expect(null); assert(control.hidden);
  reduce.matches = false; events.reduce(); expect('running');
  connection.saveData = true; events.data(); expect(null); assert(control.hidden);
});
