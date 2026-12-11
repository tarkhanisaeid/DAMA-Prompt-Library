# DAMA Prompt Library

Persian-first creative prompt catalog. Phase 1 is a public static prototype with no secrets or private team data. Open `index.html` using a local HTTP server. No deployment configured. Future phases: authenticated Worker/D1 admin, verified example images, Bale bot and DAMA Operations integration.

## v0.2 local editor

Run `python3 -m http.server 8000` in the repository and open `http://localhost:8000/admin.html`. Edit recipes, attach HTTPS example URLs, save local drafts, export prompts.json and review before replacing the repository file. The editor does not write to GitHub or provide authentication. Public catalog reads the repository JSON, not local drafts. Bale post preparation is manual copy/paste, not bot delivery. Never commit tokens, credentials or private assets. No deployment or paid services configured.

## v0.3 Worker/D1

Install dependencies with npm install. Run npm test and npm run build. Create a D1 database named dama-prompt-library, replace REPLACE_WITH_D1_ID in wrangler.toml, and apply migrations locally with npm run db:local. Set ADMIN_TOKEN (random at least 32 characters) in ignored .dev.vars for local testing, or Wrangler secret for production. Run npm run dev. /manage.html uses a bearer token held only in page memory. Public /api/prompts returns published entries only. All 50 seeds are drafts; public catalog is empty until reviewed examples are attached and entries published. Links use /?id=DP-001. Bale copy is manual; no webhook or bot delivery yet. Do not deploy until browser, migration, authorization and concurrency tests pass. No database or secret has been provisioned by this commit.

## v0.4 production

Open /production.html to select recipes, set subject, ratio and sample count, copy or export a Flow brief and CSV manifest. The static demo uses prompts.json; the Worker build uses published API or administrator token for drafts. production/FLOW-BATCH-01.txt and MANIFEST.csv contain 50 jobs and 400 planned stills (64 video keyframe studies). Filenames are manual tracking labels. Flow generation, image hosting and review are manual. In manage.html enter up to eight HTTPS image URLs in preferred order; the first is the cover and all are shown in detail. No images are generated or approved by this release.

## v0.5 editorial gallery

Responsive image-first grid, neutral paper background, editorial masthead, uncropped examples, keyboard focus, empty states and shareable prompt links. The wordmark and green accent are provisional, not the approved DAMA logo or palette. No sample images are fabricated. Browser and accessibility acceptance tests remain pending.
