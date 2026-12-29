const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const rules=require('../store-pricing.js');
const {catalog,backend,submit}=require('./preview-order-backend.cjs');
const item=(slug='ahk-cu',qty=1,packKey='singleVialPrice')=>({slug,code:catalog.products.find(p=>p.slug===slug).options[0].code,quantity:qty,packKey});
const partner={code:'ZLEONARD',rate:.30,isValid:true,partnerCode:true,refCode:'eorqkxp904'};
const code50={code:'MILKO',rate:.50,isValid:true};
test('$30 display, exact support, both tier directions and rounding',()=>{
  let price=rules.displayPrice(item(),catalog,[]);
  assert.equal(price.regularCents,3000);assert.equal(price.currentCents,2550);assert.equal(price.support,'$21.00 each when you mix & match 3+ eligible items.');
  for(const [qty,amount] of [[1,2550],[2,5100],[3,6300],[2,5100]]) assert.equal(rules.quote([item('ahk-cu',qty)],catalog).merchandiseCents,amount);
  price=rules.displayPrice(item(),catalog,[item('ahk-cu',3)]);assert.equal(price.currentCents,2100);assert.equal(price.support,'30% savings applied');
  assert.equal(rules.quote([item('bac-water',3)],catalog).merchandiseCents,2574);
});
test('mixed variants, repeated quantities, kits count once, gifts never count',()=>{
  const mixed=[item(),item('bac-water'),item('bpc-157')];assert.equal(rules.quote(mixed,catalog).eligibleCount,2);
  assert.equal(rules.quote([item('ahk-cu',2),item('bac-water')],catalog).discountBps,1500);
  assert.equal(rules.quote([item('ahk-cu',2),item('bpc-157')],catalog).discountBps,3000);
  assert.equal(rules.quote([item('ahk-cu',1,'eightVialPrice')],catalog).eligibleCount,1);
  assert.equal(rules.quote([item(),{...item('bac-water'),complimentary:true}],catalog).eligibleCount,1);
});
test('partner attribution wins at 30%, automatic wins the 30% tie, stronger code has no threshold incentive',()=>{
  let q=rules.quote([item()],catalog,partner);assert.equal(q.merchandiseCents,2100);assert.equal(q.codeWins,true);
  q=rules.quote([item('ahk-cu',3)],catalog,partner);assert.equal(q.merchandiseCents,6300);assert.equal(q.codeWins,false);
  assert.equal(rules.displayPrice(item(),catalog,[item()],code50).support,'');
  assert.equal(rules.quote([item('ahk-cu',3)],catalog,code50).merchandiseCents,4500);
});
test('BAC offer quotes post-add price, hides for empty, already purchased, merch only, unavailable',()=>{
  const two=[item('ahk-cu',2)];const offer=rules.bacOffer(two,catalog);assert.equal(offer.priceCents,858);
  const after=two.concat([offer.item]);assert.equal(rules.quote(after,catalog).merchandiseCents,5958);
  assert.equal(rules.quote(two,catalog).merchandiseCents,5100);assert.equal(rules.bacOffer(after,catalog),null);assert.equal(rules.bacOffer([],catalog),null);
  const merch=catalog.merch[0];assert.equal(rules.bacOffer([{slug:merch.slug,code:merch.options[0].code,packKey:'merch_one_size',quantity:1}],catalog),null);
  const sold=JSON.parse(JSON.stringify(catalog));sold.products.find(p=>p.slug==='bac-water').options[0].inventoryStatus='sold_out';assert.equal(rules.bacOffer(two,sold),null);
});
function payload(cart=[item('ahk-cu',3),item('bac-water')],promo=partner,credit=500){
  const q=rules.quote(cart,catalog,promo);const total=q.merchandiseCents+800-credit;
  return {orderId:'JL-TEST-'+Math.random().toString(36).slice(2),receiptToken:'0123456789abcdef0123456789abcdef',pricingVersion:rules.VERSION,
    customer:{firstName:'Taylor',lastName:'Preview',name:'Taylor Preview',email:'preview@example.com',shippingCountry:'US',shippingStreetAddress:'123 Example St',shippingCity:'New York',shippingState:'NY',shippingZip:'10001'},
    promoCode:promo?.code||'',partnerOffer:promo?.partnerCode?promo:null,referralHandle:'preview-referral',
    creditRequest:credit?{code:'TEST-CREDIT',amountRequested:credit/100,amountRequestedDisplay:rules.money(credit)}:null,
    shippingMethod:{id:'ground-advantage',label:'USPS Ground Advantage',window:'2-5 business days',cost:8,costDisplay:'$8.00'},
    discountLabel:q.discountLabel,discountMessage:q.message,decemberCoolerOffer:'December first-order offer',
    items:q.lines.map(line=>({...line,unitPrice:line.currentCents/100,unitPriceDisplay:rules.money(line.currentCents),lineTotal:line.lineCents/100,lineTotalDisplay:rules.money(line.lineCents)})),
    totals:{subtotal:q.subtotalCents/100,discount:q.discountCents/100,shipping:8,creditRequested:credit/100,estimatedTotal:total/100,
      subtotalDisplay:rules.money(q.subtotalCents),discountDisplay:'- '+rules.money(q.discountCents),shippingDisplay:'$8.00',creditRequestedDisplay:'- '+rules.money(credit),estimatedTotalDisplay:rules.money(total)},includedWithOrder:['Free 10 mL BAC Water','Free vial cap cover']};
}
test('server validates trusted prices; customer HTML/plain text and staff emails share totals and separate paid water/gift',()=>{
  const p=payload();const output=submit(p);assert.equal(output.result.ok,true);assert.equal(output.emails.length,2);
  for(const email of output.emails){assert.match(email.body,/\$73\.06/);assert.match(email.body,/Jonezie Gift/);assert.doesNotMatch(email.body,/Free 10 mL|Free vial cap/);}
  const customer=output.emails[1];assert.match(customer.body,/BAC Water.*\$7\.06/);assert.match(customer.htmlBody,/BAC Water/);assert.match(customer.htmlBody,/Jonezie Gift/);assert.match(customer.htmlBody,/\$73\.06/);
  const canonical=backend().context.validateAndPriceOrder(p);assert.equal(canonical.partnerOffer.refCode,partner.refCode);assert.equal(canonical.partnerOffer.attributionPreserved,true);
  assert.equal(canonical.totals.creditRequested,5);assert.equal(canonical.totals.discount,30.03);
});
test('server rejects stale prices, unknown SKU, spoofed shipping, gifts as paid items and retired VIXEN',()=>{
  for(const change of [p=>p.totals.estimatedTotal=1,p=>p.items[0].code='BAD',p=>p.totals.shipping=0,p=>p.items[0].complimentary=true,p=>p.promoCode='VIXEN']){
    const p=payload();change(p);const {context}=backend();assert.throws(()=>context.validateAndPriceOrder(p));
  }
});
test('catalog prices replace stale saved-cart values and do not mutate the cart',()=>{
  const cart=[{...item(),unitPrice:.01}];assert.equal(rules.quote(cart,catalog).subtotalCents,3000);assert.equal(cart[0].unitPrice,.01);
});
test('server receipt deduplicates retries',()=>{
  const p=payload();assert.equal(submit(p).emails.length,2);assert.equal(submit(p).emails.length,0);
});
test('retired selection migration keeps cart and unrelated code/history records',()=>{
  const data=new Map([['jonezie_cart',JSON.stringify([item()])],['jonezie_promo_code','VIXEN'],['jonezie_first_order_code_redeemed_emails','historical VIXEN record']]);
  const window={addEventListener(){}};const localStorage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
  vm.runInNewContext(fs.readFileSync(require.resolve('../storefront-pricing.js'),'utf8'),{window,localStorage,fetch:()=>Promise.reject(),CustomEvent:function(){}});
  assert.equal(data.has('jonezie_promo_code'),false);assert.ok(data.has('jonezie_cart'));assert.ok(data.has('jonezie_first_order_code_redeemed_emails'));
});
test('different strengths count together, merchandise eligibility is preserved, no shipping threshold inflation',()=>{
  const p=catalog.products.find(p=>p.slug==='semaglutide');
  const mixed=p.options.slice(0,2).map((o,index)=>({slug:p.slug,code:o.code,packKey:'singleVialPrice',quantity:index+1}));
  assert.equal(rules.quote(mixed,catalog).eligibleCount,3);
  const merch=catalog.merch[0];
  assert.equal(rules.quote([{slug:merch.slug,code:merch.options[0].code,packKey:'merch_one_size',quantity:1}],catalog).discountBps,1500);
});
test('server preserves free Priority and partner Ground thresholds, separate credits and Australia quotes',()=>{
  const {context}=backend();
  const p=payload([item('ahk-cu',10,'tenVialPrice')],partner,2000);
  const q=rules.quote(p.items,catalog,partner);
  p.shippingMethod={id:'priority-mail',label:'USPS Priority Mail'};
  p.totals.shipping=0;p.totals.estimatedTotal=q.merchandiseCents/100-20;
  let canonical=context.validateAndPriceOrder(p);assert.equal(canonical.shippingMethod.cost,0);assert.equal(canonical.totals.shippingDisplay,'FREE');
  p.shippingMethod.id='ground-advantage';canonical=context.validateAndPriceOrder(p);assert.equal(canonical.shippingMethod.cost,0);
  p.customer.shippingCountry='AU';p.shippingMethod.id='australia-quote';p.totals.shipping=null;
  canonical=context.validateAndPriceOrder(p);assert.equal(canonical.totals.shipping,null);assert.match(canonical.totals.estimatedTotalDisplay,/USD \+ shipping/);
});
test('receipt endpoint confirms backend version and rejects arbitrary JSONP callback names',()=>{
  const {context}=backend();
  let result=context.doGet({parameter:{action:'capabilities',callback:'jonezieReceipt123'}}).value;
  assert.match(result,/20261208-tiers2/);
  result=context.doGet({parameter:{action:'capabilities',callback:'alert(1)'}}).value;
  assert.equal(JSON.parse(result).ok,false);
});
module.exports={payload};

