const ADMIN_EMAIL = 'orders@jonezielabs.com';
const BACKUP_ADMIN_EMAIL = 'jonezielabs@gmail.com';
const FROM_NAME = 'Jonezie Labs';
const REPLY_TO_EMAIL = 'orders@jonezielabs.com';
const LEAD_SHEET_NAME = 'Jonezie Lead Capture Log';
const LEAD_SHEET_PROPERTY = 'JONEZIE_LEAD_CAPTURE_SHEET_ID';
const LEAD_SHEET_HEADERS = [
  'Captured At',
  'Email',
  'Phone',
  'Source',
  'Trigger',
  'Page',
  'Referrer',
  'Timezone',
  'Locale',
  'User Agent'
];

function doGet(event) {
  if (event && event.parameter && event.parameter.action) return orderReceiptResponse(event);
  return ContentService
    .createTextOutput('Jonezie Labs order request endpoint is live.')
    .setMimeType(ContentService.MimeType.TEXT);
}

function doPost(event) {
  let receiptPayload = null;
  let orderLock = null;
  try {
    let payload = JSON.parse((event.postData && event.postData.contents) || '{}');
    if (isLeadCapturePayload(payload)) {
      return handleLeadCapture(payload);
    }

    if (!payload.pricingVersion) payload = upgradeLegacyCheckoutOrder(payload);
    receiptPayload = payload;
    const receiptKey = orderStatusKey(payload);
    orderLock = LockService.getScriptLock();
    orderLock.waitLock(10000);
    const existing = CacheService.getScriptCache().get(receiptKey);
    if (existing && JSON.parse(existing).ok) return jsonResponse(JSON.parse(existing));
    payload = validateAndPriceOrder(payload);

    const customerEmail = getValue(payload, ['customer', 'email']);
    const orderId = payload.orderId || 'Order request';
    const customerName = getValue(payload, ['customer', 'name']) || 'Customer';

    MailApp.sendEmail({
      to: `${ADMIN_EMAIL},${BACKUP_ADMIN_EMAIL}`,
      subject: `New Jonezie order request - ${customerName} - ${orderId}`,
      body: buildAdminEmail(payload),
      name: FROM_NAME,
      replyTo: customerEmail || REPLY_TO_EMAIL
    });

    if (customerEmail) {
      MailApp.sendEmail({
        to: customerEmail,
        cc: ADMIN_EMAIL,
        bcc: BACKUP_ADMIN_EMAIL,
        subject: `Jonezie Labs order request received - ${orderId}`,
        body: buildCustomerEmail(payload),
        htmlBody: buildCustomerEmailHtml(payload),
        name: FROM_NAME,
        replyTo: REPLY_TO_EMAIL
      });
    }

    const accepted = {ok:true,orderId:orderId,pricingVersion:JoneziePricing.VERSION};
    saveOrderReceipt(receiptPayload,accepted);
    return jsonResponse(accepted);
  } catch (error) {
    if (receiptPayload) {
      try { saveOrderReceipt(receiptPayload,{ok:false,error:String(error && error.message || 'Order could not be accepted')}); } catch(ignored) {}
    }
    MailApp.sendEmail({
      to: ADMIN_EMAIL,
      subject: 'Jonezie order request endpoint error',
      body: (error && error.stack ? error.stack : String(error)) + '\n\nRECOVERY PAYLOAD — review before invoicing\n' + String(event && event.postData && event.postData.contents || ''),
      name: FROM_NAME,
      replyTo: REPLY_TO_EMAIL
    });

    return jsonResponse({ok:false});
  } finally {
    if(orderLock) orderLock.releaseLock();
  }
}

function isLeadCapturePayload(payload) {
  return Boolean(payload)
    && Boolean(payload.email)
    && !Array.isArray(payload.items)
    && !payload.customer;
}

function handleLeadCapture(payload) {
  const email = String(payload.email || '').trim();
  const source = String(payload.source || 'Site capture').trim();
  const trigger = String(payload.trigger || 'Manual').trim();
  let sheetLog = null;

  try {
    sheetLog = appendLeadCaptureRow(payload);
  } catch (error) {
    sheetLog = {
      ok: false,
      error: error && error.stack ? error.stack : String(error)
    };
  }

  MailApp.sendEmail({
    to: `${ADMIN_EMAIL},${BACKUP_ADMIN_EMAIL}`,
    subject: `New Jonezie email signup - ${email}`,
    body: buildLeadCaptureAdminEmail(payload, sheetLog),
    name: FROM_NAME,
    replyTo: email || REPLY_TO_EMAIL
  });

  return jsonResponse({
    ok: true,
    type: 'lead-capture',
    email,
    source,
    trigger,
    sheetLog: sheetLog && sheetLog.ok ? 'saved' : 'not-saved'
  });
}

