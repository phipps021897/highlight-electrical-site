import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {site} from './config.mjs';
import {services, serviceBySlug} from './data/services.mjs';
import {areas, areaBySlug, counties} from './data/areas.mjs';
import {posts, postBySlug} from './data/posts.mjs';
import {gallery} from './data/gallery.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const BASE = (process.env.BASE||'').replace(/\/$/,''); // set for GitHub Pages sub-path preview
const PREVIEW = !!BASE;
const reviews = JSON.parse(fs.readFileSync(path.join(root,'src/data/reviews.json'),'utf8'));
fs.rmSync(dist,{recursive:true,force:true});
fs.mkdirSync(dist,{recursive:true});

const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const url = p => site.url + p;
const pages = []; // for sitemap + llms
const tel = `<a href="tel:${site.phoneIntl}">${site.phoneDisplay}</a>`;

// ─── icons ───
const I = {
 bolt:'M13 2 4 14h7l-1 8 9-12h-7z', clipboard:'M9 4h6v3H9zM7 5H5v16h14V5h-2M8 12h8M8 16h5',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z', cable:'M4 6h6a4 4 0 0 1 4 4v4a4 4 0 0 0 4 4h2M4 18h4M20 6h-4',
 car:'M5 16l1.5-5h11L19 16M3 16h18v3H3zM7 19v2M17 19v2', wrench:'M14 7a4 4 0 0 0-5 5L3 18l3 3 6-6a4 4 0 0 0 5-5l-3 3-2-2z',
 light:'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10c1 1 1 2 1 3h6c0-1 0-2 1-3a6 6 0 0 0-4-10z', garden:'M12 21v-9M12 12c0-4-3-6-6-6 0 4 2 6 6 6zM12 14c0-3 2-5 6-5 0 3-2 5-6 5z',
 camera:'M3 8h4l2-3h6l2 3h4v11H3zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', shield:'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4',
 home:'M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6', network:'M12 4v6M5 20v-4h14v4M12 10H5v6M12 10h7v6M9 4h6v4H9z',
 building:'M4 21V4h10v17M14 9h6v12M8 8h2M8 12h2M8 16h2M17 13h1M17 17h1M3 21h18', key:'M14 10a4 4 0 1 0-3 3.9L11 15h2v2h2v2h3v-3z',
 leaf:'M5 19c0-8 5-14 15-14 0 10-6 15-14 15M5 19c3-5 6-8 10-10', tools:'M14 7l3-3 3 3-3 3M4 20l10-10M7 4l3 3-3 3-3-3z',
 phone:'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
 check:'M5 12l5 5L20 7', pin:'M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12zM12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', star:'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
 wa:'M3 21l1.5-5A9 9 0 1 1 8 19.5zM9 9c0 3 3 6 6 6l1-2-2-1-1 1c-1-.5-2-1.500-2.500-2.500l1-1-1-2z'
};
const icon = (n,c='') => `<svg class="ic ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${I[n]||I.bolt}"/></svg>`;
const logo = `<img src="/img/logo-light.png" width="130" height="50" alt="Highlight Electrical Services logo">`;

// ─── schema helpers ───
const orgId = url('/#business');
const areaServed = [...areas.map(a=>({'@type':'City',name:a.name.split(' &')[0],containedInPlace:{'@type':'AdministrativeArea',name:counties[a.county].name}}))];
const business = {
 '@type':['Electrician','LocalBusiness'],'@id':orgId,name:site.name,url:url('/'),telephone:site.phoneIntl,
 image:[url('/img/work-03.webp'),url('/og.png')],logo:url('/img/logo-dark.png'),
 description:'Domestic, commercial and emergency electricians based in Weymouth, Dorset, covering Dorset, Devon and Hampshire.',
 address:{'@type':'PostalAddress',addressLocality:site.town,addressRegion:site.county,addressCountry:'GB'},
 geo:{'@type':'GeoCoordinates',latitude:site.geo.lat,longitude:site.geo.lng},
 areaServed, knowsAbout:services.map(s=>s.name),
 hasOfferCatalog:{'@type':'OfferCatalog',name:'Electrical services',itemListElement:services.map(s=>({'@type':'Offer',itemOffered:{'@type':'Service',name:s.name,url:url(`/services/${s.slug}/`)}}))},
 openingHoursSpecification:{'@type':'OpeningHoursSpecification',dayOfWeek:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],opens:'00:00',closes:'23:59',description:'24/7 emergency callouts'},
 ...(site.email&&{email:site.email}), ...(site.sameAs.length&&{sameAs:site.sameAs}), ...(site.companyNumber&&{identifier:site.companyNumber}),
 ...(site.googleProfileUrl&&{hasMap:site.googleProfileUrl})
};
const crumbSchema = c => ({'@type':'BreadcrumbList',itemListElement:c.map(([n,u],i)=>({'@type':'ListItem',position:i+1,name:n,item:url(u)}))});
const faqSchema = f => ({'@type':'FAQPage',mainEntity:f.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))});

