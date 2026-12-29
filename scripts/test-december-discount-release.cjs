const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),cp=require('node:child_process');
const rules=require('../store-pricing.js'),catalog=require('./build-pricing-catalog.cjs')();

test('both HCG strengths and all packs are backordered without changing catalog prices or other inventory',()=>{
 const previous=JSON.parse(cp.execFileSync('git',['show','HEAD:pricing-catalog.json'],{encoding:'utf8'}));
 for(const p of catalog.products){
  const before=previous.products.find(b=>b.slug===p.slug);assert(before,p.slug);
  for(const o of p.options){
   const old=before.options.find(b=>b.code===o.code);assert(old,o.code);
   for(const key of ['singleVialPrice','eightVialPrice','tenVialPrice'])assert.equal(o[key],old[key],o.code+' '+key);
   assert.equal(o.inventoryStatus,p.slug==='hcg'?'backorder':old.inventoryStatus,o.code);
   if(p.slug==='hcg')for(const packKey of ['singleVialPrice','eightVialPrice','tenVialPrice'])assert.equal(rules.resolveItem({slug:p.slug,code:o.code,packKey,quantity:1},catalog).inventoryStatus,'backorder');
  }
 }
 const window={};vm.runInNewContext(fs.readFileSync(require.resolve('../catalog-sheet-sync.js'),'utf8'),{window});
 const c=vm.createContext({window,document:{querySelector:()=>null,querySelectorAll:()=>[]}});
 for(const file of ['catalog-admin-config.js','catalog-admin.js','new-label-products.js','catalog-image-overrides.js'])vm.runInContext(fs.readFileSync(require.resolve('../'+file),'utf8'),c);
 const featured=window.JONEZIE_CATALOG.featured.find(p=>p.slug==='hcg');assert.equal(featured.options.length,2);
 for(const o of featured.options)assert.equal(o.inventoryStatus,'backorder');
});

test('actual staged cloud backend validates new automatic tiers, preserves stronger codes and rejects old totals',{skip:!process.env.SANTASBAG_BACKEND_SOURCE},()=>{
 const source=fs.readFileSync(process.env.SANTASBAG_BACKEND_SOURCE,'utf8'),c=vm.createContext({console});vm.runInContext(source,c);
 c.getTrustedPricingCatalog=()=>catalog;c.getTrustedPartnerCodes=()=>[];
 const p=catalog.products.find(p=>p.slug==='ahk-cu'),code=p.options[0].code;
 for(const [quantity,merchandise] of [[1,2550],[2,5100],[3,6300]]){
  const cart=[{slug:p.slug,code,packKey:'singleVialPrice',quantity}],q=rules.quote(cart,catalog);
  const payload={pricingVersion:rules.VERSION,customer:{name:'Synthetic Preview',email:'preview@example.invalid',shippingCountry:'US'},shippingMethod:{id:'ground-advantage'},items:q.lines.map(l=>({...l,unitPrice:l.currentCents/100,lineTotal:l.lineCents/100})),totals:{subtotal:q.subtotalCents/100,discount:q.discountCents/100,shipping:8,creditRequested:0,estimatedTotal:merchandise/100+8}};
  const canonical=c.validateAndPriceOrder(payload);assert.equal(canonical.totals.estimatedTotal,merchandise/100+8);
  assert.match(c.buildCustomerEmail(canonical),new RegExp('\\$'+(merchandise/100+8).toFixed(2).replace('.','\\.')));
  payload.totals.discount=(quantity>=3?3600:750*quantity)/100;payload.totals.estimatedTotal=quantity*30-payload.totals.discount+8;
  assert.throws(()=>c.validateAndPriceOrder(payload));
 }
 const one={slug:p.slug,code,packKey:'singleVialPrice',quantity:1};
 assert.equal(c.JoneziePricing.quote([one],catalog,{code:'TRIBE',rate:.30,isValid:true}).merchandiseCents,2100);
 c.Logger={log(){}};c.Utilities={getUuid:()=> '0123456789abcdef0123456789abcdef'};c.saveOrderReceipt=()=>{};c.verifyAutomaticSavingsRelease();
});