test('already-open legacy checkouts are received, repriced and mailed without the retired code',()=>{
  const legacy=payload([item('ahk-cu',2)],null,0);
  delete legacy.pricingVersion;delete legacy.receiptToken;
  legacy.promoCode='VIXEN';legacy.totals.estimatedTotal=44;
  const {result,emails}=submit(legacy);
  assert.equal(result.ok,true);assert.equal(emails.length,2);
  assert.match(emails[1].body,/\$59\.00/);assert.doesNotMatch(emails[1].body,/VIXEN/);
  assert.match(emails[0].body,/older checkout tab/);
});

test('BAC Water never unlocks the tier; it receives the tier earned by other items',()=>{
  const two=[item('ahk-cu',2)];
  const withWater=two.concat([item('bac-water',10)]);
  const q=rules.quote(withWater,catalog);
  assert.equal(q.eligibleCount,2);assert.equal(q.discountBps,1500);
  assert.equal(q.message,'15% savings applied. Add 1 more eligible item for 30% off.');
  assert.equal(rules.quote([item('bac-water',3)],catalog).eligibleCount,0);
  const three=[item('ahk-cu',3)];
  assert.equal(rules.bacOffer(three,catalog).priceCents,706);
  assert.equal(rules.quote(three.concat([item('bac-water')]),catalog).eligibleCount,3);
  assert.equal(rules.quote(three.concat([item('bac-water')]),catalog).merchandiseCents,7006);
  assert.equal(rules.bacOffer(two,catalog,partner).priceCents,706);
  assert.equal(rules.quote(two.concat([item('bac-water')]),catalog,partner).codeWins,true);
});