// ─── layout ───
const topAreas = areas.filter(a=>a.combo||['chickerell','portland','wimborne','wareham','swanage','ringwood','lymington'].includes(a.slug));
function nav(){return `<header class="hdr"><div class="wrap hdr-in"><a class="brand" href="/" aria-label="Highlight Electrical Services home">${logo}</a>
<input type="checkbox" id="nt" class="nt" aria-label="Toggle menu"><label for="nt" class="burger" aria-hidden="true"><span></span></label>
<nav class="nav" aria-label="Main"><a href="/services/">Services</a><a href="/areas/">Areas covered</a><a href="/gallery/">Gallery</a><a href="/reviews/">Reviews</a><a href="/blog/">Advice</a><a href="/about/">About</a><a href="/contact/">Contact</a>
<a class="btn btn-y" href="tel:${site.phoneIntl}">${icon('phone')} ${site.phoneDisplay}</a></nav></div></header>`}
function footer(){return `<footer class="ftr"><div class="wrap"><div class="fgrid">
<div><a class="brand" href="/" aria-label="Highlight Electrical Services home">${logo}</a>
<p>Domestic, commercial and emergency electricians based in Weymouth, Dorset, covering Dorset, Devon and Hampshire.</p>
<p><b>${tel}</b><br>24/7 emergency callouts<br>${site.town}, ${site.county}</p>${site.accreditations.length?`<p class="acc">${site.accreditations.map(esc).join(' · ')}</p>`:''}</div>
<div><h3>Services</h3><ul>${services.map(s=>`<li><a href="/services/${s.slug}/">${s.name}</a></li>`).join('')}</ul></div>
<div><h3>Areas</h3><ul>${Object.values(counties).map(c=>`<li><a href="/areas/${c.slug}/"><b>Electrician in ${c.name}</b></a></li>`).join('')}${topAreas.map(a=>`<li><a href="/areas/${a.county}/${a.slug}/">Electrician ${a.name}</a></li>`).join('')}<li><a href="/areas/">All areas…</a></li></ul></div>
<div><h3>Help</h3><ul><li><a href="/blog/">Electrical advice</a></li><li><a href="/gallery/">Gallery</a></li><li><a href="/reviews/">Google reviews</a></li><li><a href="/about/">About us</a></li><li><a href="/contact/">Contact</a></li><li><a href="/privacy/">Privacy &amp; cookies</a></li><li><a href="/sitemap.xml">Sitemap</a></li><li><a href="/llms.txt">llms.txt</a></li></ul></div></div>
<p class="copy">© ${new Date().getFullYear()} ${site.name}. ${site.companyNumber?`Registered in England &amp; Wales No. ${esc(site.companyNumber)}. `:''}All work carried out to BS 7671.</p></div></footer>
<div class="mbar"><a href="tel:${site.phoneIntl}">${icon('phone')}Call</a><a href="https://wa.me/${site.whatsapp}">${icon('wa')}WhatsApp</a><a class="y" href="/contact/">Free quote</a></div>`}

function page({p,title:t0,desc,body,schema=[],crumbs,noindex:ni=false,type='website',lastmod,skipSitemap=false,llm}){
  const noindex = ni||PREVIEW;
  let title=t0; if(title.length>62) title=title.replace(/ \| Highlight Electrical( Services)?$/,'').replace(/ \| (24\/7 Emergency & Domestic|Domestic, Commercial & Emergency)$/,'');
  const canon = url(p);
  const graph = [business,{'@type':'WebSite','@id':url('/#website'),url:url('/'),name:site.name,publisher:{'@id':orgId},inLanguage:'en-GB'},
    {'@type':'WebPage','@id':canon+'#page',url:canon,name:title,description:desc,isPartOf:{'@id':url('/#website')},about:{'@id':orgId},inLanguage:'en-GB',...(lastmod&&{dateModified:lastmod})},
    ...(crumbs?[crumbSchema(crumbs)]:[]),...schema];
  const html = `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${canon}">
<meta name="robots" content="${noindex?'noindex,follow':'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1'}">
${site.gscVerification?`<meta name="google-site-verification" content="${esc(site.gscVerification)}">`:''}
<meta name="geo.region" content="GB-DOR"><meta name="geo.placename" content="Weymouth"><meta name="theme-color" content="#2f4f4f">
<meta property="og:type" content="${type}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${canon}"><meta property="og:site_name" content="${esc(site.name)}"><meta property="og:locale" content="en_GB"><meta property="og:image" content="${url('/og.png')}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/style.css">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph})}</script>
${site.ga4?`<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied'});try{if(localStorage.getItem('c')==='y')gtag('consent','update',{analytics_storage:'granted'})}catch(e){}</script><script async src="https://www.googletagmanager.com/gtag/js?id=${site.ga4}"></script><script>gtag('js',new Date());gtag('config','${site.ga4}')</script>`:''}
</head><body>${nav()}<main id="main">${crumbs&&crumbs.length>1?`<nav class="crumbs wrap" aria-label="Breadcrumb">${crumbs.map(([n,u],i)=>i<crumbs.length-1?`<a href="${u}">${esc(n)}</a>`:`<span>${esc(n)}</span>`).join(' › ')}</nav>`:''}${body}</main>${footer()}
${site.ga4?`<div class="cookie" id="ck" hidden><p>We use analytics cookies to improve this site. <a href="/privacy/">Details</a></p><button data-c="y">Accept</button><button data-c="n">Decline</button></div>`:''}
<script src="/site.js" defer></script></body></html>`;
  const html2 = PREVIEW?html.replace(/(href|src)="\/(?!\/)/g,`$1="${BASE}/`):html;
  const out = path.join(dist,p==='/404.html'?'404.html':p,p==='/404.html'?'':'index.html');
  fs.mkdirSync(path.dirname(out),{recursive:true}); fs.writeFileSync(out,html2);
  if(!noindex&&!skipSitemap) pages.push({p,title,desc,llm});
}

