/* Existing valid codes; public VIXEN is retired. */
var JoneziePromoCodes = {
  SANTASBAG: {
    rate: 0.50,
    freeShipping: false,
    startsAt: '2026-12-23T00:00:00-05:00',
    endsAt: '2026-12-26T00:00:00-05:00'
  },
  PEPPERS: {
    rate: 0.20,
    freeShipping: false
  },
  SUMMER: {
    rate: 0.30,
    freeShipping: false
  },
  FALL25: {
    rate: 0.25,
    freeShipping: false
  },
  VET40: {
    rate: 0.40,
    freeShipping: false
  },
  MRGOGO: {
    rate: 0.40,
    freeShipping: false,
    enabledAt: '2026-10-09T20:54:00Z',
    durationHours: 24,
    eligiblePackKeys: ['singleVialPrice'],
    eligibleVariants: {
      retatrutide: ['10mg'],
      tirzepatide: ['15mg'],
      semaglutide: ['10mg'],
      tesamorelin: ['10mg'],
      'mots-c': ['10mg'],
      'ghk-cu': ['50mg'],
      'bpc-5mg-plus-tb-5mg': ['10mg'],
      'ghk-cu-50mg-plus-tb-500-10mg-plus-bpc-157-10mg-plus-kpv-10mg': ['80mg'],
      kpv: ['10mg'],
      hcg: ['5000iu']
    }
  },
  FOUNDER50: {
    rate: 0.50,
    freeShipping: false,
    active: false
  },
  LENNY04: {
    rate: 0.40,
    freeShipping: false
  },
  LENNY41: {
    rate: 0.41,
    freeShipping: false
  },
  FATHER40: {
    rate: 0.40,
    freeShipping: false
  },
  'FRIEND&FAM35': {
    rate: 0.35,
    freeShipping: false
  },
  FALL35: {
    rate: 0.35,
    freeShipping: false
  },
  'FRIEND&FAM25': {
    rate: 0.25,
    freeShipping: false
  },
  LENNYSFRIEND30: {
    rate: 0.30,
    freeShipping: false
  },
  GOODGUY25: {
    rate: 0.25,
    freeShipping: false
  },
  BIGDOG20: {
    rate: 0.20,
    freeShipping: false
  },
  MD25: {
    rate: 0.25,
    freeShipping: false,
    startsAt: '2026-05-22T00:00:00-04:00',
    endsAt: '2026-05-26T00:00:00-04:00'
  },
  LOCAL15: {
    rate: 0.15,
    freeShipping: true
  },
  MILKO: {
    rate: 0.50,
    freeShipping: false
  },
  WELCOME7: {
    rate: 0.40,
    freeShipping: false,
    firstOrderOnly: true
  },
  TRIBE: {
    rate: 0.30,
    freeShipping: false,
    firstOrderOnly: true
  }
};
if (typeof module === "object" && module.exports) module.exports = JoneziePromoCodes;
if (typeof window !== "undefined") window.JONEZIE_PROMO_CODES = JoneziePromoCodes;