function appendLeadCaptureRow(payload) {
  const spreadsheet = getLeadCaptureSpreadsheet();
  const sheet = getOrCreateLeadCaptureSheet(spreadsheet);
  ensureLeadCaptureHeaders(sheet);
  sheet.appendRow([
    payload.capturedAt || new Date().toISOString(),
    payload.email || '',
    payload.phone || '',
    payload.source || 'Site capture',
    payload.trigger || 'Manual',
    payload.page || '',
    payload.referrer || '',
    payload.timezone || '',
    payload.locale || '',
    payload.userAgent || ''
  ]);

  return {
    ok: true,
    spreadsheetId: spreadsheet.getId(),
    url: spreadsheet.getUrl()
  };
}

function getLeadCaptureSpreadsheet() {
  const properties = PropertiesService.getScriptProperties();
  const existingId = properties.getProperty(LEAD_SHEET_PROPERTY);
  if (existingId) {
    try {
      return SpreadsheetApp.openById(existingId);
    } catch (error) {
      properties.deleteProperty(LEAD_SHEET_PROPERTY);
    }
  }

  const spreadsheet = SpreadsheetApp.create(LEAD_SHEET_NAME);
  properties.setProperty(LEAD_SHEET_PROPERTY, spreadsheet.getId());
  return spreadsheet;
}

function getOrCreateLeadCaptureSheet(spreadsheet) {
  return spreadsheet.getSheetByName('Signups') || spreadsheet.insertSheet('Signups');
}

function ensureLeadCaptureHeaders(sheet) {
  const currentHeaders = sheet
    .getRange(1, 1, 1, LEAD_SHEET_HEADERS.length)
    .getValues()[0];
  const hasHeaders = currentHeaders.some((value) => String(value || '').trim());
  if (!hasHeaders) {
    sheet.getRange(1, 1, 1, LEAD_SHEET_HEADERS.length).setValues([LEAD_SHEET_HEADERS]);
    sheet.setFrozenRows(1);
  }
}

function buildLeadCaptureAdminEmail(payload, sheetLog) {
  const lines = [
    'New Jonezie email signup',
    '',
    `Email: ${payload.email || 'Not provided'}`,
    `Phone: ${payload.phone || 'Not provided'}`,
    `Source: ${payload.source || 'Site capture'}`,
    `Trigger: ${payload.trigger || 'Manual'}`,
    `Page: ${payload.page || 'Not provided'}`,
    `Referrer: ${payload.referrer || 'None'}`,
    `Captured At: ${payload.capturedAt || new Date().toISOString()}`,
    `Timezone: ${payload.timezone || 'Not provided'}`,
    `Locale: ${payload.locale || 'Not provided'}`,
    '',
    `Sheet Log: ${sheetLog && sheetLog.ok ? `Saved to ${sheetLog.url}` : 'Not saved'}`,
    ...(sheetLog && !sheetLog.ok ? [`Sheet Log Error: ${sheetLog.error}`] : []),
    '',
    'RAW LEAD PAYLOAD',
    JSON.stringify(payload, null, 2)
  ];

  return lines.join('\n');
}