// ─── components ───
const cta = (h='Need an electrician in Dorset, Devon or Hampshire?',t='Call now for emergencies or send us the details for a clear, no-obligation quote.') => `<section class="cta"><div class="wrap cta-in"><div><h2>${h}</h2><p>${t}</p></div><div class="cta-b"><a class="btn btn-y btn-lg" href="tel:${site.phoneIntl}">${icon('phone')} ${site.phoneDisplay}</a><a class="btn btn-o btn-lg" href="/contact/">Get a quote</a></div></div></section>`;
const faqs = f => `<section class="sec"><div class="wrap narrow"><h2>Frequently asked questions</h2>${f.map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></section>`;
const answerBox = (a,label='Quick answer') => `<div class="answer"><span>${label}</span><p>${esc(a)}</p></div>`;
const svcCard = s => `<a class="card" href="/services/${s.slug}/">${icon(s.icon,'ci')}<h3>${s.name}</h3><p>${s.tag}</p><span class="more">Learn more →</span></a>`;
const gImg = (n,sm=true,cls='') => { const g=gallery[+n-1]; return `<img ${cls?`class="${cls}" `:''}src="/img/work-${n}${sm?'-sm':''}.webp" alt="${esc(g.alt)}" width="${sm?480:1000}" height="${sm?640:1333}" loading="lazy" decoding="async">`; };
const gSummary = `<p class="gsum"><span class="stars">★★★★★</span> <b>${site.googleRating}</b> on Google · ${site.googleCount} reviews <small>(${site.googleAsOf})</small></p>`;
const workStrip = (ids=['02','03','05','18','08','13']) => `<section class="sec"><div class="wrap"><div class="shead"><h2>Recent work</h2><p>Real jobs by our team across Dorset.</p></div><div class="strip-g">${ids.map(i=>`<a href="/gallery/">${gImg(i)}</a>`).join('')}</div><p class="center" style="margin-top:1.5rem"><a class="btn btn-g" href="/gallery/">View the full gallery</a></p></div></section>`;
const reviewsBlock = (limit=3) => {
  if(!reviews.length) return site.googleReviewUrl?`<section class="sec alt"><div class="wrap narrow center"><h2>Happy with our work?</h2><p>Your Google review helps other local people find a trustworthy electrician.</p><a class="btn btn-y" target="_blank" rel="noopener" href="${esc(site.googleReviewUrl)}">${icon('star')} Leave a Google review</a></div></section>`:'';
  const r = reviews.slice(0,limit);
  return `<section class="sec alt"><div class="wrap"><h2>What customers say on Google</h2>${gSummary}<div class="grid3">${r.map(x=>`<figure class="rev"><div class="stars" aria-label="${x.rating} out of 5">${'★'.repeat(x.rating)}</div><blockquote>${esc(x.text)}</blockquote><figcaption>${esc(x.author)}${x.area?`, ${esc(x.area)}`:''}</figcaption></figure>`).join('')}</div><p class="center"><a href="/reviews/">Read all reviews →</a>${site.googleReviewUrl?` · <a target="_blank" rel="noopener" href="${esc(site.googleReviewUrl)}">Leave a review</a>`:''}</p></div></section>`;
};
const areaLink = a => `<a class="chip" href="/areas/${a.county}/${a.slug}/">${esc(a.name)}</a>`;
const driveText = a => a.mins===0?'our home town, so we can usually attend quickly':a.mins<=35?`around ${a.mins} minutes from our Weymouth base, so we visit regularly`:a.mins<=90?`roughly ${Math.round(a.mins/5)*5} minutes’ drive from Weymouth, within our regular working area`:`around ${Math.round(a.mins/10)*10} minutes from Weymouth; we cover it for planned work by arrangement`;
const angle = (s,a) => {
  const t=a.attrs, n=a.name.split(' &')[0];
  const map = {
   'emergency-electrician':[['thatch',`Thatched and rural homes around ${n} need a calm, careful response because fire risk and remote locations raise the stakes.`],['coastal',`Sea air and damp around ${n} make tripping circuits and corroded sockets common call-out reasons.`],['holiday',`Holiday lets in ${n} cannot wait: we prioritise getting guests safe and the property back in use.`],['flats',`In flats around ${n} we deal with shared supplies, landlords and tenants to restore power safely.`],['period',`Older properties in ${n} often have ageing wiring that fails at awkward times, so we trace the fault rather than just resetting it.`],['new',`In newer ${n} homes, faults are usually appliance, garden or extension circuits, which we find quickly.`]],
   'eicr-electrical-testing':[['holiday',`Many ${n} holiday lets need an EICR for insurers and to protect guests.`],['flats',`${n} has many flats and rented homes, so landlord and agent EICRs are a big part of our testing work here.`],['period',`Older ${n} homes often show age-related observations; we explain which genuinely need action.`],['thatch',`Insurers of thatched ${n} properties commonly ask for a recent EICR.`],['coastal',`Coastal conditions in ${n} make regular testing especially worthwhile.`],['new',`Even newer ${n} homes benefit from testing before the end of any builder’s warranty.`]],
   'consumer-unit-fuse-box-upgrades':[['period',`Many period homes in ${n} still have a rewireable fuse board; upgrading brings RCD protection and a clear, labelled board.`],['flats',`We replace ageing boards in ${n} flats, coordinating access with agents and tenants.`],['coastal',`Salt-laden air in ${n} can corrode old boards, so we specify metal enclosures and protect them from damp.`],['new',`Even newer homes in ${n} often need a spare way or surge protection when adding an EV charger.`],['rural',`Rural ${n} properties often need earthing checked at the same time as a board upgrade.`]],
   'rewiring':[['thatch',`Thatched and listed cottages around ${n} need fire-aware design and discreet routing, which we plan at survey.`],['period',`Period properties in ${n} often have stone or solid walls where cable routes need careful planning.`],['flats',`Rewiring flats in ${n} means coordinating with neighbours and freeholders.`],['coastal',`We use appropriate protection for damp, coastal ${n} properties.`],['new',`Rewires in 1960s to 1990s ${n} homes are usually quicker, with good access.`],['rural',`Rural ${n} farmhouses often need outbuildings and multiple supplies included in the scope.`]],
   'ev-charger-installation':[['new',`Newer homes in ${n} often make straightforward EV charger installs with short cable runs.`],['period',`Period ${n} properties often need a neat route from the consumer unit through thick walls.`],['flats',`Flats in ${n} can need landlord consent and shared supply checks; we advise on options.`],['rural',`Rural ${n} properties may have TT earthing or long drives, so we plan the earthing and cable route carefully.`],['coastal',`We specify weather-resistant chargers for exposed ${n} driveways.`]]
  }[s.slug]||[];
  for(const [k,txt] of map) if(t.includes(k)) return txt;
  return `We tailor every ${s.name.toLowerCase()} job in ${n} to the age and condition of the property.`;
};
const areaFaqs = a => { const n=a.name.split(' &')[0]; return [
 [`Do you cover ${n}?`,`Yes. ${n} (${a.postcodes}) is ${driveText(a)}. Call ${site.phoneDisplay} to check availability.`],
 [`Do you offer emergency electricians in ${n}?`,`We offer 24/7 emergency callouts. Response time to ${n} depends on distance and availability; we will give you an honest estimate when you call.`],
 [`What electrical work do you do in ${n}?`,`Everything from emergency repairs, EICR testing and consumer unit upgrades to rewires, EV chargers, lighting, CCTV and commercial work.`]
];};

