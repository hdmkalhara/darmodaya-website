# Sri Darmodaya Daham Pasala

[Visit the school website](https://hdmkalhara.github.io/darmodaya-website/).

The site uses static HTML, CSS, JavaScript, and local assets. There is no build command.

## Update school information

Edit `index.html` in GitHub. The two versions of each translated sentence are marked `lang="en"` and `lang="si"`.

- **Notices** — in the section with `id="notices"`, copy a notice card and update its heading, description, and link in both languages. Use `<time datetime="YYYY-MM-DD">` when adding a confirmed date. Remove expired notices.
- **Admissions and contact** — update the phone links, email links, and the displayed contact details together when they change. Add a confirmed class timetable to the admissions section when available.
- **Gallery** — add approved photos under `assets/photos/`, then copy a gallery figure in `index.html` and update its image, dimensions, descriptions, and bilingual captions. Set its category to `school` or `temple`. Use photos with publication permission and remove image metadata before uploading.

GitHub repository collaborators can edit content through GitHub's editor. The site publishes from the root of `main` via GitHub Pages. The standard `github.io` address is included with free public-repository hosting.

To preview locally, run `python3 -m http.server 8000` in this directory and open `http://localhost:8000/`.

The third-party typefaces and their licensing terms are in `assets/fonts/`.
