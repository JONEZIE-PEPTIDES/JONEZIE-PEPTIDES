/* One public, catalog-backed schema for both generated HTML and the browser. */
(() => {
  const origin = 'https://www.jonezielabs.com';
  const packs = { singleVialPrice: 'Single Vial', eightVialPrice: '8-Kit', tenVialPrice: 'Full 10-Kit' };
  function build(product, catalog) {
    const library = window.JONEZIE_SITE_LIBRARY;
    const rules = window.JONEZIE_PRICING;
    const name = product.slug === 'retatrutide' ? 'GLP-3(RT)' : library.getProductDisplayName(product);
    const url = library.getProductCanonicalUrl(product.slug);
    const description = library.getProductMetaDescription(product, window.JONEZIE_PRODUCT_CONTENT?.products?.[product.slug]);
    const sourceImage = product.image || 'product-placeholder.svg';
    const image = /^https?:\/\//.test(sourceImage) ? sourceImage : origin + '/' + sourceImage.replace(/^\.?\//, '');
    const variants = [];
    for (const option of product.options || []) {
      if (['hidden', 'test', 'gift', 'complimentary', 'discontinued'].includes(option.inventoryStatus)) continue;
      for (const [packKey, label] of Object.entries(packs)) {
        if (!option[packKey] || rules.cents(option[packKey]) <= 0 || product.hideUntilNewImage) continue;
        // Search pricing is the public one-item offer, never a cart-specific 30% tier or partner code.
        const price = rules.displayPrice({ slug: product.slug, code: option.code, packKey, quantity: 1 }, catalog, [], null);
        const variantUrl = `${url}?variant=${encodeURIComponent(option.code)}&pack=${packKey}`;
        variants.push({
          '@type': 'Product', '@id': variantUrl + '#product',
          name: `${name} | ${option.mgOption} | ${label}`,
          description, image: window.jonezieProofPhoto?.(product.slug, option) ? origin + '/' + window.jonezieProofPhoto(product.slug, option) : image, sku: option.code, productID: `${option.code}-${packKey}`, url: variantUrl,
          size: `${option.mgOption} · ${label}`,
          brand: { '@type': 'Brand', name: 'Jonezie Labs' },
          offers: {
            '@type': 'Offer', url: variantUrl, priceCurrency: 'USD', price: (price.currentCents / 100).toFixed(2),
            availability: 'https://schema.org/' + ({ sold_out: 'OutOfStock', backorder: 'BackOrder' }[option.inventoryStatus] || 'InStock'),
            seller: { '@type': 'Organization', name: 'Jonezie Labs' }
          }
        });
      }
    }
    return { '@context': 'https://schema.org', '@graph': [
      { '@type': variants.length ? 'ProductGroup' : 'Product', '@id': url + '#product', name, description, image, url,
        category: product.category, brand: { '@type': 'Brand', name: 'Jonezie Labs' },
        ...(variants.length ? { productGroupID: product.slug, variesBy: ['https://schema.org/size'], hasVariant: variants } : {}) },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: origin + '/' },
        { '@type': 'ListItem', position: 2, name, item: url }
      ] }
    ] };
  }
  window.JONEZIE_PRODUCT_SEO = { build };
})();
