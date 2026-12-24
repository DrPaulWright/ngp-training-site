# NGP clinical training portal

Source for Northenden Group Practice's clinical training portal.
Hosting: Cloudflare Pages. Access control: Cloudflare Access (email login).

## Structure
- `index.html` — portal landing page (module list)
- `opioid-safety/index.html` — high-dose opioid review module
- `assets/gate.js` — privacy-notice gate and shared records helper

## Deploying
Plain static site, no build step. Connected to Cloudflare Pages: every push to
`main` deploys automatically. Build command: none. Output directory: repository root.

## Auth and records (in progress)
- Sign-in is handled by Cloudflare Access at the edge; no passwords live in this code.
- `assets/gate.js` reads the signed-in email from Access, shows the privacy notice,
  and records acknowledgements and attestations.
- Set `RECORDS_URL` in `assets/gate.js` once the records endpoint is ready (stage 3).
