# Cajun Shredder

Static marketing site for **Cajun Shredder — Land Clearing & Land Management in Blanco, TX**.

- Production domain (after DNS cutover): [cajunshredder.com](https://cajunshredder.com)
- GitHub Pages preview: [flosys-org.github.io/cajunshredder-site](https://flosys-org.github.io/cajunshredder-site/)

This repository is plain HTML, CSS, and JavaScript. Paths are relative so the same files work on the GitHub Pages project URL and later on the custom domain.

## Pages

- `/` Home
- `/about/` Family story and crew
- `/services/` Land clearing, dirt work, excavation, tree services
- `/gallery/` Curated job photography with filters and lightbox
- `/contact/` Site survey request form

## Local preview

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080/`.

## Deploy

Merging to `main` publishes through `.github/workflows/deploy-pages.yml`. Do not add a `CNAME` file until DNS cutover is approved. Leave Google Workspace MX, SPF, DKIM, and DMARC records unchanged.
