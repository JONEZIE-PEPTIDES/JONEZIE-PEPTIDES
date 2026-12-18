const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const rules=require('../store-pricing.js'),catalog=require('./build-pricing-catalog.cjs')();
const source=fs.readFileSync('product-page.js','utf8');
const selected={slug:'retatrutide',code:'RET20MG',packKey:'eightVialPrice',quantity:1};
const stale={slug:'eloralintide',code:'ELO5MG',packKey:'singleVialPrice',quantity:1};
const live={slug:'ahk-cu',code:'AHK100MG',packKey:'singleVialPrice',quantity:1};
function storefront(saved){const storage=new Map([['jonezie_cart',JSON.stringify(saved)]]),window={JONEZIE_PRICING:rules,JONEZIE_CATALOG:catalog,addEventListener(){}};vm.runInNewContext(fs.readFileSync('storefront-pricing.js','utf8'),{window,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},fetch:()=>Promise.reject(),CustomEvent:function(){}});return{store:window.JONEZIE_STOREFRONT,storage};}
test('unavailable saved item cannot stop purchase pricing and strict order validation still rejects it',()=>{
 assert.throws(()=>rules.quote([stale],catalog),/unavailable/);
 const saved=[stale,selected],{store,storage}=storefront(saved),before=storage.get('jonezie_cart');
 const start=source.indexOf('  function purchasePricingCart()'),end=source.indexOf('\n  function renderSelectionSummary()',start);
 const context={window:{JONEZIE_STOREFRONT:store},getSelectedCartItem:()=>selected,lastAddedSelectionKey:'',cartSelectionKey:i=>`${i.code}:${i.packKey}:${i.quantity}`};vm.createContext(context);vm.runInContext(source.slice(start,end),context);
 const cart=context.purchasePricingCart();assert.equal(cart.length,2);assert(cart.every(i=>i.slug==='retatrutide'));
 assert.doesNotThrow(()=>store.markup(selected,{items:cart}));assert.equal(storage.get('jonezie_cart'),before);
 for(const packKey of ['singleVialPrice','eightVialPrice','tenVialPrice'])assert.match(store.markup({...selected,packKey},{items:cart}),/25% off/);
});
test('malformed saved cart does not break purchase UI or erase saved contents',()=>{for(const saved of [{not:'an array'},null]){const {store,storage}=storefront(saved),before=storage.get('jonezie_cart');assert.equal(store.cart().length,0);assert.doesNotThrow(()=>store.markup(selected));assert.equal(storage.get('jonezie_cart'),before);}});
test('cart product links preserve the chosen strength and pack using canonical catalog routes',()=>{
 const checkout=fs.readFileSync('checkout.js','utf8'),start=checkout.indexOf('function getCartProductUrl('),end=checkout.indexOf('\nfunction getCurrentCatalogCartItem(',start),c={window:{JONEZIE_CATALOG:catalog},URLSearchParams,encodeURIComponent};vm.createContext(c);vm.runInContext(checkout.slice(start,end),c);
 const link=c.getCartProductUrl(selected),url=new URL(link,'https://www.jonezielabs.com/');assert.equal(url.pathname,'/products/retatrutide.html');assert.equal(url.searchParams.get('variant'),'RET20MG');assert.equal(url.searchParams.get('pack'),'eightVialPrice');assert.equal(c.getCartProductUrl({slug:'unknown'}),null);
});