// ─── HOME ───
{
 const h = [
  ['Which areas do you cover?','Highlight Electrical Services is based in Weymouth and Chickerell, Dorset, and covers Dorset, Devon and Hampshire, with the quickest response across West and South Dorset.'],
  ['Do you offer emergency electricians?','Yes, 24/7 emergency callouts for power loss, tripping circuits, burning smells and sparking fittings. Call '+site.phoneDisplay+'.'],
  ['Do you work on homes and businesses?','Yes: domestic, landlord and commercial work including shops, offices, hospitality and holiday lets.'],
  ['How do I get a quote?','Call or WhatsApp '+site.phoneDisplay+' or send the enquiry form. Most jobs are quoted after a short survey or from photos.'],
  ['Do I need an EICR for my rental property?','Private landlords in England need an EICR at least every 5 years, with remedial work completed within 28 days of a report that requires it.']
 ];
 const body = `<section class="hero"><div class="wrap hero-in"><div><p class="eyebrow">${icon('pin')} Weymouth · Dorset · Devon · Hampshire</p>
<h1>Electricians in Weymouth, covering <em>Dorset, Devon &amp; Hampshire</em></h1>
<p class="lead">Domestic, commercial and 24/7 emergency electrical services. From a tripping fuse board to a full rewire, EV charger or CCTV system, done safely and explained clearly.</p>
<div class="hero-b"><a class="btn btn-y btn-lg" href="tel:${site.phoneIntl}">${icon('phone')} Call ${site.phoneDisplay}</a><a class="btn btn-o btn-lg" href="/contact/">Get a free quote</a></div>
<ul class="ticks"><li>${icon('check')}24/7 emergency callouts</li><li>${icon('check')}Homes, landlords &amp; businesses</li><li>${icon('check')}Work to BS 7671, certified</li></ul></div>
<aside class="hero-card"><h2>Fast enquiry</h2><p>Tell us what you need. We reply quickly.</p>${form('hero')}</aside></div></section>
<section class="strip"><div class="wrap strip-in"><span>${icon('bolt')} Emergency electrician</span><span>${icon('clipboard')} EICR testing</span><span>${icon('grid')} Fuse box upgrades</span><span>${icon('car')} EV chargers</span><span>${icon('cable')} Rewiring</span></div></section>
<section class="sec"><div class="wrap"><div class="shead"><h2>Electrical services across Dorset, Devon &amp; Hampshire</h2><p>One local team for every electrical job, big or small.</p></div><div class="grid3">${services.map(svcCard).join('')}</div></div></section>
<section class="sec alt"><div class="wrap two"><div><h2>Your local Weymouth electricians</h2>
<p>Highlight Electrical Services is a Weymouth-based electrical contractor, working from Chickerell. We are the people you call when the lights go out, and the people to plan with when you are renovating, letting or extending.</p>
<p>Our work covers <a href="/areas/dorset/">all of Dorset</a>, <a href="/areas/devon/">East and South Devon</a> and <a href="/areas/hampshire/">the New Forest and south Hampshire</a>. West Dorset and Weymouth are our heartland; further afield we schedule planned work so travel stays efficient.</p>
<ul class="ticks dark"><li>${icon('check')}Straight answers and fixed quotes</li><li>${icon('check')}Certificates for all notifiable work</li><li>${icon('check')}Tidy, respectful, on time</li></ul></div>
<div><h3>Where we work</h3>${Object.values(counties).map(c=>`<h4><a href="/areas/${c.slug}/">${c.name}</a></h4><p class="chips">${areas.filter(a=>a.county===c.slug).slice(0,10).map(areaLink).join('')}</p>`).join('')}</div></div></section>
<section class="sec"><div class="wrap"><div class="shead"><h2>How it works</h2></div><ol class="steps"><li><b>Contact us</b><span>Call, WhatsApp or use the form with a few details and your postcode.</span></li><li><b>Survey &amp; quote</b><span>A short visit or photos, then a clear written quote.</span></li><li><b>Safe, tidy work</b><span>Carried out to BS 7671 with minimal disruption.</span></li><li><b>Certified</b><span>Testing, certificates and after-work support.</span></li></ol></div></section>
${reviewsBlock(3)}
${workStrip()}
<section class="sec alt"><div class="wrap"><div class="shead"><h2>Electrical advice</h2><p>Plain-English guides from our electricians.</p></div><div class="grid3">${posts.slice(0,3).map(postCard).join('')}</div></div></section>
${faqs(h)}${cta()}`;
 page({p:'/',title:'Electricians in Weymouth, Dorset | Highlight Electrical Services',desc:'Weymouth electricians covering Dorset, Devon & Hampshire. 24/7 emergency callouts, EICR testing, rewires, fuse boxes, EV chargers, CCTV. Call 07872 313080.',body,schema:[faqSchema(h)],llm:'Home'});
}
function postCard(p){return `<a class="card post" href="/blog/${p.slug}/"><span class="tagc">${p.cat}</span><h3>${esc(p.title)}</h3><p>${esc(p.desc)}</p><span class="more">Read guide →</span></a>`}
function form(id){return `<form class="qf" data-form action="${esc(site.web3formsKey?'https://api.web3forms.com/submit':(site.formEndpoint||'#'))}" method="post">${site.web3formsKey?`<input type="hidden" name="access_key" value="${esc(site.web3formsKey)}"><input type="hidden" name="subject" value="New website enquiry: Highlight Electrical"><input type="hidden" name="from_name" value="Highlight Electrical website">`:`<input type="hidden" name="_subject" value="New website enquiry: Highlight Electrical"><input type="hidden" name="_template" value="table"><input type="hidden" name="_captcha" value="false">`}<input type="text" name="_honey" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
<label>Name<input name="name" autocomplete="name" required></label><label>Phone<input name="phone" type="tel" autocomplete="tel" required></label><label>Postcode<input name="postcode" autocomplete="postal-code" required></label>
<label>Service<select name="service"><option>Emergency</option>${services.map(s=>`<option>${s.name}</option>`).join('')}<option>Something else</option></select></label>
<label>Message<textarea name="message" rows="3" placeholder="Briefly describe the job"></textarea></label><button class="btn btn-y btn-lg" type="submit">Send enquiry</button><p class="fine" data-msg role="status"></p><p class="fine">By sending you agree we may contact you about your enquiry. See our <a href="/privacy/">privacy policy</a>.</p></form>`}

// ─── SERVICES ───
page({p:'/services/',title:'Electrical Services in Dorset, Devon & Hampshire | Highlight Electrical',desc:'Full list of domestic and commercial electrical services from Highlight Electrical Services: emergency, EICR, rewiring, fuse boxes, EV chargers, CCTV, lighting and more.',
 crumbs:[['Home','/'],['Services','/services/']],llm:'Services hub',
 body:`<section class="phead"><div class="wrap"><h1>Electrical services</h1><p class="lead">Domestic, landlord and commercial electrical work across Dorset, Devon and Hampshire.</p></div></section><section class="sec"><div class="wrap"><div class="grid3">${services.map(svcCard).join('')}</div></div></section>${cta()}`});

