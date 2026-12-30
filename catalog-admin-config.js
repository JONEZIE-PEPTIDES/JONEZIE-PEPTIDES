window.JONEZIE_ADMIN_CONFIG = {
  // Remove by slug (example: ['tesamorelin'])
  removeProductSlugs: ['bpc-10mg-plus-tb-10mg', 'mazdutide', 'survodutide', 'hmg'],

  // Hide individual configurations without removing the product.
  removeOptionCodes: ['TIR5MG', 'TIR40MG', 'TIR50MG', 'HMG75IU', 'SUR10MG', 'MAZ10MG'],

  // Add full product objects here in the same shape as catalog-data.js.
  // Optional: include featured: true to also inject into featured cards.
  // Standalone retail price. The historical CP10 sheet row describes a different pack.
  addProducts: [{
    slug: 'cjc-1295-without-dac-plus-ipamorelin',
    name: 'CJC + IPA',
    sourceName: 'CJC-1295 Without DAC + Ipamorelin',
    searchAliases: ['CJC+IPA', 'CJC IPA', 'CJC-1295 + Ipamorelin', 'CJC-1295 + IPA', 'CJC + Ipamorelin', 'CP10', '5+5 mg', '10mg (5mg+5mg)'],
    category: 'Growth',
    description: 'One vial contains 5 mg CJC-1295 without DAC and 5 mg ipamorelin (10 mg total).',
    startingPriceSingle: '$56.00',
    options: [{
      code: 'CP10',
      specification: '10 mg (5 mg + 5 mg) · Single Vial',
      mgOption: '10 mg (5 mg + 5 mg)',
      singleVialPrice: '$56.00'
    }]
  }],

  // Inventory by MG option code (example: RT20, CU100).
  // Allowed status values: in_stock, backorder, sold_out
  // internalLeadDays is intentionally not shown in the storefront UI.
  optionInventory: {
    // Use the existing order block until CP10 inventory is confirmed.
    CP10: { status: 'sold_out', pendingConfirmation: true },
    // Explicit inventory confirmation for the newly listed strengths.
    AOD5MG: { status: 'in_stock' },
    C255MG: { status: 'in_stock' },
    DER5MG: { status: 'in_stock' },
    DSI5MG: { status: 'in_stock' },
    DSI15MG: { status: 'in_stock' },
    G6A5MG: { status: 'in_stock' },
    G6A10MG: { status: 'in_stock' },
    OA2MG: { status: 'in_stock' },
    PIN5MG: { status: 'in_stock' },
    PIN10MG: { status: 'in_stock' },
    PIN20MG: { status: 'in_stock' },
    PNC5MG: { status: 'in_stock' },
    PNC10MG: { status: 'in_stock' },
    SP35MG: { status: 'in_stock' },
    THY10MG: { status: 'in_stock' },
    HCG5KIU: { status: 'backorder' },
    HCG10KIU: { status: 'backorder' },
    B113000MCG: { status: 'sold_out' },
    ELO5MG: { status: 'sold_out' },
    ELO10MG: { status: 'sold_out' },
    LC210MG: { status: 'in_stock' },
    S310MG: { status: 'in_stock' },
    S350MG: { status: 'in_stock' },
    RET15MG: { status: 'backorder' },
    MC40MG: { status: 'backorder' },
    TES15MG: { status: 'backorder' },
    // RT20: { status: 'backorder', internalLeadDays: '20-23' },
    // CU100: { status: 'in_stock', internalLeadDays: '5-10' }
  },

  defaults: {
    inStockLeadDays: '5-10',
    backorderLeadDays: '20-23'
  }
};
