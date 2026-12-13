(() => {
  // Add approved artwork here once both the hero and thumbnail exist.
  // This shared list controls homepage features and the animated reveal.
  const artwork = {
    retatrutide: 'retatrutide',
    eloralintide: 'eloralintide-20261117',
    semaglutide: 'semaglutide-20261028',
    'mots-c': 'mots-c',
    semax: 'semax',
    'mt-1': 'mt-1',
    cerebrolysin: 'cerebrolysin',
    'bac-water': 'bac-water',
    tesamorelin: 'tesamorelin',
    'bpc-5mg-plus-tb-5mg': 'wolverine',
    '5-amino-1mq': '5-amino-1mq',
    glutathione: 'glutathione',
    hcg: 'hcg',
    'ghk-cu-50mg-plus-tb-500-10mg-plus-bpc-157-10mg-plus-kpv-10mg': 'ghk-cu-50mg-plus-tb-500-10mg-plus-bpc-157-10mg-plus-kpv-10mg',
    'bpc-157-10mg-plus-ghk-cu-50mg-plus-tb500-10mg': 'bpc-157-10mg-plus-ghk-cu-50mg-plus-tb500-10mg',
    tirzepatide: 'tirzepatide-20261027',
    'ghk-cu': 'ghk-cu',
    selank: 'selank',
    'bpc-157': 'bpc-157',
    nad: 'nad',
    kpv: 'kpv',
    'cjc-1295-without-dac': 'cjc-1295-without-dac',
    'mt-2': 'mt-2',
    'pt-141': 'pt-141',
    epithalon: 'epithalon',
    'ss-31': 'ss-31',
    'kisspeptin-10': 'kisspeptin-10',
    cagrilintide: 'cagrilintide',
    'cagrilintide-5mg-plus-semaglutide-5mg': 'cagrilintide-5mg-plus-semaglutide-5mg-20261028',
    'ara-290': 'ara-290',
    'snap-8': 'snap-8',
    tb500: 'tb500',
    'igf-1lr3': 'igf-1lr3',
    ipamorelin: 'ipamorelin',
    'thymosin-alpha-1': 'thymosin-alpha-1',
    'b12-10000mcg-10ml': 'b12-3000mcg-3ml',
    vip: 'vip-20261029',
    foxo4: 'foxo4-20261029',
    'ahk-cu': 'ahk-cu-20261029',
    lc216: 'lipo-b-216mg'
  };

  // Approved 2027 photos. Associate variant files by catalog option code.
  const release = {
    "mt-1": { featured: "M15MG", options: { M15MG: "mt-1-5-mg-2027.webp" } },
    "mt-2": { featured: "M210MG", options: { M210MG: "mt-2-10-mg-2027.webp" } },
    "pt-141": { featured: "P110MG", options: { P110MG: "pt-141-10-mg-2027.webp" } },
    "selank": { featured: "SEL5MG", options: { SEL5MG: "selank-5-mg-2027.webp", SEL10MG: "selank-10-mg-2027.webp" } },
    "epithalon": { featured: "EPI10MG", options: { EPI10MG: "epithalon-10-mg-2027.webp", EPI50MG: "epithalon-50-mg-2027.webp" } },
    "bpc-157": { featured: "B110MG", options: { B110MG: "bpc-157-10-mg-2027.webp", B15MG: "bpc-157-5-mg-2027.webp" } },
    "bpc-5mg-plus-tb-5mg": { featured: "B5P10MG", options: { B5P10MG: "wolverine-10-mg-2027.webp" } },
    "semax": { featured: "SEM10MG", options: { SEM10MG: "semax-10-mg-2027.webp", SEM5MG: "semax-5-mg-2027.webp" } },
    "semaglutide": { featured: "SEM10MG2", options: { SEM10MG2: "semaglutide-10-mg-2027.webp", SEM5MG2: "semaglutide-5-mg-2027.webp", SEM15MG: "semaglutide-15-mg-2027.webp", SEM20MG: "semaglutide-20-mg-2027.webp", SEM30MG: "semaglutide-30-mg-2027.webp" } },
    "ss-31": { featured: "S310MG", options: { S310MG: "ss-31-10-mg-2027.webp", S350MG: "ss-31-50-mg-2027.webp" } },
    "tirzepatide": { featured: "TIR15MG", options: { TIR15MG: "tirzepatide-15-mg-2027.webp", TIR10MG: "tirzepatide-10-mg-2027.webp", TIR20MG: "tirzepatide-20-mg-2027.webp", TIR30MG: "tirzepatide-30-mg-2027.webp" } },
    "cjc-1295-without-dac": { featured: "C1W5MG", options: { C1W5MG: "cjc-1295-without-dac-5-mg-2027.webp", C1W10MG: "cjc-1295-without-dac-10-mg-2027.webp" } },
    "hcg": { featured: "HCG5KIU", options: { HCG5KIU: "hcg-5-000-iu-2027.webp", HCG10KIU: "hcg-10-000-iu-2027.webp" } },
    "tesamorelin": { featured: "TES5MG", options: { TES5MG: "tesamorelin-5-mg-2027.webp", TES10MG: "tesamorelin-10-mg-2027.webp", TES15MG: "tesamorelin-15-mg-2027.webp" } },
    "ghk-cu": { featured: "GC50MG", options: { GC50MG: "ghk-cu-50-mg-2027.webp", GC100MG: "ghk-cu-100-mg-2027.webp" } },
    "kisspeptin-10": { featured: "K110MG", options: { K110MG: "kisspeptin-10-10-mg-2027.webp", K15MG: "kisspeptin-10-5-mg-2027.webp" } },
    "mots-c": { featured: "MC10MG", options: { MC10MG: "mots-c-10-mg-2027.webp", MC40MG: "mots-c-40-mg-2027.webp" } },
    "kpv": { featured: "KPV10MG", options: { KPV10MG: "kpv-10-mg-2027.webp" } },
    "retatrutide": { featured: "RET10MG", options: { RET10MG: "glp-3-rt-10-mg-2027.webp", RET15MG: "glp-3-rt-15-mg-2027.webp", RET20MG: "glp-3-rt-20-mg-2027.webp", RET30MG: "glp-3-rt-30-mg-2027.webp" } },
    "glutathione": { featured: "GLU600MG", options: { GLU600MG: "glutathione-600-mg-2027.webp", GLU1200MG: "glutathione-1-200-mg-2027.webp", GLU1500MG: "glutathione-1-500-mg-2027.webp" } },
    "b12-10000mcg-10ml": { featured: "B113000MCG", options: { B113000MCG: "b12-3-000-mcg-2027.webp", B11000MCG: "b12-10-000-mcg-2027.webp" } },
    "cagrilintide-5mg-plus-semaglutide-5mg": { featured: "C5P10MG", options: { C5P10MG: "cag-sema-10-mg-2027.webp" } },
    "cerebrolysin": { featured: "CER60MG", options: { CER60MG: "cerebrolysin-60-mg-2027.webp" } },
    "cagrilintide": { featured: "CAG10MG", options: { CAG10MG: "cagrilintide-10-mg-2027.webp", CAG5MG: "cagrilintide-5-mg-2027.webp" } },
    "ara-290": { featured: "A210MG", options: { A210MG: "ara-290-10-mg-2027.webp" } },
    "snap-8": { featured: "S810MG", options: { S810MG: "snap-8-10-mg-2027.webp" } },
    "ghk-cu-50mg-plus-tb-500-10mg-plus-bpc-157-10mg-plus-kpv-10mg": { featured: "GC580MG", options: { GC580MG: "klow-80-mg-2027.webp" } },
    "tb500": { featured: "TB510MG", options: { TB510MG: "tb500-10-mg-2027.webp", TB55MG: "tb500-5-mg-2027.webp" } },
    "ipamorelin": { featured: "IPA10MG", options: { IPA10MG: "ipamorelin-10-mg-2027.webp", IPA5MG: "ipamorelin-5-mg-2027.webp" } },
    "nad": { featured: "NAD500MG", options: { NAD500MG: "nad-500-mg-2027.webp", NAD100MG: "nad-100-mg-2027.webp", NAD1000MG: "nad-1-000-mg-2027.webp" } },
    "bpc-157-10mg-plus-ghk-cu-50mg-plus-tb500-10mg": { featured: "B1170MG", options: { B1170MG: "glow-70-mg-2027.webp" } },
    "igf-1lr3": { featured: "I11MG", options: { I11MG: "igf-1lr3-1-mg-2027.webp", I10P1MG: "igf-1lr3-0.1-mg-2027.webp" } },
    "vip": { featured: "VIP10MG", options: { VIP10MG: "vip-10-mg-2027.webp", VIP5MG: "vip-5-mg-2027.webp" } },
    "thymosin-alpha-1": { featured: "TA110MG", options: { TA110MG: "thymosin-alpha-1-10-mg-2027.webp", TA15MG: "thymosin-alpha-1-5-mg-2027.webp" } },
    "lc216": { featured: "LC210MG", options: { LC210MG: "lipo-b-216-mg-2027.webp" } },
    "foxo4": { featured: "FOX10MG", options: { FOX10MG: "foxo4-10-mg-2027.webp" } },
    "ahk-cu": { featured: "AC100MG", options: { AC100MG: "ahk-cu-100-mg-2027.webp" } },
    "eloralintide": { featured: "ELO10MG", options: { ELO10MG: "eloralintide-10-mg-2027.webp", ELO5MG: "eloralintide-5-mg-2027.webp" } },
    "5-amino-1mq": { featured: "5AM10", options: { "5AM10": "5-amino-1mq-10-mg-2027.webp", "5AM5": "5-amino-1mq-5-mg-2027.webp" } }
  };
  const releasePath = 'assets/products/2027/';

  window.JONEZIE_NEW_LABELS = Object.entries(artwork).map(([slug, file]) => {
    const product = release[slug];
    if (!product) {
      return {
        slug,
        image: `assets/products/20261022/${file}.webp`,
        thumbnail: `assets/products/label-reveal/${file}.webp`,
        cardImage: `assets/products/cards/${file}.webp`
      };
    }

    const featured = product.options[product.featured];
    return {
      slug,
      image: releasePath + featured,
      thumbnail: releasePath + 'reveal/' + featured,
      cardImage: releasePath + 'cards/' + featured,
      optionImages: Object.fromEntries(Object.entries(product.options).map(([code, filename]) => [code, releasePath + filename]))
    };
  });
})();