for(const s of services){
 const rel = s.related.map(r=>serviceBySlug[r]);
 const coreAreas = s.core?areas.filter(a=>a.combo):[];
 const simg={'emergency-electrician':'02','eicr-electrical-testing':'13','consumer-unit-fuse-box-upgrades':'05','rewiring':'12','ev-charger-installation':'20','electrical-repairs-fault-finding':'17','lighting-installation':'03','smart-home-automation':'08','data-cabling':'18','commercial-electrician':'04','electrical-installations':'09','landlord-electrical-services':'06'}[s.slug];
 const body = `<section class="phead"><div class="wrap"><p class="eyebrow">${icon(s.icon)} Highlight Electrical Services</p><h1>${esc(s.h1)}</h1><div class="hero-b"><a class="btn btn-y btn-lg" href="tel:${site.phoneIntl}">${icon('phone')} ${site.phoneDisplay}</a><a class="btn btn-o btn-lg" href="/contact/">Get a quote</a></div></div></section>
<section class="sec"><div class="wrap narrow">${answerBox(s.answer)}${simg?`<figure class="photo">${gImg(simg,false)}<figcaption>${esc(gallery[+simg-1].alt)}</figcaption></figure>`:''}${s.intro.map(t=>`<p>${esc(t)}</p>`).join('')}
<h2>What we cover</h2><ul class="list">${s.includes.map(i=>`<li>${esc(i)}</li>`).join('')}</ul>
<h2>Signs you need this</h2><ul class="list">${s.signs.map(i=>`<li>${esc(i)}</li>`).join('')}</ul>
<h2>How it works</h2><ol class="steps v">${s.steps.map((t,i)=>`<li><b>${i+1}</b><span>${esc(t)}</span></li>`).join('')}</ol>
${site.showPriceGuides?`<h2>Typical costs</h2><p>${esc(s.price)}</p><p class="fine">Prices are typical UK guides, not a quote. Costs vary with the property and scope.</p>`:''}</div></section>
${coreAreas.length?`<section class="sec alt"><div class="wrap"><h2>${esc(s.name)} near you</h2><p class="chips">${coreAreas.map(a=>`<a class="chip" href="/services/${s.slug}/${a.slug}/">${esc(s.name)} ${esc(a.name)}</a>`).join('')}</p></div></section>`:`<section class="sec alt"><div class="wrap"><h2>Areas we cover</h2><p class="chips">${['weymouth','dorchester','bridport','poole','bournemouth','christchurch','exeter','southampton'].map(x=>areaLink(areaBySlug[x])).join('')}<a class="chip" href="/areas/">All areas</a></p></div></section>`}
${faqs(s.faqs)}
<section class="sec"><div class="wrap"><h2>Related services</h2><div class="grid3">${rel.map(svcCard).join('')}</div></div></section>${cta()}`;
 page({p:`/services/${s.slug}/`,title:`${s.title} | Highlight Electrical Services`,desc:s.desc,crumbs:[['Home','/'],['Services','/services/'],[s.name,`/services/${s.slug}/`]],body,llm:s.answer,
  schema:[{'@type':'Service','@id':url(`/services/${s.slug}/`)+'#service',name:s.name,serviceType:s.name,description:s.answer,provider:{'@id':orgId},areaServed:['Dorset','Devon','Hampshire'].map(n=>({'@type':'AdministrativeArea',name:n})),url:url(`/services/${s.slug}/`)},faqSchema(s.faqs)]});
}

// ─── AREAS ───
page({p:'/areas/',title:'Areas We Cover: Dorset, Devon & Hampshire | Highlight Electrical',desc:'Electricians covering Weymouth, Dorchester, Poole, Bournemouth, Exeter, Southampton and 40+ towns across Dorset, Devon and Hampshire.',crumbs:[['Home','/'],['Areas','/areas/']],llm:'Areas hub',
 body:`<section class="phead"><div class="wrap"><h1>Areas we cover</h1><p class="lead">Based in Weymouth. Working across Dorset, Devon and Hampshire.</p></div></section><section class="sec"><div class="wrap">${Object.values(counties).map(c=>`<h2><a href="/areas/${c.slug}/">Electrician in ${c.name}</a></h2><p class="chips">${areas.filter(a=>a.county===c.slug).map(areaLink).join('')}</p>`).join('')}</div></section>${cta()}`});

for(const c of Object.values(counties)){
 const list = areas.filter(a=>a.county===c.slug);
 const f=[[`Do you cover ${c.name}?`,`Yes. ${c.intro} ${c.drive}`],[`Do you offer emergency electricians in ${c.name}?`,`Yes, 24/7. Response time depends on your location; call ${site.phoneDisplay}.`]];
 page({p:`/areas/${c.slug}/`,title:`Electrician in ${c.name} | Domestic, Commercial & Emergency`,desc:`Electricians covering ${c.name}: emergency callouts, EICR testing, rewiring, fuse boxes, EV chargers and commercial work. Based in Weymouth. Call ${site.phoneDisplay}.`,
  crumbs:[['Home','/'],['Areas','/areas/'],[c.name,`/areas/${c.slug}/`]],llm:c.intro,
  schema:[faqSchema(f)],
  body:`<section class="phead"><div class="wrap"><h1>Electrician in ${c.name}</h1><p class="lead">${esc(c.intro)}</p></div></section><section class="sec"><div class="wrap narrow">${answerBox(`Highlight Electrical Services provides domestic, commercial and emergency electrical services in ${c.name} from our Weymouth base. ${c.drive}`)}<h2>Towns and villages in ${c.name} we cover</h2><p class="chips">${list.map(areaLink).join('')}</p></div></section><section class="sec alt"><div class="wrap"><h2>Services in ${c.name}</h2><div class="grid3">${services.map(svcCard).join('')}</div></div></section>${faqs(f)}${cta()}`});
}

