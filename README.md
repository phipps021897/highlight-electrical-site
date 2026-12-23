# Highlight Electrical Services: static SEO site
- `npm run build` → writes the site to `dist/` (no dependencies, Node 18+). `npm run serve` previews it.
- Edit business info in `src/config.mjs`; content in `src/data/{services,areas,posts}.mjs`; Google reviews in `src/data/reviews.json` (array of `{author,rating,text,date,area}`).
- Deploy `dist/` to Cloudflare Pages, Netlify or Vercel (static). `_redirects`/`_headers` are Netlify/Cloudflare format.
- Generated: sitemap.xml, robots.txt (AI crawlers allowed), llms.txt, llms-full.txt, JSON-LD (Electrician/LocalBusiness, Service, FAQPage, BlogPosting, BreadcrumbList).
- Search Console steps: `GOOGLE-SEARCH-CONSOLE-SETUP.md`.
