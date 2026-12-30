// Approved storefront families in display order. Each entry names its default artwork.
(() => {
  const listing = [
    ["retatrutide","RET10MG"],
    ["eloralintide","ELO5MG"],
    ["semaglutide","SEM5MG2"],
    ["mots-c","MC10MG"],
    ["semax","SEM5MG"],
    ["mt-1","M15MG"],
    ["cerebrolysin","CER60MG"],
    ["bac-water","BW10ML"],
    ["tesamorelin","TES5MG"],
    ["bpc-5mg-plus-tb-5mg","B5P10MG"],
    ["5-amino-1mq","5AM5"],
    ["glutathione","GLU600MG"],
    ["hcg","HCG5KIU"],
    ["ghk-cu-50mg-plus-tb-500-10mg-plus-bpc-157-10mg-plus-kpv-10mg","GC580MG"],
    ["bpc-157-10mg-plus-ghk-cu-50mg-plus-tb500-10mg","B1170MG"],
    ["tirzepatide","TIR10MG"],
    ["ghk-cu","GC50MG"],
    ["selank","SEL5MG"],
    ["bpc-157","B15MG"],
    ["nad","NAD100MG"],
    ["kpv","KPV10MG"],
    ["cjc-1295-without-dac","C1W5MG"],
    ["cjc-1295-without-dac-plus-ipamorelin","CP10"],
    ["mt-2","M210MG"],
    ["pt-141","P110MG"],
    ["epithalon","EPI10MG"],
    ["ss-31","S310MG"],
    ["kisspeptin-10","K15MG"],
    ["cagrilintide","CAG5MG"],
    ["cagrilintide-5mg-plus-semaglutide-5mg","C5P10MG"],
    ["ara-290","A210MG"],
    ["snap-8","S810MG"],
    ["tb500","TB55MG"],
    ["igf-1lr3","I10P1MG"],
    ["ipamorelin","IPA5MG"],
    ["thymosin-alpha-1","TA15MG"],
    ["b12-10000mcg-10ml","B113000MCG"],
    ["vip","VIP5MG"],
    ["foxo4","FOX10MG"],
    ["ahk-cu","AC100MG"],
    ["lc216","LC210MG"],
    ["aod","AOD5MG"],
    ["cagrilintide-2-5mg-plus-semaglutide-2-5mg","C255MG"],
    ["dermorphin","DER5MG"],
    ["dsip","DSI5MG"],
    ["ghrp-6-acetate","G6A5MG"],
    ["oxytocin-acetate","OA2MG"],
    ["pinealon","PIN5MG"],
    ["pnc27","PNC5MG"],
    ["slu-pp-322","SP35MG"],
    ["thymalin","THY10MG"]
  ];
  const views = {
  "AOD5MG": {
    "slug": "aod",
    "preview": false,
    "caption": "AOD · 5mg",
    "ml": 3,
    "front": "assets/products/optical/AOD5MG-13cbff9b55f8.webp"
  },
  "C255MG": {
    "slug": "cagrilintide-2-5mg-plus-semaglutide-2-5mg",
    "preview": false,
    "caption": "Cagrilintide 2.5mg + Semaglutide 2.5mg",
    "ml": 3,
    "front": "assets/products/optical/C255MG-e5764e736115.webp"
  },
  "DER5MG": {
    "slug": "dermorphin",
    "preview": false,
    "caption": "Dermorphin · 5mg",
    "ml": 3,
    "front": "assets/products/optical/DER5MG-4a668d41c3e3.webp"
  },
  "DSI5MG": {
    "slug": "dsip",
    "preview": false,
    "caption": "DSIP · 5mg",
    "ml": 3,
    "front": "assets/products/optical/DSI5MG-79e399a80ef0.webp"
  },
  "DSI15MG": {
    "slug": "dsip",
    "preview": false,
    "caption": "DSIP · 15mg",
    "ml": 3,
    "front": "assets/products/optical/DSI15MG-f2a469a0a52d.webp"
  },
  "G6A5MG": {
    "slug": "ghrp-6-acetate",
    "preview": false,
    "caption": "GHRP-6 Acetate · 5mg",
    "ml": 3,
    "front": "assets/products/optical/G6A5MG-9dcb9ee9d2b7.webp"
  },
  "G6A10MG": {
    "slug": "ghrp-6-acetate",
    "preview": false,
    "caption": "GHRP-6 Acetate · 10mg",
    "ml": 3,
    "front": "assets/products/optical/G6A10MG-a04dd05fbff7.webp"
  },
  "OA2MG": {
    "slug": "oxytocin-acetate",
    "preview": false,
    "caption": "Oxytocin Acetate · 2mg",
    "ml": 3,
    "front": "assets/products/optical/OA2MG-ca2e8ea528ed.webp"
  },
  "PIN5MG": {
    "slug": "pinealon",
    "preview": false,
    "caption": "Pinealon · 5mg",
    "ml": 3,
    "front": "assets/products/optical/PIN5MG-d443dcb306be.webp"
  },
  "PIN10MG": {
    "slug": "pinealon",
    "preview": false,
    "caption": "Pinealon · 10mg",
    "ml": 3,
    "front": "assets/products/optical/PIN10MG-de52d3766e27.webp"
  },
  "PIN20MG": {
    "slug": "pinealon",
    "preview": false,
    "caption": "Pinealon · 20mg",
    "ml": 3,
    "front": "assets/products/optical/PIN20MG-f1194f8fdac2.webp"
  },
  "PNC5MG": {
    "slug": "pnc27",
    "preview": false,
    "caption": "PNC27 · 5mg",
    "ml": 3,
    "front": "assets/products/optical/PNC5MG-0384132af2ea.webp"
  },
  "PNC10MG": {
    "slug": "pnc27",
    "preview": false,
    "caption": "PNC27 · 10mg",
    "ml": 3,
    "front": "assets/products/optical/PNC10MG-c8fb55b96fb9.webp"
  },
  "SP35MG": {
    "slug": "slu-pp-322",
    "preview": false,
    "caption": "SLU-PP-322 · 5mg",
    "ml": 3,
    "front": "assets/products/optical/SP35MG-dd457bc55c6b.webp"
  },
  "THY10MG": {
    "slug": "thymalin",
    "preview": false,
    "caption": "Thymalin · 10mg",
    "ml": 3,
    "front": "assets/products/optical/THY10MG-4705a913695b.webp"
  },
  "5AM5": {
    "slug": "5-amino-1mq",
    "preview": false,
    "caption": "5-Amino-1MQ · 5mg",
    "ml": 3,
    "front": "assets/products/optical/5AM5-3938e390df25.webp"
  },
  "5AM10": {
    "slug": "5-amino-1mq",
    "preview": false,
    "caption": "5-Amino-1MQ · 10mg",
    "ml": 3,
    "front": "assets/products/optical/5AM10-5551918c787f.webp"
  },
  "AC100MG": {
    "slug": "ahk-cu",
    "preview": false,
    "caption": "AHK-CU · 100mg",
    "ml": 3,
    "front": "assets/products/optical/AC100MG-b655ef0063a4.webp"
  },
  "A210MG": {
    "slug": "ara-290",
    "preview": false,
    "caption": "Ara-290 · 10mg",
    "ml": 3,
    "front": "assets/products/optical/A210MG-b681765fa7e3.webp"
  },
  "B113000MCG": {
    "slug": "b12-10000mcg-10ml",
    "preview": false,
    "caption": "B12 · 3000 MCG / 3 mL",
    "ml": 3,
    "front": "assets/products/optical/B113000MCG-d90095426a65.webp"
  },
  "B11000MCG": {
    "slug": "b12-10000mcg-10ml",
    "preview": false,
    "caption": "B12 · 10,000mcg / 10ml",
    "ml": 10,
    "front": "assets/products/optical/B11000MCG-e8d478cf4243.webp"
  },
  "BW10ML": {
    "slug": "bac-water",
    "preview": false,
    "caption": "BAC Water · 10ml",
    "ml": 10,
    "front": "assets/products/optical/BW10ML-62fc4bf11452.webp"
  },
  "B15MG": {
    "slug": "bpc-157",
    "preview": false,
    "caption": "BPC-157 · 5mg",
    "ml": 3,
    "front": "assets/products/optical/B15MG-a46192ee94e1.webp"
  },
  "B110MG": {
    "slug": "bpc-157",
    "preview": false,
    "caption": "BPC-157 · 10mg",
    "ml": 3,
    "front": "assets/products/optical/B110MG-8ed348cc9971.webp"
  },
  "B1170MG": {
    "slug": "bpc-157-10mg-plus-ghk-cu-50mg-plus-tb500-10mg",
    "preview": false,
    "caption": "GLOW Stack (BPC 157 10mg + GHK-CU 50mg + TB500 10mg) · 70mg",
    "ml": 3,
    "front": "assets/products/optical/B1170MG-d8bec80853ae.webp"
  },
  "B5P10MG": {
    "slug": "bpc-5mg-plus-tb-5mg",
    "preview": false,
    "caption": "Wolverine (BPC 5mg + TB 5mg) · 10mg",
    "ml": 3,
    "front": "assets/products/optical/B5P10MG-8fb4570ba2c6.webp"
  },
  "CAG5MG": {
    "slug": "cagrilintide",
    "preview": false,
    "caption": "Cagrilintide · 5mg",
    "ml": 3,
    "front": "assets/products/optical/CAG5MG-2be30325a21c.webp"
  },
  "CAG10MG": {
    "slug": "cagrilintide",
    "preview": false,
    "caption": "Cagrilintide · 10mg",
    "ml": 3,
    "front": "assets/products/optical/CAG10MG-f38b81697e64.webp"
  },
  "C5P10MG": {
    "slug": "cagrilintide-5mg-plus-semaglutide-5mg",
    "preview": false,
    "caption": "Cagrilintide 5mg + Semaglutide 5mg · 10mg",
    "ml": 3,
    "front": "assets/products/optical/C5P10MG-d55a2df20baf.webp"
  },
  "CER60MG": {
    "slug": "cerebrolysin",
    "preview": false,
    "caption": "Cerebrolysin 60mg",
    "ml": 20,
    "front": "assets/products/optical/CER60MG-bbe34ddd3d27.webp"
  },
  "CP10": {
    "slug": "cjc-1295-without-dac-plus-ipamorelin",
    "preview": false,
    "caption": "CJC + IPA · 10 mg (5 mg + 5 mg)",
    "ml": 3,
    "front": "assets/products/optical/CP10-4d9e2a8294a2.webp"
  },
  "C1W5MG": {
    "slug": "cjc-1295-without-dac",
    "preview": false,
    "caption": "CJC-1295 Without DAC · 5mg",
    "ml": 3,
    "front": "assets/products/optical/C1W5MG-bd17811eaada.webp"
  },
  "C1W10MG": {
    "slug": "cjc-1295-without-dac",
    "preview": false,
    "caption": "CJC-1295 Without DAC · 10mg",
    "ml": 3,
    "front": "assets/products/optical/C1W10MG-dcf094fe9f78.webp"
  },
  "ELO5MG": {
    "slug": "eloralintide",
    "preview": false,
    "caption": "Eloralintide · 5mg",
    "ml": 3,
    "front": "assets/products/optical/ELO5MG-958c02bb9e49.webp"
  },
  "ELO10MG": {
    "slug": "eloralintide",
    "preview": false,
    "caption": "Eloralintide · 10mg",
    "ml": 3,
    "front": "assets/products/optical/ELO10MG-f5d45cbbdcab.webp"
  },
  "EPI10MG": {
    "slug": "epithalon",
    "preview": false,
    "caption": "Epithalon · 10mg",
    "ml": 3,
    "front": "assets/products/optical/EPI10MG-2f3b4336f37e.webp"
  },
  "EPI50MG": {
    "slug": "epithalon",
    "preview": false,
    "caption": "Epithalon · 50mg",
    "ml": 3,
    "front": "assets/products/optical/EPI50MG-7260a3d735b2.webp"
  },
  "FOX10MG": {
    "slug": "foxo4",
    "preview": false,
    "caption": "FOXO4 · 10mg",
    "ml": 3,
    "front": "assets/products/optical/FOX10MG-5dcc2ab20bc2.webp"
  },
  "GC50MG": {
    "slug": "ghk-cu",
    "preview": false,
    "caption": "GHK-CU · 50mg",
    "ml": 3,
    "front": "assets/products/optical/GC50MG-1f32f8fd9fc4.webp"
  },
  "GC100MG": {
    "slug": "ghk-cu",
    "preview": false,
    "caption": "GHK-CU · 100mg",
    "ml": 3,
    "front": "assets/products/optical/GC100MG-e0e358b7d422.webp"
  },
  "GC580MG": {
    "slug": "ghk-cu-50mg-plus-tb-500-10mg-plus-bpc-157-10mg-plus-kpv-10mg",
    "preview": false,
    "caption": "KLOW · 80mg",
    "ml": 3,
    "front": "assets/products/optical/GC580MG-9eb20710c25d.webp"
  },
  "GLU600MG": {
    "slug": "glutathione",
    "preview": false,
    "caption": "Glutathione · 600mg",
    "front": "assets/products/optical/GLU600MG-97a9f824a4dc.webp"
  },
  "GLU1200MG": {
    "slug": "glutathione",
    "preview": false,
    "caption": "Glutathione · 1200mg",
    "front": "assets/products/optical/GLU1200MG-cd18b4494a79.webp"
  },
  "GLU1500MG": {
    "slug": "glutathione",
    "preview": false,
    "caption": "Glutathione · 1500mg",
    "ml": 20,
    "front": "assets/products/optical/GLU1500MG-bb8ef04b7ba0.webp"
  },
  "HCG5KIU": {
    "slug": "hcg",
    "preview": false,
    "caption": "HCG · 5000iu",
    "ml": 3,
    "front": "assets/products/optical/HCG5KIU-4e0be62296aa.webp"
  },
  "HCG10KIU": {
    "slug": "hcg",
    "preview": false,
    "caption": "HCG · 10000iu",
    "ml": 3,
    "front": "assets/products/optical/HCG10KIU-1604ca09e361.webp"
  },
  "I10P1MG": {
    "slug": "igf-1lr3",
    "preview": false,
    "caption": "IGF-1LR3 · 0.1mg",
    "ml": 3,
    "front": "assets/products/optical/I10P1MG-6a6a26f3e765.webp"
  },
  "I11MG": {
    "slug": "igf-1lr3",
    "preview": false,
    "caption": "IGF-1LR3 · 1mg",
    "ml": 3,
    "front": "assets/products/optical/I11MG-571575f754de.webp"
  },
  "IPA5MG": {
    "slug": "ipamorelin",
    "preview": false,
    "caption": "Ipamorelin · 5mg",
    "ml": 3,
    "front": "assets/products/optical/IPA5MG-82d1aafc9715.webp"
  },
  "IPA10MG": {
    "slug": "ipamorelin",
    "preview": false,
    "caption": "Ipamorelin · 10mg",
    "ml": 3,
    "front": "assets/products/optical/IPA10MG-15306ef35f74.webp"
  },
  "K15MG": {
    "slug": "kisspeptin-10",
    "preview": false,
    "caption": "Kisspeptin-10 · 5mg",
    "ml": 3,
    "front": "assets/products/optical/K15MG-42ab3e1e5c3d.webp"
  },
  "K110MG": {
    "slug": "kisspeptin-10",
    "preview": false,
    "caption": "Kisspeptin-10 · 10mg",
    "ml": 3,
    "front": "assets/products/optical/K110MG-2229d41b56c9.webp"
  },
  "KPV10MG": {
    "slug": "kpv",
    "preview": false,
    "caption": "KPV · 10mg",
    "ml": 3,
    "front": "assets/products/optical/KPV10MG-6010f3f2dd24.webp"
  },
  "LC210MG": {
    "slug": "lc216",
    "preview": false,
    "caption": "Lipo-B 216mg/10ml Vial · 216 MG",
    "ml": 10,
    "front": "assets/products/optical/LC210MG-39ba812a21d4.webp"
  },
  "MC10MG": {
    "slug": "mots-c",
    "preview": false,
    "caption": "MOTS-c · 10mg",
    "ml": 3,
    "front": "assets/products/optical/MC10MG-444c6a3bf3c0.webp"
  },
  "MC40MG": {
    "slug": "mots-c",
    "preview": false,
    "caption": "MOTS-c · 40mg",
    "ml": 3,
    "front": "assets/products/optical/MC40MG-33e92b798fbf.webp"
  },
  "M15MG": {
    "slug": "mt-1",
    "preview": false,
    "caption": "MT-1 (Melanotan 1) · 5mg",
    "ml": 3,
    "front": "assets/products/optical/M15MG-3f7d87324020.webp"
  },
  "M210MG": {
    "slug": "mt-2",
    "preview": false,
    "caption": "MT-2 (Melanotan 2 Acetate) · 10mg",
    "ml": 3,
    "front": "assets/products/optical/M210MG-7bc24c1bab2a.webp"
  },
  "NAD100MG": {
    "slug": "nad",
    "preview": false,
    "caption": "NAD · 100mg",
    "ml": 10,
    "front": "assets/products/optical/NAD100MG-33064618dacb.webp"
  },
  "NAD500MG": {
    "slug": "nad",
    "preview": false,
    "caption": "NAD · 500mg",
    "ml": 10,
    "front": "assets/products/optical/NAD500MG-af006f82b765.webp"
  },
  "NAD1000MG": {
    "slug": "nad",
    "preview": false,
    "caption": "NAD · 1000mg",
    "ml": 10,
    "front": "assets/products/optical/NAD1000MG-56cd20233c45.webp"
  },
  "P110MG": {
    "slug": "pt-141",
    "preview": false,
    "caption": "PT-141 · 10mg",
    "ml": 3,
    "front": "assets/products/optical/P110MG-f1aac93d918b.webp"
  },
  "RET10MG": {
    "slug": "retatrutide",
    "preview": false,
    "caption": "GLP-3(RT) · 10mg",
    "ml": 3,
    "front": "assets/products/optical/RET10MG-75dc3699baa7.webp"
  },
  "RET15MG": {
    "slug": "retatrutide",
    "preview": false,
    "caption": "GLP-3(RT) · 15mg",
    "ml": 3,
    "front": "assets/products/optical/RET15MG-c85c15abee6d.webp"
  },
  "RET20MG": {
    "slug": "retatrutide",
    "preview": false,
    "caption": "GLP-3(RT) · 20mg",
    "ml": 3,
    "front": "assets/products/optical/RET20MG-561b291f2609.webp"
  },
  "RET30MG": {
    "slug": "retatrutide",
    "preview": false,
    "caption": "GLP-3(RT) · 30mg",
    "ml": 3,
    "front": "assets/products/optical/RET30MG-cd3b89db8720.webp"
  },
  "SEL5MG": {
    "slug": "selank",
    "preview": false,
    "caption": "Selank · 5mg",
    "ml": 3,
    "front": "assets/products/optical/SEL5MG-c0e08e2fce0f.webp"
  },
  "SEL10MG": {
    "slug": "selank",
    "preview": false,
    "caption": "Selank · 10mg",
    "ml": 3,
    "front": "assets/products/optical/SEL10MG-18a776d3c2ec.webp"
  },
  "SEM5MG2": {
    "slug": "semaglutide",
    "preview": false,
    "caption": "Semaglutide · 5mg",
    "front": "assets/products/optical/SEM5MG2-dfdc72fb73c2.webp",
    "ml": 3
  },
  "SEM10MG2": {
    "slug": "semaglutide",
    "preview": false,
    "caption": "Semaglutide · 10mg",
    "front": "assets/products/optical/SEM10MG2-9bb9a2d2c5df.webp",
    "ml": 3
  },
  "SEM15MG": {
    "slug": "semaglutide",
    "preview": false,
    "caption": "Semaglutide · 15mg",
    "front": "assets/products/optical/SEM15MG-0c3eb0e95a66.webp",
    "ml": 3
  },
  "SEM20MG": {
    "slug": "semaglutide",
    "preview": false,
    "caption": "Semaglutide · 20mg",
    "front": "assets/products/optical/SEM20MG-8d8f4bcb2c8e.webp",
    "ml": 3
  },
  "SEM30MG": {
    "slug": "semaglutide",
    "preview": false,
    "caption": "Semaglutide · 30mg",
    "front": "assets/products/optical/SEM30MG-e22a106476ae.webp",
    "ml": 3
  },
  "SEM5MG": {
    "slug": "semax",
    "preview": false,
    "caption": "Semax · 5mg",
    "ml": 3,
    "front": "assets/products/optical/SEM5MG-61697bec8eec.webp"
  },
  "SEM10MG": {
    "slug": "semax",
    "preview": false,
    "caption": "Semax · 10mg",
    "ml": 3,
    "front": "assets/products/optical/SEM10MG-ba8bc559907e.webp"
  },
  "S810MG": {
    "slug": "snap-8",
    "preview": false,
    "caption": "SNAP-8 · 10mg",
    "ml": 3,
    "front": "assets/products/optical/S810MG-5df82a3b5b38.webp"
  },
  "S310MG": {
    "slug": "ss-31",
    "preview": false,
    "caption": "SS-31 · 10mg",
    "ml": 3,
    "front": "assets/products/optical/S310MG-a2b236307130.webp"
  },
  "S350MG": {
    "slug": "ss-31",
    "preview": false,
    "caption": "SS-31 · 50mg",
    "ml": 3,
    "front": "assets/products/optical/S350MG-def6d4eeca38.webp"
  },
  "TB55MG": {
    "slug": "tb500",
    "preview": false,
    "caption": "TB500 · 5mg",
    "ml": 3,
    "front": "assets/products/optical/TB55MG-c6ab9319926f.webp"
  },
  "TB510MG": {
    "slug": "tb500",
    "preview": false,
    "caption": "TB500 · 10mg",
    "ml": 3,
    "front": "assets/products/optical/TB510MG-19e9e827a12a.webp"
  },
  "TES5MG": {
    "slug": "tesamorelin",
    "preview": false,
    "caption": "Tesamorelin · 5mg",
    "ml": 3,
    "front": "assets/products/optical/TES5MG-a105b399b0cc.webp"
  },
  "TES10MG": {
    "slug": "tesamorelin",
    "preview": false,
    "caption": "Tesamorelin · 10mg",
    "ml": 3,
    "front": "assets/products/optical/TES10MG-e68d122a4f3f.webp"
  },
  "TES15MG": {
    "slug": "tesamorelin",
    "preview": false,
    "caption": "Tesamorelin · 15mg",
    "ml": 3,
    "front": "assets/products/optical/TES15MG-a3a6ff4c4853.webp"
  },
  "TA15MG": {
    "slug": "thymosin-alpha-1",
    "preview": false,
    "caption": "Thymosin Alpha-1 · 5mg",
    "ml": 3,
    "front": "assets/products/optical/TA15MG-29ea27d43fc4.webp"
  },
  "TA110MG": {
    "slug": "thymosin-alpha-1",
    "preview": false,
    "caption": "Thymosin Alpha-1 · 10mg",
    "ml": 3,
    "front": "assets/products/optical/TA110MG-5c1774bd1498.webp"
  },
  "TIR10MG": {
    "slug": "tirzepatide",
    "preview": false,
    "caption": "Tirzepatide · 10mg",
    "ml": 3,
    "front": "assets/products/optical/TIR10MG-1e8878d1300f.webp"
  },
  "TIR15MG": {
    "slug": "tirzepatide",
    "preview": false,
    "caption": "Tirzepatide · 15mg",
    "ml": 3,
    "front": "assets/products/optical/TIR15MG-8df7e12e3258.webp"
  },
  "TIR20MG": {
    "slug": "tirzepatide",
    "preview": false,
    "caption": "Tirzepatide · 20mg",
    "ml": 3,
    "front": "assets/products/optical/TIR20MG-33b1d530c7e5.webp"
  },
  "TIR30MG": {
    "slug": "tirzepatide",
    "preview": false,
    "caption": "Tirzepatide · 30mg",
    "ml": 3,
    "front": "assets/products/optical/TIR30MG-d9dea5815fbf.webp"
  },
  "VIP5MG": {
    "slug": "vip",
    "preview": false,
    "caption": "VIP · 5mg",
    "ml": 3,
    "front": "assets/products/optical/VIP5MG-98341acbfda4.webp"
  },
  "VIP10MG": {
    "slug": "vip",
    "preview": false,
    "caption": "VIP · 10mg",
    "ml": 3,
    "front": "assets/products/optical/VIP10MG-1c654cc67f2a.webp"
  }
};
  window.jonezieVialView = (slug, option) => {
    const view = views[option?.code];
    return view?.slug === slug ? view : null;
  };
  window.jonezieProofPhoto = (slug, option) => window.jonezieVialView(slug, option)?.front || '';
  window.jonezieStudioPhoto = option => views[option?.code]?.front || '';
  window.jonezieCanPreview = product => Boolean(product?.options?.length &&
    product.options.every(o => window.jonezieVialView(product.slug, o)?.preview));
  window.JONEZIE_NEW_LABELS = listing.map(([slug, code]) => {
    const image = window.jonezieProofPhoto(slug, { code });
    return { slug, image, cardImage: image, thumbnail: image.replace('/optical/', '/optical/thumbs/') };
  });
})();