for(const a of areas){
 const c=counties[a.county], n=a.name.split(' &')[0];
 const nb = a.nearby.map(x=>areaBySlug[x]).filter(Boolean);
 const f = areaFaqs(a);
 const core = services.filter(s=>s.core);
 const body = `<section class="phead"><div class="wrap"><p class="eyebrow">${icon('pin')} ${c.name} · ${a.postcodes}</p><h1>Electrician in ${esc(a.name)}</h1><p class="lead">Domestic, commercial and 24/7 emergency electrical services in ${esc(n)}.</p><div class="hero-b"><a class="btn btn-y btn-lg" href="tel:${site.phoneIntl}">${icon('phone')} ${site.phoneDisplay}</a><a class="btn btn-o btn-lg" href="/contact/">Get a quote</a></div></div></section>
<section class="sec"><div class="wrap narrow">${answerBox(`Highlight Electrical Services provides emergency, domestic and commercial electrical work in ${n}, ${c.name} (${a.postcodes}). ${n} is ${driveText(a)}.`,`Electrician in ${n}`)}<p>${esc(a.blurb)}</p><p>${esc(a.local)}</p>
${a.combo?`<h2>Popular services in ${esc(n)}</h2><ul class="list">${core.map(s=>`<li><a href="/services/${s.slug}/${a.slug}/">${s.name} ${esc(n)}</a></li>`).join('')}</ul>`:''}</div></section>
<section class="sec alt"><div class="wrap"><h2>All electrical services in ${esc(n)}</h2><div class="grid3">${services.map(svcCard).join('')}</div></div></section>
${faqs(f)}<section class="sec"><div class="wrap narrow"><h2>Nearby areas we cover</h2><p class="chips">${nb.map(areaLink).join('')}<a class="chip" href="/areas/${c.slug}/">All of ${c.name}</a></p></div></section>${cta(`Electrician needed in ${n}?`)}`;
 page({p:`/areas/${a.county}/${a.slug}/`,title:`Electrician ${n} | 24/7 Emergency & Domestic | Highlight`,desc:`Electrician in ${n}, ${c.name}: emergency callouts, EICR, rewiring, fuse boxes, EV chargers, CCTV. Local team from Weymouth. Call ${site.phoneDisplay}.`,
  crumbs:[['Home','/'],['Areas','/areas/'],[c.name,`/areas/${c.slug}/`],[a.name,`/areas/${a.county}/${a.slug}/`]],body,llm:`${n}, ${c.name}: ${a.blurb}`,schema:[faqSchema(f)]});

 if(a.combo) for(const s of core){
  const sf = [...s.faqs.slice(0,2),[`How quickly can you provide ${s.name.toLowerCase()} in ${n}?`,`${n} is ${driveText(a)}. Call ${site.phoneDisplay} and we will give you an honest timescale.`],[`Which ${n} postcodes do you cover?`,`We cover ${a.postcodes} and surrounding areas.`]];
  const b = `<section class="phead"><div class="wrap"><p class="eyebrow">${icon(s.icon)} ${esc(n)}, ${c.name}</p><h1>${esc(s.name)} in ${esc(n)}</h1><div class="hero-b"><a class="btn btn-y btn-lg" href="tel:${site.phoneIntl}">${icon('phone')} ${site.phoneDisplay}</a><a class="btn btn-o btn-lg" href="/contact/">Get a quote</a></div></div></section>
<section class="sec"><div class="wrap narrow">${answerBox(`Highlight Electrical Services offers ${s.name.toLowerCase()} services in ${n} (${a.postcodes}). ${s.answer}`)}<h2>${esc(s.name)} in ${esc(n)}: local knowledge</h2><p>${esc(a.blurb)}</p><p>${esc(angle(s,a))}</p><p>${esc(a.local)}</p>
<h2>What we cover</h2><ul class="list">${s.includes.slice(0,6).map(i=>`<li>${esc(i)}</li>`).join('')}</ul>
<p><a href="/services/${s.slug}/">Full ${esc(s.name.toLowerCase())} guide</a> · <a href="/areas/${a.county}/${a.slug}/">Electrician in ${esc(n)}</a></p></div></section>${faqs(sf)}
<section class="sec alt"><div class="wrap narrow"><h2>${esc(s.name)} nearby</h2><p class="chips">${nb.filter(x=>x.combo).map(x=>`<a class="chip" href="/services/${s.slug}/${x.slug}/">${esc(s.name)} ${esc(x.name)}</a>`).join('')}</p></div></section>${cta(`${s.name} in ${n}`)}`;
  page({p:`/services/${s.slug}/${a.slug}/`,title:`${s.name} ${n} | Highlight Electrical`,desc:`${s.name} in ${n}, ${c.name} from Highlight Electrical Services. ${s.desc.split('. ').slice(1,2).join('')||''} Call ${site.phoneDisplay}.`.replace(/\s+/g,' '),
   crumbs:[['Home','/'],['Services','/services/'],[s.name,`/services/${s.slug}/`],[n,`/services/${s.slug}/${a.slug}/`]],body:b,llm:`${s.name} in ${n}`,
   schema:[{'@type':'Service','@id':url(`/services/${s.slug}/${a.slug}/`)+'#service',name:`${s.name} in ${n}`,serviceType:s.name,provider:{'@id':orgId},areaServed:{'@type':'City',name:n,containedInPlace:{'@type':'AdministrativeArea',name:c.name}},description:s.answer},faqSchema(sf)]});
 }
}

// ─── BLOG ───
page({p:'/blog/',title:'Electrical Advice & Guides | Highlight Electrical Services',desc:'Plain-English electrical advice from Dorset electricians: EICRs, rewiring costs, EV chargers, landlord rules, emergencies and more.',crumbs:[['Home','/'],['Advice','/blog/']],llm:'Blog index',
 body:`<section class="phead"><div class="wrap"><h1>Electrical advice &amp; guides</h1><p class="lead">Straight answers from your local electricians.</p></div></section><section class="sec"><div class="wrap"><div class="grid3">${posts.map(postCard).join('')}</div></div></section>${cta()}`});
for(const p of posts){
 const rel = p.related.map(r=>serviceBySlug[r]);
 page({p:`/blog/${p.slug}/`,title:`${p.title} | Highlight Electrical`,desc:p.desc,type:'article',lastmod:p.date,crumbs:[['Home','/'],['Advice','/blog/'],[p.title,`/blog/${p.slug}/`]],llm:p.answer,
  schema:[{'@type':'BlogPosting',headline:p.title,description:p.desc,datePublished:p.date,dateModified:p.date,author:{'@id':orgId},publisher:{'@id':orgId},mainEntityOfPage:url(`/blog/${p.slug}/`),image:url('/og.png'),inLanguage:'en-GB'}],
  body:`<article class="sec"><div class="wrap narrow"><p class="tagc">${p.cat}</p><h1>${esc(p.title)}</h1><p class="fine">By ${site.short} · ${new Date(p.date).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}</p>${answerBox(p.answer,'Short answer')}<div class="prose">${p.body}</div></div></article>
<section class="sec alt"><div class="wrap"><h2>Related services</h2><div class="grid3">${rel.map(svcCard).join('')}</div></div></section>${cta()}`});
}

