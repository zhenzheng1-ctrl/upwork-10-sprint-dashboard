# Upwork $10 Sprint Dashboard

This is a static website. It can be opened locally or deployed to GitHub Pages, Netlify, Vercel, Cloudflare Pages, or any static host.

Live site:

```text
https://zhenzheng1-ctrl.github.io/upwork-10-sprint-dashboard/
```

## Local Preview

Open `index.html` in a browser.

If a browser blocks clipboard access from local files, run a small static server from this folder:

```powershell
python -m http.server 8080
```

Then open:

```text
http://localhost:8080
```

## Deploy

Upload the whole `upwork-sprint-site` folder to a static host. The site has no build step and no backend.

## Edit Opportunities

Update `data.js`. Each opportunity includes:

- title
- category
- budget
- Upwork URL
- apply-if checks
- terms
- cover letter

The dashboard will render changes automatically on refresh.
