const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm');
const catalog = require('./build-pricing-catalog.cjs')();
const rules = require('../store-pricing.js');
const window = { JONEZIE_CATALOG: catalog, JONEZIE_PRICING: rules };
const context = vm.createContext({ window, console });
for (const file of ['new-label-products.js', 'product-content.js', 'site-library.js', 'product-seo.js']) vm.runInContext(fs.readFileSync(file, 'utf8'), context);
test('every published product uses matching static/runtime schema and trusted public variant prices', () => {
  let variants = 0;
  for (const product of catalog.products) {
    const file = `products/${product.slug}.html`;
    if (!fs.existsSync(file)) continue;
    const html = fs.readFileSync(file, 'utf8');
    const schemas = [...html.matchAll(/<script type="application\/ld\+json" data-product-schema>([\s\S]*?)<\/script>/g)];
    assert.equal(schemas.length, 1, product.slug);
    const schema = JSON.parse(schemas[0][1]);
    assert.deepEqual(schema, JSON.parse(JSON.stringify(window.JONEZIE_PRODUCT_SEO.build(product, catalog))), product.slug);
    const urls = new Set();
    for (const variant of schema['@graph'][0].hasVariant || []) {
      variants++;
      const url = new URL(variant.url), code = url.searchParams.get('variant'), packKey = url.searchParams.get('pack');
      assert(!urls.has(variant.url)); urls.add(variant.url);
      const price = rules.displayPrice({ slug: product.slug, code, packKey, quantity: 1 }, catalog, [], null);
      assert.equal(variant.offers.price, (price.currentCents / 100).toFixed(2));
      const option = product.options.find(o => o.code === code);
      assert.equal(variant.offers.availability.split('/').pop(), ({sold_out:'OutOfStock',backorder:'BackOrder'}[option.inventoryStatus] || 'InStock'));
    }
  }
  assert(variants > 200);
  const ahk = window.JONEZIE_PRODUCT_SEO.build(catalog.products.find(p => p.slug === 'ahk-cu'), catalog)['@graph'][0];
  assert.equal(ahk.hasVariant[0].offers.price, '25.50');
});
test('Reta is a search alias only; public names, metadata and schema retain GLP-3(RT)', () => {
  const product = catalog.products.find(p => p.slug === 'retatrutide');
  assert(product.searchAliases.includes('reta'));
  assert.equal(product.name, 'GLP-3(RT)');
  const schema = window.JONEZIE_PRODUCT_SEO.build(product, catalog)['@graph'][0];
  assert.equal(schema.name, 'GLP-3(RT)');
  for (const entry of [schema, ...schema.hasVariant]) {
    assert(!/reta/i.test(entry.name)); assert(!/reta/i.test(entry.description));
  }
  assert.equal(window.JONEZIE_SITE_LIBRARY.getProductPageTitle(product), 'GLP-3(RT) | Jonezie Labs');
  for (const file of ['script.js', 'nav-search.js']) assert.match(fs.readFileSync(file, 'utf8'), /product\.searchAliases/);
});