function buildAdminEmail(payload) {
  const customer = payload.customer || {};
  const totals = payload.totals || {};
  const shippingMethod = payload.shippingMethod || null;
  const items = Array.isArray(payload.items) ? payload.items : [];
  const included = Array.isArray(payload.includedWithOrder)
    ? payload.includedWithOrder.filter((item) => !/hot girl summer sticker/i.test(String(item || '')))
    : [];
  const customerName = customer.name || [customer.firstName, customer.lastName].filter(Boolean).join(' ') || 'Not provided';
  const shippingAddress = customer.shippingAddress || [
    customer.shippingStreetAddress,
    [customer.shippingCity, customer.shippingState].filter(Boolean).join(', '),
    customer.shippingZip
  ].filter(Boolean).join(' ') || 'Not provided';
  const lines = [
    'New Jonezie order request',
    '',
    `Order ID: ${payload.orderId || 'Not provided'}`,
    `Submitted At: ${payload.requestedAt || new Date().toISOString()}`,
    '',
    'CUSTOMER INFO',
    `Name: ${customerName}`,
    `Email: ${customer.email || 'Not provided'}`,
    `Phone: ${customer.phone || customer.phoneDigits || 'Not provided'}`,
    '',
    'SHIP TO',
    `Street Address: ${customer.shippingStreetAddress || 'Not provided'}`,
    `City: ${customer.shippingCity || 'Not provided'}`,
    `State: ${customer.shippingState || 'Not provided'}`,
    `ZIP Code: ${customer.shippingZip || 'Not provided'}`,
    `Full Shipping Address: ${shippingAddress}`,
    '',
    'ORDER DETAILS',
    `Customer: ${customerName}`,
    `Email: ${customer.email || 'Not provided'}`,
    `Phone: ${customer.phone || 'Not provided'}`,
    '',
    'Shipping',
    `Street Address: ${customer.shippingStreetAddress || 'Not provided'}`,
    `City: ${customer.shippingCity || 'Not provided'}`,
    `State: ${customer.shippingState || 'Not provided'}`,
    `ZIP Code: ${customer.shippingZip || 'Not provided'}`,
    `Shipping Address: ${customer.shippingAddress || 'Not provided'}`,
    `Shipping Method: ${formatShippingMethod(shippingMethod)}`,
    '',
    `Promo Code: ${payload.promoCode || 'None'}`,
    '',
    'Order items:'
  ];

  if (items.length) {
    items.forEach((item) => {
      lines.push(`- ${item.name || 'Product'} | ${item.mgOption || 'Option'} | ${item.packLabel || 'Pack'} | ${item.inventoryStatus || 'Status pending'} | Qty ${item.quantity || 1} | ${item.unitPriceDisplay || ''} each | ${item.lineTotalDisplay || ''} total`);
    });
  } else {
    lines.push('- No items received');
  }

  lines.push('');
  lines.push(`Subtotal: ${totals.subtotalDisplay || '$0.00'}`);
  lines.push(`Discount: ${totals.discountDisplay || '$0.00'} (${payload.discountLabel || 'Automatic savings'})`);
  lines.push(`Shipping: ${shippingMethod ? `${totals.shippingDisplay || '$0.00'} (${shippingMethod.label || 'Shipping'})` : '$0.00'}`);
  lines.push(`Jonezie Cash requested: ${totals.creditRequestedDisplay || '$0.00'} (subject to balance verification)`);
  lines.push(`Estimated Total: ${totals.estimatedTotalDisplay || '$0.00'}`);
  lines.push('');
  lines.push(`Included with order: ${included.length ? included.join(' + ') : 'None listed'}`);
  lines.push('');
  lines.push(`Notes: ${payload.notes || 'None'}`);
  lines.push('');
  lines.push('Invoice note: Item prices above already include the winning percentage discount. Do not discount those prices again. Alternatively, enter original catalog prices and apply the shown merchandise discount once. Treat requested Jonezie Cash as a separate pending credit. Confirm payment before shipment.');
  lines.push('');
  lines.push('RAW CHECKOUT PAYLOAD');
  lines.push(JSON.stringify(payload, null, 2));

  return lines.join('\n');
}

