# DAMA Prompt Library

Persian-first creative prompt catalog. Phase 1 is a public static prototype with no secrets or private team data. Open `index.html` using a local HTTP server. No deployment configured. Future phases: authenticated Worker/D1 admin, verified example images, Bale bot and DAMA Operations integration.

## v0.2 local editor

Run `python3 -m http.server 8000` in the repository and open `http://localhost:8000/admin.html`. Edit recipes, attach HTTPS example URLs, save local drafts, export prompts.json and review before replacing the repository file. The editor does not write to GitHub or provide authentication. Public catalog reads the repository JSON, not local drafts. Bale post preparation is manual copy/paste, not bot delivery. Never commit tokens, credentials or private assets. No deployment or paid services configured.

## v0.3 Worker/D1

Install dependencies with npm install. Run npm test and npm run build. Create a D1 database named dama-prompt-library, replace REPLACE_WITH_D1_ID in wrangler.toml, and apply migrations locally with npm run db:local. Set ADMIN_TOKEN (random at least 32 characters) in ignored .dev.vars for local testing, or Wrangler secret for production. Run npm run dev. /manage.html uses a bearer token held only in page memory. Public /api/prompts returns published entries only. All 50 seeds are drafts; public catalog is empty until reviewed examples are attached and entries published. Links use /?id=DP-001. Bale copy is manual; no webhook or bot delivery yet. Do not deploy until browser, migration, authorization and concurrency tests pass. No database or secret has been provisioned by this commit.
