# NGP clinical training portal

Source for Northenden Group Practice's clinical training portal, deployed on Netlify.

## Structure
- `index.html` — portal landing page (module list)
- `opioid-safety/index.html` — high-dose opioid review module
- `netlify.toml` — Netlify config (static site, no build step)

## Deploying
The site is a plain static site, no build step. When this repo is linked to the
Netlify site, every push to `main` deploys automatically.