function buildCustomerEmail(payload) {
  const customer=payload.customer||{},totals=payload.totals||{};
  const lines=[`Hi ${customer.firstName||customer.name||'there'},`,'',
    'We received your Jonezie Labs order request. We will review it and email a secure Square invoice link for payment.',
    '',`Order ID: ${payload.orderId}`, '', 'Order items:'];
  (payload.items||[]).forEach(item=>lines.push(`${item.name} | ${item.mgOption} | ${item.packLabel} | Qty ${item.quantity} | ${item.unitPriceDisplay} each | ${item.lineTotalDisplay}`));
  lines.push('Jonezie Gift | Complimentary','',`Merchandise subtotal: ${totals.subtotalDisplay}`,
    `Discount: ${totals.discountDisplay} (${payload.discountLabel||'Automatic savings'})`,
    `Shipping: ${totals.shippingDisplay}`,`Jonezie Cash requested: ${totals.creditRequestedDisplay||'$0.00'}`,
    `Estimated total: ${totals.estimatedTotalDisplay}`, '', payload.discountMessage||'',
    `Shipping method: ${formatShippingMethod(payload.shippingMethod)}`);
  if(payload.creditRequest) lines.push('Your Jonezie Cash request is subject to balance verification before invoicing.');
  if(payload.decemberCoolerOffer) lines.push('December first-order Jonezie Retro Cooler offer: eligibility will be confirmed during review.');
  lines.push('', 'This is an order request confirmation, not a payment receipt. No payment was collected at checkout.',
    'Your invoice must be paid before shipment. Unpaid invoices over 48 hours may be canceled.',
    'Please check your inbox and spam folder for your Square invoice, then your order photo and tracking email after payment.',
    '', 'For laboratory research use only. Not for human or veterinary use.', '', 'The Jonezie Labs Team');
  return lines.filter(line=>line!==undefined).join('\n');
}
function emailEscape(value) { return String(value==null?'':value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
function buildCustomerEmailHtml(payload) {
  const e=emailEscape,t=payload.totals||{};
  const rows=(payload.items||[]).map(item=>`<tr><td style="padding:15px 0;border-bottom:1px solid #365044;color:#fffaf4"><strong>${e(item.name)}</strong><br><span style="font-size:13px;color:#b8cfc1">${e(item.mgOption)} · ${e(item.packLabel)} · Qty ${item.quantity}<br>${e(item.unitPriceDisplay)} each</span></td><td style="padding:15px 0;text-align:right;border-bottom:1px solid #365044;color:#fffaf4">${e(item.lineTotalDisplay)}</td></tr>`).join('');
  const totals=[['Merchandise subtotal',t.subtotalDisplay],['Discount · '+(payload.discountLabel||'Automatic savings'),t.discountDisplay],['Shipping',t.shippingDisplay],['Jonezie Cash requested',t.creditRequestedDisplay||'$0.00'],['Estimated total',t.estimatedTotalDisplay]].map((row,index)=>`<tr><td style="padding:7px 0;color:${index===4?'#fffaf4':'#b8cfc1'}">${e(row[0])}</td><td style="padding:7px 0;text-align:right;color:${index===4?'#92efd2':'#fffaf4'};font-weight:${index===4?'700':'400'}">${e(row[1])}</td></tr>`).join('');
  return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#041a13;font-family:Arial,sans-serif;color:#fffaf4"><table role="presentation" width="100%" style="background:#041a13"><tr><td align="center" style="padding:32px 18px"><table role="presentation" width="100%" style="max-width:600px"><tr><td style="padding:0 0 28px"><img src="https://www.jonezielabs.com/jonezie-wordmark-white.webp" width="200" alt="Jonezie Labs" style="display:block;width:200px;max-width:100%;height:auto"></td></tr><tr><td bgcolor="#041a13" style="padding:0 0 24px;color:#fffaf4"><p style="color:#ff83b5;font-size:11px;letter-spacing:2px">ORDER REQUEST RECEIVED</p><h1 style="font-family:Arial,sans-serif;font-size:30px;line-height:1.15;margin:12px 0;color:#fffaf4 !important;-webkit-text-fill-color:#fffaf4">Thanks, ${e(payload.customer.firstName||'there')}.</h1><p style="color:#b8cfc1;line-height:1.65">We’re reviewing your request. We’ll email a secure Square invoice link for payment.</p><p style="font-size:12px;color:#b8cfc1">${e(payload.orderId)}</p></td></tr><tr><td><table width="100%" role="presentation" style="border-collapse:collapse">${rows}<tr><td style="padding:15px 0;color:#fffaf4">Jonezie Gift</td><td style="text-align:right;color:#92efd2;font-size:13px">Complimentary</td></tr></table></td></tr><tr><td style="padding-top:22px;border-top:1px solid #365044"><table role="presentation" width="100%">${totals}</table><p style="color:#92efd2;font-size:13px;line-height:1.6">${e(payload.discountMessage||'')}</p></td></tr><tr><td style="padding:22px 0;color:#b8cfc1;line-height:1.7;font-size:14px"><strong style="color:#fffaf4">Request now. Pay by invoice.</strong><br>No payment was collected at checkout. Payment is required before shipping. Unpaid invoices over 48 hours may be canceled.<br>${payload.creditRequest?'Your Jonezie Cash request is subject to balance verification before invoicing.<br>':''}${payload.decemberCoolerOffer?'December first-order Jonezie Retro Cooler offer: eligibility confirmed during review.<br>':''}Please check your inbox and spam folder for your invoice and follow-up tracking email.</td></tr><tr><td style="padding-top:20px;border-top:1px solid #365044;color:#b8cfc1;font-size:12px;line-height:1.6">For laboratory research use only. Not for human or veterinary use.<br><a href="mailto:orders@jonezielabs.com" style="color:#ff83b5">orders@jonezielabs.com</a><br>The Jonezie Labs Team</td></tr></table></td></tr></table></body></html>`;
}

function formatShippingMethod(shippingMethod) {
  if (!shippingMethod) return 'Not selected';
  return [
    shippingMethod.label || '',
    shippingMethod.window || '',
    shippingMethod.costDisplay || ''
  ].filter(Boolean).join(' | ') || 'Not selected';
}

function getValue(source, path) {
  return path.reduce((value, key) => value && value[key], source) || '';
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
