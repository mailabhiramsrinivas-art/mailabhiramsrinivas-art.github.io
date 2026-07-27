# abhiramsrinivas.github.io

Personal academic site for Abhiram Srinivas — built with [Eleventy](https://www.11ty.dev/),
deployed to GitHub Pages by GitHub Actions on every push to `main`.

## Running it

```bash
npm install
npm run serve     # http://localhost:8080, live reload
npm run build     # one-off build into _site/
```

## Where things live

| Path | What |
| --- | --- |
| `src/_data/site.json` | Name, emails, URL, academic profile links. **Profiles set to `null` render as nothing** — no dead links. |
| `src/_data/projects.yaml` | Research and technical projects |
| `src/_data/talks.yaml` | Talks and seminars |
| `src/_data/cv.yaml` | Education, experience, teaching, extra-curriculars |
| `src/notes/*.md` | Notes, in Markdown. `$…$` and `$$…$$` maths render at build time. |
| `src/assets/css/tokens.css` | The Organic design system, vendored. Don't restyle here. |
| `src/assets/css/site.css` | Layout, responsive rules, page chrome |
| `src/assets/js/nav-graph.js` | The draggable site-map graph on the home page |
| `src/assets/files/` | CV PDF |

## Adding a note

Drop a Markdown file into `src/notes/`:

```markdown
---
title: A title
date: 2026-08-01
summary: One sentence, shown on the cards and in the RSS feed.
---

Prose, with inline maths like $\pi_k^s(X)$ and display maths:

$$\Omega_n^{SO} \cong \pi_n(MSO)$$
```

It appears automatically on `/teaching/#notes`, at `/notes/<filename>/`, and in
`/notes/feed.xml`. Nothing else to update.

## Things worth knowing

- **The site works with JavaScript disabled.** Every page renders in full from
  static HTML; the home page's parallax is progressive enhancement gated behind a
  `.js` class, and the scroll stage collapses to one screen without it. Keep it
  that way — search engines and PhD committees both benefit.
- **Maths is rendered at build time**, not in the browser. No CDN, no flash of raw
  TeX. KaTeX CSS and fonts are self-hosted under `src/assets/css/`.
- **Fonts are self-hosted** (`webfonts.css`, SIL OFL — see `webfonts/OFL.txt`).
  The one edit to the vendored `tokens.css` is its commented-out Google Fonts
  `@import`; it's documented in place.
- `npm audit` reports advisories in Eleventy's transitive `minimatch`. These are
  build-time-only dependencies that never reach the browser, and `audit fix
  --force` downgrades Eleventy. Left alone deliberately.

## To do

- **Rename the GitHub account** to something like `abhiramsrinivas`, for a URL
  that reads well on a PhD application. Three steps, in this order:
  1. Settings → Account → Change username.
  2. Rename this repo to `<newname>.github.io` — renaming the *account* does not
     rename the repo, and a user Pages site only works when the two match.
  3. Update `url` and `profiles.GitHub` in `src/_data/site.json`, then push.
     Those feed the canonical tags, sitemap, Open Graph URLs and JSON-LD.
- Swap the hero monogram for a real photograph: add `src/assets/img/abhiram.jpg`
  and replace the `.hero-photo` block in `src/index.njk` with an `<img>`.
- Fill in ORCID / arXiv / Google Scholar in `src/_data/site.json` once they exist.
- Regenerate `src/assets/img/og-card.png` if the tagline changes. It's built by a
  throwaway PIL script and stands Georgia in for Caprasimo, which PIL can't read
  from woff2 — worth redoing properly if you care about how the card looks.