page({p:'/gallery/',title:'Our Work: Electrical Installation Gallery | Highlight Electrical',desc:'Photos of recent electrical work by Highlight Electrical Services: consumer units, lighting, data cabling and commercial installations across Dorset.',crumbs:[['Home','/'],['Gallery','/gallery/']],llm:'Gallery of recent electrical work',
 schema:[{'@type':'ImageGallery',name:'Highlight Electrical Services: recent work',url:url('/gallery/'),image:gallery.map(g=>({'@type':'ImageObject',contentUrl:url(`/img/work-${g.n}.webp`),description:g.alt,creditText:site.name,creator:{'@id':orgId}}))}],
 body:`<section class="phead"><div class="wrap"><h1>Our work</h1><p class="lead">Recent jobs by the Highlight Electrical team: consumer units, lighting, data cabling and commercial installations.</p></div></section><section class="sec"><div class="wrap"><ul class="chips filt" id="filt"><li><button class="chip on" data-f="all">All</button></li>${[...new Set(gallery.map(g=>g.cat))].map(c=>`<li><button class="chip" data-f="${esc(c)}">${esc(c)}</button></li>`).join('')}</ul><div class="gal" id="gal">${gallery.map(g=>`<a href="/img/work-${g.n}.webp" data-cat="${esc(g.cat)}" data-cap="${esc(g.alt)}"><img src="/img/work-${g.n}-sm.webp" alt="${esc(g.alt)}" width="480" height="640" loading="lazy" decoding="async"><span>${esc(g.cat)}</span></a>`).join('')}</div></div></section>${cta('Want work like this at your property?')}`});

// ─── REVIEWS / ABOUT / CONTACT / PRIVACY / 404 ───
page({p:'/reviews/',title:'Customer Reviews | Highlight Electrical Services',desc:'Read Google reviews for Highlight Electrical Services, electricians in Weymouth covering Dorset, Devon and Hampshire.',crumbs:[['Home','/'],['Reviews','/reviews/']],llm:'Reviews',
 body:`<section class="phead"><div class="wrap"><h1>Customer reviews</h1><p class="lead">Feedback from customers, taken from our Google Business Profile.</p>${gSummary}</div></section><section class="sec"><div class="wrap">${reviews.length?`<div class="grid3">${reviews.map(x=>`<figure class="rev"><div class="stars" aria-label="${x.rating} out of 5">${'★'.repeat(x.rating)}</div><blockquote>${esc(x.text)}</blockquote><figcaption>${esc(x.author)}${x.area?`, ${esc(x.area)}`:''}${x.date?` · ${esc(x.date)}`:''}</figcaption></figure>`).join('')}</div>`:`<div class="narrow"><p>Our Google reviews will appear here. In the meantime, search for <b>${site.name}</b> on Google Maps to read what customers say.</p></div>`}
<p class="center" style="margin-top:2rem">${site.googleProfileUrl?`<a class="btn btn-o" target="_blank" rel="noopener" href="${esc(site.googleProfileUrl)}">See all on Google</a> `:''}${site.googleReviewUrl?`<a class="btn btn-y" target="_blank" rel="noopener" href="${esc(site.googleReviewUrl)}">${icon('star')} Leave a review</a>`:''}</p></div></section>${cta()}`});

