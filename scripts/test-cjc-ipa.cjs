const test = require('node:test');
const assert = require('node:assert/strict');
const build = require('./build-pricing-catalog.cjs');
const pricing = require('../store-pricing.js');

test('CP10 is one 5 + 5 mg single vial with no inferred kit or stock', () => {
  const catalog = build();
  const slug = 'cjc-1295-without-dac-plus-ipamorelin';
  const [product, ...duplicates] = catalog.products.filter(p =>
    p.slug === slug || p.options.some(o => o.code === 'CP10'));
  assert.equal(duplicates.length, 0);
  assert.equal(product.slug, slug);
  assert.equal(product.options.length, 1);
  const [option] = product.options;
  assert.equal(option.mgOption, '10 mg (5 mg + 5 mg)');
  assert.match(product.cardImage, /\/CP10-[a-f0-9]+\.webp$/);
  const item = {slug, code: 'CP10', quantity: 1, packKey: 'singleVialPrice'};
  const price = pricing.displayPrice(item, catalog);
  assert.equal(price.regularCents, 5600);
  assert.equal(price.currentCents, 4760);
  for (const packKey of ['eightVialPrice', 'tenVialPrice']) {
    assert.equal(option[packKey], undefined);
    assert.throws(() => pricing.quote([{...item, packKey}], catalog), /no longer available/);
  }
  assert.equal(option.inventoryStatus, 'in_stock');
  assert.equal(pricing.quote([item], catalog).merchandiseCents, 4760);
  assert.equal(pricing.quote([{...item, quantity: 3}], catalog).merchandiseCents, 11760);
});
