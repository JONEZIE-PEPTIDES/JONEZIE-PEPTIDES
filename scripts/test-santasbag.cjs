const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),cp=require('node:child_process');
const root=path.resolve(__dirname,'..'),rules=require('../store-pricing.js'),codes=require('../promo-codes.js'),{backend,catalog}=require('./preview-order-backend.cjs');
const start=Date.parse('2026-12-23T00:00:00-05:00'),end=Date.parse('2026-12-26T00:00:00-05:00'),during=start+3600000;
const item=(quantity=1,packKey='singleVialPrice')=>({slug:'ahk-cu',code:'AHKCU100',quantity,packKey});
// Use the trusted catalog's stable code rather than a hand-written SKU.
const ahk=catalog.products.find(p=>p.slug==='ahk-cu');
function paid(quantity=1,packKey='singleVialPrice'){return{...item(quantity,packKey),code:ahk.options[0].code};}
function dateAt(at){return class extends Date{static now(){return at;}};}
function client(at){
 const store=new Map(),window={JONEZIE_PRICING:rules,JONEZIE_CATALOG:catalog,dispatchEvent(){},addEventListener(){}};
 const c=vm.createContext({window,Date:dateAt(at),CustomEvent:class{},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},fetch:async()=>({ok:true,json:async()=>({activeCodes:[]})})});
 for(const file of ['promo-codes.js','storefront-pricing.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),c,{filename:file});
 return window.JONEZIE_STOREFRONT;
}
function server(at,source){
 let c;
 if(source){c=vm.createContext({console,Date:dateAt(at)});vm.runInContext(source,c);}
 else {c=backend().context;vm.runInContext('Date.now=function(){return '+at+';}',c);}
 c.getTrustedPartnerCodes=()=>[];c.getTrustedPricingCatalog=()=>catalog;return c;
}
test('SANTASBAG halves regular catalog prices at both automatic tiers, without stacking',()=>{
 const offer=client(during).promo(' santasbag ');assert.equal(offer.isValid,true);assert.equal(offer.code,'SANTASBAG');
 for(const quantity of [1,2,3,5]){
  const q=rules.quote([paid(quantity)],catalog,offer);assert.equal(q.subtotalCents,3000*quantity);assert.equal(q.merchandiseCents,1500*quantity);assert.equal(q.discountBps,5000);assert.equal(q.codeWins,true);assert.equal(q.lines[0].currentCents,1500);
 }
 assert.equal(rules.quote([paid()],catalog).merchandiseCents,2250);assert.equal(rules.quote([paid(3)],catalog).merchandiseCents,5400);
 const display=rules.displayPrice(paid(),catalog,[],offer);assert.equal(display.regularCents,3000);assert.equal(display.currentCents,1500);assert.equal(display.support,'');
});
test('kits use their original pack prices; paid BAC Water discounts, gifts and shipping do not inflate discounts',()=>{
 const offer=client(during).promo('SANTASBAG');
 for(const packKey of ['eightVialPrice','tenVialPrice']){const q=rules.quote([paid(1,packKey)],catalog,offer);assert.equal(q.lines[0].currentCents,Math.round(q.lines[0].regularCents/2));assert.equal(q.eligibleCount,1);}
 const water=catalog.products.find(p=>p.slug==='bac-water'),cart=[paid(2),{slug:water.slug,code:water.options[0].code,packKey:'singleVialPrice',quantity:1},{gift:true,quantity:10}],q=rules.quote(cart,catalog,offer);
 assert.equal(q.eligibleCount,2);assert.equal(q.lines.length,2);for(const line of q.lines)assert.equal(line.currentCents,Math.round(line.regularCents/2));assert.equal(offer.freeShipping,false);
});
test('frontend and server enforce the exact Eastern start and expiry boundary',()=>{
 assert.equal(new Date(end).toISOString(),'2026-12-26T05:00:00.000Z');
 for(const [at,valid] of [[start-1,false],[start,true],[end-1,true],[end,false],[end+1,false]]){
  const p=client(at).promo('SANTASBAG');assert.equal(p.isValid,valid);
  const c=server(at);if(valid)assert.equal(c.trustedOrderPromo('santasbag').rate,.5);else assert.throws(()=>c.trustedOrderPromo('SANTASBAG'),/not active/);
  if(!valid){assert.equal(rules.quote([paid()],catalog,p).merchandiseCents,2250);assert.equal(rules.quote([paid(3)],catalog,p).merchandiseCents,5400);}
 }
});
function checkOrder(c){
 const offer=c.trustedOrderPromo('SANTASBAG'),q=rules.quote([paid(3)],catalog,offer);
 const p={orderId:'JL-20261223120000-SB01',receiptToken:'0123456789abcdef0123456789abcdef',requestedAt:new Date(during).toISOString(),pricingVersion:rules.VERSION,promoCode:'SANTASBAG',notes:'',customer:{name:'Synthetic Preview',firstName:'Synthetic',lastName:'Preview',email:'preview@example.invalid',phone:'2025550100',shippingCountry:'US',shippingStreetAddress:'123 Example St',shippingCity:'Sample',shippingState:'NY',shippingZip:'10001'},shippingMethod:{id:'ground-advantage',label:'USPS Ground Advantage',cost:8},items:q.lines.map(l=>({...l,unitPrice:l.currentCents/100,lineTotal:l.lineCents/100})),totals:{subtotal:90,discount:45,shipping:8,creditRequested:0,estimatedTotal:53}};
 const validated=c.validateAndPriceOrder(p);assert.equal(validated.totals.discount,45);assert.equal(validated.totals.shipping,8);assert.equal(validated.totals.estimatedTotal,53);assert.equal(validated.discountLabel,'SANTASBAG');
 assert.match(c.buildAdminEmail(validated),/SANTASBAG/);assert.match(c.buildCustomerEmail(validated),/\$53\.00/);
 const stacked=JSON.parse(JSON.stringify(p));stacked.totals.discount=63;stacked.totals.estimatedTotal=35;assert.throws(()=>c.validateAndPriceOrder(stacked));
}
test('trusted order validation and staff/customer summaries agree; stacked request totals are rejected',()=>checkOrder(server(during)));
test('existing code definitions and the modular backend copy remain unchanged except SANTASBAG',()=>{
 const before={};vm.createContext(before);vm.runInContext(cp.execFileSync('git',['show','HEAD:promo-codes.js'],{cwd:root,encoding:'utf8'}),before);
 const current=JSON.parse(JSON.stringify(codes)),prior=JSON.parse(JSON.stringify(before.JoneziePromoCodes));delete current.SANTASBAG;delete prior.SANTASBAG;assert.deepEqual(current,prior);
 assert.equal(fs.readFileSync(path.join(root,'promo-codes.js'),'utf8'),fs.readFileSync(path.join(root,'google-apps-script/order-request/PromoCodes.gs'),'utf8'));
});
test('actual backed-up cloud backend accepts the same price and rejects the expired code',{skip:!process.env.SANTASBAG_BACKEND_SOURCE},()=>{
 const source=fs.readFileSync(process.env.SANTASBAG_BACKEND_SOURCE,'utf8');new vm.Script(source);
 checkOrder(server(during,source));assert.throws(()=>server(end,source).trustedOrderPromo('SANTASBAG'),/not active/);
});
