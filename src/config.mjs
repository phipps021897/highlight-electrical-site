// ─── Edit this file to change business details site-wide ───
export const site = {
  name: 'Highlight Electrical Services Ltd',
  short: 'Highlight Electrical Services',
  url: 'https://highlightelectricalservices.co.uk',
  phone: '07872313080',
  phoneIntl: '+447872313080',
  phoneDisplay: '07872 313080',
  whatsapp: '447872313080',
  email: '',                       // add when known – shown/schema only if set
  town: 'Chickerell',
  baseTown: 'Weymouth',
  county: 'Dorset',
  postcode: 'DT3',
  geo: { lat: 50.6144, lng: -2.4576 },
  // Google
  gscVerification: '',             // content value of google-site-verification meta tag
  ga4: '',                         // e.g. G-XXXXXXXXXX
  googleReviewUrl: 'https://maps.google.com/?cid=4893366288895684433',             // https://g.page/r/XXXX/review  (Google Business Profile → "Ask for reviews")
  googleProfileUrl: 'https://maps.google.com/?cid=4893366288895684433',            // https://maps.google.com/?cid=XXXX
  placeId: '',                     // for scripts/fetch-reviews
  // Contact form (Formspree / Web3Forms / Basin endpoint). Empty = opens WhatsApp with the message.
  web3formsKey: '',                // paste the access key emailed by web3forms.com; overrides formEndpoint when set
  formEndpoint: '', // FormSubmit hung during testing; WhatsApp fallback used until a Web3Forms key is set
  // Only shown if filled in – never claim an accreditation you do not hold
  accreditations: [],              // e.g. ['NICEIC Approved Contractor','NAPIT Registered']
  companyNumber: '',
  founded: '',
  sameAs: [],                      // Facebook, Checkatrade, LinkedIn etc.
  googleRating: '4.9', googleCount: 26, googleAsOf: 'December 2026', // shown as text only (not in schema); update periodically
  showPriceGuides: true,
  published: '2026-12-23',
};
