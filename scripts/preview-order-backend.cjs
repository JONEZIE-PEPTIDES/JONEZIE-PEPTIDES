/* Executes the actual Apps Script source with local test doubles. Never sends email. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const catalog=require('./build-pricing-catalog.cjs')();
const partners=JSON.parse(fs.readFileSync(path.join(root,'affiliate-codes.json'),'utf8'));
const cache=new Map();
function backend() {
  const emails=[];
  const context=vm.createContext({console,MailApp:{sendEmail:email=>emails.push(email)},
    Utilities:{getUuid:()=>require('node:crypto').randomUUID()},
    LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},
    CacheService:{getScriptCache:()=>({put:(key,value)=>cache.set(key,value),get:key=>cache.get(key)})},
    UrlFetchApp:{fetch:url=>({getResponseCode:()=>200,getContentText:()=>JSON.stringify(url.endsWith('affiliate-codes.json')?partners:catalog)})},
    ContentService:{MimeType:{JSON:'json',TEXT:'text',JAVASCRIPT:'javascript'},createTextOutput:value=>({value,setMimeType(){return this;}})}});
  for(const file of ['Pricing.gs','PromoCodes.gs','PricingValidation.gs','Code.gs']) vm.runInContext(fs.readFileSync(path.join(root,'google-apps-script/order-request',file),'utf8'),context,{filename:file});
  return {context,emails};
}
function submit(payload) {
  const {context,emails}=backend();
  const result=JSON.parse(context.doPost({postData:{contents:JSON.stringify(payload)}}).value);
  if(!result.ok) { const saved=cache.get('order-receipt:'+payload.orderId+':'+payload.receiptToken);if(saved)result.error=JSON.parse(saved).error; }
  return {result,emails};
}
if(require.main===module){
  const payload=JSON.parse(fs.readFileSync(0,'utf8'));const output=submit(payload);
  const review=path.join(root,'review');fs.mkdirSync(review,{recursive:true});
  const customer=output.emails.find(email=>email.htmlBody);
  if(customer){fs.writeFileSync(path.join(review,'sample-order-email.html'),customer.htmlBody);fs.writeFileSync(path.join(review,'sample-order-email.txt'),customer.body);}
  fs.writeFileSync(path.join(review,'last-preview-order.json'),JSON.stringify({payload,result:output.result},null,2));
  process.stdout.write(JSON.stringify(output.result));
}
module.exports={backend,submit,catalog};
