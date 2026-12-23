# Google Search Console setup (Highlight Electrical Services)

1. Go to https://search.google.com/search-console → **Add property** → choose **Domain** and enter `highlightelectricalservices.co.uk`.
2. Verify with the **DNS TXT record** at the domain registrar (recommended; covers http/https/www). 
   *Alternative:* choose **URL prefix** → `https://highlightelectricalservices.co.uk/` → **HTML tag**, copy the `content="…"` value into `gscVerification` in `src/config.mjs`, run `npm run build`, deploy.
3. **Sitemaps** → submit `https://highlightelectricalservices.co.uk/sitemap.xml`.
4. **URL Inspection** → inspect the homepage and `/services/emergency-electrician/weymouth/` → *Request indexing*.
5. Keep the old GoDaddy URLs redirecting (`/_redirects` is generated for Netlify / Cloudflare Pages: our-services, contact-us, gallery).
6. Do this the same day: claim and complete the **Google Business Profile** (service area: Dorset, Devon, Hampshire; categories: Electrician, Emergency electrician; add the website URL), then paste the review link and profile URL into `src/config.mjs`.
7. Optional: set `ga4` in config (consent banner appears automatically). Link GA4 and Search Console in GA4 Admin → Product links.
8. After 2–4 weeks check **Performance** for queries like "electrician weymouth", and **Pages** for indexing problems.
