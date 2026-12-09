/* Generate the server's trusted catalog from the same production data loaders. */
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
function buildCatalog() {
  const window={};
  const context=vm.createContext({window,console,document:{querySelectorAll:()=>[],querySelector:()=>null}});
  for(const file of ['catalog-data.js','catalog-sheet-sync.js','catalog-admin-config.js','catalog-admin.js','new-label-products.js','catalog-image-overrides.js','merch-pricing.js']) vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file});
  return {version:require('../store-pricing.js').VERSION,products:window.JONEZIE_CATALOG.products,merch:window.JONEZIE_MERCH_PRICING};
}
if(require.main===module){
  const catalog=buildCatalog();
  fs.writeFileSync(path.join(root,'pricing-catalog.json'),JSON.stringify(catalog,null,2)+'\n');
  for(const [src,dst] of [['store-pricing.js','Pricing.gs'],['promo-codes.js','PromoCodes.gs']]) fs.copyFileSync(path.join(root,src),path.join(root,'google-apps-script/order-request',dst));
  console.log(`Built trusted pricing catalog: ${catalog.products.length} products, ${catalog.merch.length} merchandise listings.`);
}
module.exports=buildCatalog;