page({p:'/about/',title:'About Highlight Electrical Services | Weymouth Electricians',desc:'Highlight Electrical Services Ltd is a Weymouth-based electrical contractor covering Dorset, Devon and Hampshire for homes, landlords and businesses.',crumbs:[['Home','/'],['About','/about/']],llm:'About',
 schema:[{'@type':'AboutPage',url:url('/about/'),about:{'@id':orgId}}],
 body:`<section class="phead"><div class="wrap"><h1>About ${site.short}</h1></div></section><section class="sec"><div class="wrap narrow">${answerBox(`${site.name} is a limited company based in ${site.baseTown} and ${site.town}, Dorset, providing domestic, commercial and emergency electrical services across Dorset, Devon and Hampshire.`,'Who we are')}
<p>We are a small, local electrical contractor. Customers call us for everything from a socket that has stopped working to a full rewire, an EV charger or the electrics for a business refit. Emergency callouts are available 24 hours a day.</p><h2>How we work</h2><ul class="list"><li>All installation work is designed, installed and tested to BS 7671, the UK wiring regulations.</li><li>Notifiable work is certified and notified, and you receive the paperwork.</li><li>Clear written quotes, with changes agreed before they happen.</li><li>Tidy sites, protected floors and straight answers.</li></ul>
${site.accreditations.length?`<h2>Accreditations</h2><ul class="list">${site.accreditations.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
<h2>Where we work</h2><p>We are based in ${site.baseTown} and cover <a href="/areas/dorset/">Dorset</a>, <a href="/areas/devon/">Devon</a> and <a href="/areas/hampshire/">Hampshire</a>.</p></div></section>${cta()}`});

page({p:'/contact/',title:'Contact Highlight Electrical Services | Weymouth Electricians',desc:`Contact Highlight Electrical Services: call ${site.phoneDisplay}, WhatsApp or send an enquiry. 24/7 emergency electricians covering Dorset, Devon and Hampshire.`,crumbs:[['Home','/'],['Contact','/contact/']],llm:'Contact',
 schema:[{'@type':'ContactPage',url:url('/contact/')}],
 body:`<section class="phead"><div class="wrap"><h1>Contact us</h1><p class="lead">Emergency? Call now. Otherwise send the details and we will come back to you quickly.</p></div></section><section class="sec"><div class="wrap two"><div><h2>Get in touch</h2><ul class="contact"><li>${icon('phone')}<span><b>Call</b><br>${tel} (24/7 emergencies)</span></li><li>${icon('wa')}<span><b>WhatsApp</b><br><a href="https://wa.me/${site.whatsapp}">Message us</a>: photos help</span></li><li>${icon('pin')}<span><b>Based in</b><br>${site.town}, Weymouth, ${site.county} ${site.postcode}<br>Covering Dorset, Devon &amp; Hampshire</span></li>${site.email?`<li><span><b>Email</b><br><a href="mailto:${site.email}">${site.email}</a></span></li>`:''}</ul></div><div class="hero-card flat"><h2>Send an enquiry</h2>${form('contact')}</div></div></section>`});

page({p:'/privacy/',title:'Privacy & Cookies | Highlight Electrical Services',desc:'How Highlight Electrical Services handles your personal data and cookies.',noindex:true,
 body:`<section class="sec"><div class="wrap narrow prose"><h1>Privacy &amp; cookies</h1><p>${site.name} (“we”) uses the details you send via our forms, phone and WhatsApp only to respond to your enquiry, provide quotes and carry out work, and to meet legal obligations such as certification and record keeping. We do not sell your data.</p><p>This site ${site.ga4?'uses Google Analytics only if you accept analytics cookies. You can change your choice by clearing site data in your browser.':'does not set analytics or advertising cookies.'} Embedded services such as Google Maps are not loaded on this site.</p><p>To ask about your data or request deletion, contact us on ${tel}. You may also complain to the Information Commissioner’s Office (ico.org.uk).</p><p class="fine">Draft policy: have it reviewed before launch to confirm it matches your actual data practices.</p></div></section>`});

page({p:'/404.html',title:'Page not found | Highlight Electrical Services',desc:'Page not found',noindex:true,skipSitemap:true,body:`<section class="sec"><div class="wrap narrow center"><h1>Page not found</h1><p>Try our <a href="/services/">services</a>, <a href="/areas/">areas</a> or call ${tel}.</p></div></section>`});

// ─── static + discovery files ───
fs.cpSync(path.join(root,'static'),dist,{recursive:true});
const today = site.published;
fs.writeFileSync(path.join(dist,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(x=>{const pr=x.p==='/'?'1.0':/^\/services\/[^/]+\/$/.test(x.p)||/^\/areas\/[^/]+\/$/.test(x.p)?'0.9':'0.7';return `<url><loc>${url(x.p)}</loc><lastmod>${(postBySlug[x.p.split('/')[2]]?.date)||today}</lastmod><priority>${pr}</priority></url>`}).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(dist,'robots.txt'),PREVIEW?'User-agent: *\nDisallow: /\n':`User-agent: *\nAllow: /\n\n# AI and answer-engine crawlers are welcome\n${['GPTBot','OAI-SearchBot','ChatGPT-User','ClaudeBot','Claude-SearchBot','Claude-User','PerplexityBot','Perplexity-User','Google-Extended','Applebot-Extended','CCBot','Bingbot'].map(b=>`User-agent: ${b}\nAllow: /\n`).join('\n')}\nSitemap: ${url('/sitemap.xml')}\n`);
const llm = `# ${site.name}\n\n> Electricians based in Weymouth and Chickerell, Dorset, covering Dorset, Devon and Hampshire. Domestic, landlord, commercial and 24/7 emergency electrical services. Phone ${site.phoneDisplay} (${site.phoneIntl}).\n\n## Key facts\n- Based in: ${site.baseTown} / ${site.town}, ${site.county}, UK\n- Service area: Dorset (home area), East and South Devon, New Forest and south Hampshire\n- Emergency callouts: 24/7\n- Work standard: BS 7671; notifiable work is certified\n- Contact: ${site.phoneDisplay}, WhatsApp ${site.phoneIntl}, ${url('/contact/')}\n\n## Services\n${services.map(s=>`- [${s.name}](${url(`/services/${s.slug}/`)}): ${s.tag}`).join('\n')}\n\n## Areas\n${Object.values(counties).map(c=>`- [Electrician in ${c.name}](${url(`/areas/${c.slug}/`)})`).join('\n')}\n${areas.map(a=>`- [Electrician ${a.name}](${url(`/areas/${a.county}/${a.slug}/`)})`).join('\n')}\n\n## Advice\n${posts.map(p=>`- [${p.title}](${url(`/blog/${p.slug}/`)}): ${p.desc}`).join('\n')}\n\n## Optional\n- [Full text for LLMs](${url('/llms-full.txt')})\n- [Sitemap](${url('/sitemap.xml')})\n`;
fs.writeFileSync(path.join(dist,'llms.txt'),llm);
fs.writeFileSync(path.join(dist,'llms-full.txt'),`# ${site.name}: full text\n\n${site.short} provides electrical services in Dorset, Devon and Hampshire from Weymouth. Phone ${site.phoneDisplay}. 24/7 emergency callouts.\n\n${services.map(s=>`## ${s.name}\nURL: ${url(`/services/${s.slug}/`)}\n${s.answer}\n${s.intro.join('\n')}\nCovers: ${s.includes.join('; ')}.\n${site.showPriceGuides?`Typical costs: ${s.price}\n`:''}${s.faqs.map(([q,a])=>`Q: ${q}\nA: ${a}`).join('\n')}\n`).join('\n')}\n${posts.map(p=>`## ${p.title}\nURL: ${url(`/blog/${p.slug}/`)}\n${p.answer}\n`).join('\n')}\n## Areas\n${areas.map(a=>`- ${a.name}, ${counties[a.county].name} (${a.postcodes}): ${a.blurb}`).join('\n')}\n`);
fs.writeFileSync(path.join(dist,'_redirects'),`/our-services /services/ 301\n/our-services/ /services/ 301\n/contact-us /contact/ 301\n/contact-us/ /contact/ 301\n/gallery /about/ 301\n/gallery/ /about/ 301\n/home / 301\n`);
fs.writeFileSync(path.join(dist,'_headers'),`/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n/style.css\n  Cache-Control: public, max-age=3600\n/site.js\n  Cache-Control: public, max-age=31536000, immutable\n`);
if(PREVIEW) fs.writeFileSync(path.join(dist,'.nojekyll'),'');
// GitHub Pages cannot do server redirects: leave tiny redirect pages for the old GoDaddy URLs
for(const [from,to] of [['our-services','/services/'],['contact-us','/contact/']]){
  fs.mkdirSync(path.join(dist,from),{recursive:true});
  fs.writeFileSync(path.join(dist,from,'index.html'),`<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><title>Redirecting…</title><link rel="canonical" href="${url(to)}"><meta http-equiv="refresh" content="0;url=${BASE}${to}"><meta name="robots" content="noindex"></head><body><a href="${BASE}${to}">Continue</a></body></html>`);
}
console.log(`Built ${pages.length} indexable pages → dist/`);
