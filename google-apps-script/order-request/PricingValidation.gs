/* Server-only: never trust prices, gift flags, discount rates or referral IDs from the browser. */
function getTrustedPricingCatalog() {
  const url = 'https://raw.githubusercontent.com/JONEZIE-PEPTIDES/JONEZIE-PEPTIDES/main/pricing-catalog.json';
  const response = UrlFetchApp.fetch(url, {muteHttpExceptions:true});
  if (response.getResponseCode() !== 200) throw new Error('The pricing catalog is unavailable. Please retry.');
  const data = JSON.parse(response.getContentText());
  if (data.version !== JoneziePricing.VERSION || !Array.isArray(data.products)) throw new Error('Pricing is being updated. Please refresh checkout.');
  return data;
}
function getTrustedPartnerCodes() {
  const response=UrlFetchApp.fetch('https://raw.githubusercontent.com/JONEZIE-PEPTIDES/JONEZIE-PEPTIDES/main/affiliate-codes.json',{muteHttpExceptions:true});
  if(response.getResponseCode()!==200) throw new Error('Partner code verification is unavailable. Please retry.');
  return JSON.parse(response.getContentText()).activeCodes || [];
}
function trustedOrderPromo(code) {
  code=String(code||'').trim().toUpperCase();
  if(code==='VIXEN') throw new Error('This retired code is not active. Refresh checkout for automatic savings.');
  if(!code) return {code:'',rate:0,isValid:false};
  const partner=getTrustedPartnerCodes().find(entry=>entry.code===code);
  if(partner) return {code:code,rate:.30,isValid:true,partnerCode:true,refCode:partner.refCode};
  const def=JoneziePromoCodes[code];
  const now=Date.now();
  if(!def || def.active===false || def.startsAt && now<Date.parse(def.startsAt) || def.endsAt && now>=Date.parse(def.endsAt)
    || def.durationHours && (now<Date.parse(def.enabledAt) || now>=Date.parse(def.enabledAt)+def.durationHours*3600000)) throw new Error('This code is not active. Refresh checkout.');
  return Object.assign({},def,{code:code,isValid:true});
}
// Preserve requests from already-open checkout tabs during and after the release.
// Their prices are replaced with the current trusted quote before staff/customer mail.
function upgradeLegacyCheckoutOrder(payload) {
  const code=String(payload.promoCode||'').trim().toUpperCase();
  payload=Object.assign({},payload,{promoCode:code==='VIXEN'?'':code});
  const catalog=getTrustedPricingCatalog(),promo=trustedOrderPromo(payload.promoCode);
  const quote=JoneziePricing.quote(payload.items||[],catalog,promo);
  if(!quote.lines.length) throw new Error('This request has no available paid items.');
  const method=payload.shippingMethod||{},australia=payload.customer&&payload.customer.shippingCountry==='AU';
  const prices={'ground-advantage':800,'priority-mail':1225,'ups-2nd-day-air':2500,'backorder-fulfillment':2900};
  if(!australia && !Object.prototype.hasOwnProperty.call(prices,method.id)) throw new Error('A valid shipping method is required.');
  const free=!australia&&(promo.freeShipping||method.id==='priority-mail'&&quote.merchandiseCents>100000||method.id==='ground-advantage'&&promo.partnerCode&&quote.merchandiseCents>=15000);
  const shipping=australia||free?0:prices[method.id];
  const credit=payload.creditRequest?Math.min(JoneziePricing.cents(payload.creditRequest.amountRequested),quote.merchandiseCents+shipping):0;
  return Object.assign({},payload,{pricingVersion:JoneziePricing.VERSION,legacyCheckout:true,
    receiptToken:Utilities.getUuid().replace(/-/g,''),
    items:quote.lines.map(line=>Object.assign({},line,{unitPrice:line.currentCents/100,lineTotal:line.lineCents/100})),
    totals:{subtotal:quote.subtotalCents/100,discount:quote.discountCents/100,shipping:australia?null:shipping/100,
      creditRequested:credit/100,estimatedTotal:(quote.merchandiseCents+shipping-credit)/100},
    notes:[payload.notes,'Current automatic pricing was verified for this request from an older checkout tab. Confirm the final invoice with the customer before payment.'].filter(Boolean).join('\n')});
}
function validateAndPriceOrder(payload) {
  if(payload.pricingVersion!==JoneziePricing.VERSION) throw new Error('Please refresh checkout to use current pricing.');
  if(!Array.isArray(payload.items)||!payload.items.length||payload.items.length>200) throw new Error('Your cart is empty or invalid.');
  // Reject paid-line masquerading as a complimentary gift. Gifts exist only outside items.
  if(payload.items.some(item=>JoneziePricing.isGift(item))) throw new Error('Complimentary items cannot be submitted as paid merchandise.');
  const catalog=getTrustedPricingCatalog();
  const promo=trustedOrderPromo(payload.promoCode);
  const quote=JoneziePricing.quote(payload.items,catalog,promo);
  const methodId=payload.shippingMethod && payload.shippingMethod.id;
  const australia=payload.customer && payload.customer.shippingCountry==='AU';
  const shippingPrices={'ground-advantage':800,'priority-mail':1225,'ups-2nd-day-air':2500,'backorder-fulfillment':2900};
  if(!australia && !Object.prototype.hasOwnProperty.call(shippingPrices,methodId) || australia && methodId!=='australia-quote') throw new Error('Choose a valid shipping method.');
  const freeShipping=!australia && (promo.freeShipping || methodId==='priority-mail' && quote.merchandiseCents>100000 || methodId==='ground-advantage' && promo.partnerCode && quote.merchandiseCents>=15000);
  const shippingCents=australia || freeShipping ? 0 : shippingPrices[methodId];
  const creditCents=payload.creditRequest ? Math.min(JoneziePricing.cents(payload.creditRequest.amountRequested),quote.merchandiseCents+shippingCents) : 0;
  if(payload.creditRequest && !String(payload.creditRequest.code||'').trim()) throw new Error('A Jonezie Cash credit code is required.');
  const expected={subtotal:quote.subtotalCents,discount:quote.discountCents,shipping:shippingCents,creditRequested:creditCents,estimatedTotal:quote.merchandiseCents+shippingCents-creditCents};
  for(const field in expected) {
    if(australia && field==='shipping' && payload.totals.shipping===null) continue;
    if(!payload.totals || JoneziePricing.cents(payload.totals[field])!==expected[field]) throw new Error('Prices have changed. Refresh checkout before resubmitting.');
  }
  quote.lines.forEach((line,index)=>{
    const submitted=payload.items[index];
    if(JoneziePricing.cents(submitted.unitPrice)!==line.currentCents || JoneziePricing.cents(submitted.lineTotal)!==line.lineCents) throw new Error('Product pricing has changed. Refresh checkout.');
  });
  const totals=Object.assign({},payload.totals);
  Object.keys(expected).forEach(field=>{totals[field]=expected[field]/100;totals[field+'Display']=(['discount','creditRequested'].includes(field)&&expected[field] ? '- ' : '')+JoneziePricing.money(expected[field]);});
  totals.shipping=australia?null:shippingCents/100;
  totals.shippingDisplay=australia?'Quoted on invoice':freeShipping?'FREE':JoneziePricing.money(shippingCents);
  totals.estimatedTotalDisplay=JoneziePricing.money(expected.estimatedTotal)+(australia?' USD + shipping':'');
  totals.itemCount=quote.lines.reduce((sum,line)=>sum+line.quantity,0);
  const items=quote.lines.map(line=>({slug:line.slug,name:line.name,code:line.code,mgOption:line.mgOption,packKey:line.packKey,packLabel:line.packLabel,
    quantity:line.quantity,inventoryStatus:line.inventoryStatus,backorderNote:line.backorderNote,
    regularUnitPrice:line.regularCents/100,regularUnitPriceDisplay:JoneziePricing.money(line.regularCents),
    unitPrice:line.currentCents/100,unitPriceDisplay:JoneziePricing.money(line.currentCents),lineTotal:line.lineCents/100,lineTotalDisplay:JoneziePricing.money(line.lineCents)}));
  return Object.assign({},payload,{items:items,totals:totals,includedWithOrder:['Jonezie Gift'],discountLabel:quote.discountLabel,
    discountMessage:quote.message,eligibleItemCount:quote.eligibleCount,
    partnerOffer:promo.partnerCode?{code:promo.code,refCode:promo.refCode,discountRate:quote.discountBps/10000,attributionPreserved:true,rewardNote:'Award Jonezie Cash only after full invoice payment'}:null,
    shippingMethod:Object.assign({},payload.shippingMethod,{cost:totals.shipping,costDisplay:totals.shippingDisplay,quoteRequired:australia})});
}
function orderStatusKey(payload) {
  if(!/^[a-f0-9]{32}$/.test(String(payload.receiptToken||''))||!/^JL-[A-Za-z0-9-]{4,80}$/.test(String(payload.orderId||''))) throw new Error('Invalid request receipt. Please refresh checkout.');
  return 'order-receipt:'+payload.orderId+':'+payload.receiptToken;
}
function saveOrderReceipt(payload,result) { CacheService.getScriptCache().put(orderStatusKey(payload),JSON.stringify(result),21600); }
function orderReceiptResponse(event) {
  const params=event.parameter||{};
  if(!/^jonezieReceipt[0-9]+$/.test(String(params.callback||''))) return jsonResponse({ok:false});
  let data={ok:false,pending:true};
  if(params.action==='capabilities') data={ok:true,pricingVersion:JoneziePricing.VERSION};
  else if(params.action==='receipt') {
    try { const stored=CacheService.getScriptCache().get(orderStatusKey(params));if(stored)data=JSON.parse(stored); } catch(error){data={ok:false,error:'Invalid receipt'};}
  }
  return ContentService.createTextOutput(params.callback+'('+JSON.stringify(data).replace(/</g,'\\u003c')+');').setMimeType(ContentService.MimeType.JAVASCRIPT);
}
