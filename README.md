# Sri Darmodaya Daham Pasala

[Visit the school website](https://hdmkalhara.github.io/darmodaya-website/).

The site uses static HTML, CSS, JavaScript, and local assets. There is no build command.

## Update school information

Use the dashboard described below for routine changes. The website owner can also edit the repository directly.

To preview locally, run `python3 -m http.server 8000` in this directory and open `http://localhost:8000/`.

The third-party typefaces and their licensing terms are in `assets/fonts/`.

## Pages CMS

Routine edits use the [Pages CMS dashboard](https://app.pagescms.org/). The public site reads JSON from `content/` served by GitHub Pages. The forms and allowed media libraries are defined in `.pages.yml`. Existing homepage copy and photos in `index.html` provide initial fallbacks. External editable links are limited to HTTPS, and rich text is rebuilt from allowed elements without author-supplied attributes other than safe links.

- [Administrator setup, permissions, recovery and costs](guides/administrator.md)
- [Teacher and editor guide](guides/teacher.md)
- [ගුරුවරුන් සඳහා සිංහල මාර්ගෝපදේශය](guides/sinhala.md)

GitHub Pages publishes the root of `main`. Preview changes using the local HTTP server above. For a major update, use a branch and open a pull request. Keep current addresses and contact details synchronized with the built-in copy when adjusting the fallback. Set publication, expiry and event dates using Sri Lanka time. Keep only publication-ready data in the public repository.

## Search visibility and deployment

The Pages workflow builds two public language pages from the current Pages CMS content. To preview the deployment, run `npm ci`, `npm test`, and `npm run build` with Node.js 22 or newer, then serve `dist/` with `python3 -m http.server 8000 --directory dist`. The site base URL is in `site.config.json`.

See the [search visibility and deployment guide](guides/search-visibility.md) for the Pages settings change, Google and Bing verification, and domain migration.
