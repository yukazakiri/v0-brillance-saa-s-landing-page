# DCCP public site: Cloudflare staging

This config targets `dccp-site-staging`, with no public hostname or production routes. Leave the separate admissions portal and mail DNS unchanged.

For the first Cloudflare build set `SKIP_DEPENDENCY_INSTALL=1` and use `npm install --include=dev --legacy-peer-deps --no-audit --no-fund && npm run cf:build`. This permits testing before regenerating the old lockfile. Deploy command: `npm run cf:deploy`. Commit a verified lockfile before relying on a permanent build pipeline.

Set the public site URL and public Sanity settings at build time. Do not commit private values. Keep the preview private and start without production write credentials. Before cutover, verify actual published CMS content and refresh, homepage, `/apply`, news, courses, sitemap, canonical URLs, and asset rendering. Use an approved synthetic test and test mailbox to verify the contact form. Confirm required secrets on the Worker only after verifying their purpose; recreate write-only values at the original providers if necessary. Check build and runtime limits before attaching public domains. Never attach or alter `portal.dccp.edu.ph`.
