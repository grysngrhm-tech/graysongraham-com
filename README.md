# graysongraham.com

Personal site and software showcase for Grayson Graham (Bend, Oregon), live at **https://graysongraham.com/**.

Built as a fast, zero-dependency static site on GitHub Pages — no build step, no frameworks, no analytics, and no third-party trackers.

## Features

- **Adaptive architectural layout:** Responsive across phones (`< 680px`), iPad Portrait (`680–1023px`, 2-column top hero), iPad Landscape / laptops (`1024–1359px`), and wide Mac displays (`1360px+`, 3-column dense project grid and 3-column timeline).
- **Expandable 4-tile software showcase:** Clicking any project tile (or `Inspect ⤢`) expands it into a `2×2` showcase stage with a custom theme-aware architectural SVG diagram explaining how the system works, engineering highlights, verified tech stack, and direct sign-in / documentation links. Public projects (`FireApproved`, `The Bend Emblem`) also include a `How It Works | Live Site` toggle.
- **Paper / Blueprint themes:** Toggle between warm architectural paper and dark Blueprint drafting mode (`localStorage`-persisted, respects `prefers-color-scheme`).
- **Command Palette (`⌘K` / `Ctrl+K` / `/`):** Instant keyboard search across projects, roles, external links, and quick actions (switch theme, copy NMLS ID `2273623`, copy URL).
- **15-year Tenure Map (`2012–2027`):** Interactive career/board span ruler synced with category filters (`All`, `Real Estate`, `Boards`, `HOA & ARC`).
- **Print CV stylesheet:** `@media print` strips interactive chrome and formats the page as a clean single-column bio.

## Repository layout

```text
index.html        Main document, JSON-LD ProfilePage schema, inline SVG system diagrams
styles.css        Design tokens (Paper + Blueprint themes), responsive grid, print rules
app.js            Vanilla JS: theme toggle, 4-tile showcase expansion, filters, Cmd+K palette
CNAME             GitHub Pages custom domain (graysongraham.com)
.nojekyll         Disables Jekyll processing on GitHub Pages
favicon.svg       Vector monogram favicon
llms.txt          Concise machine-readable profile & project index
robots.txt        Crawler rules + sitemap pointer
sitemap.xml       XML sitemap
img/
  grayson.jpg     Headshot portrait
  projects/       Optimized live captures for public project showcases
AGENTS.md         Operating rules for AI agents editing this repository
```

## Preview locally

No build step required:

```bash
python3 -m http.server 8080
```

Open http://127.0.0.1:8080/ (or open `index.html` directly).

## Hosting & DNS

- **Host:** GitHub Pages serving directly from `main` (`/`), with **Enforce HTTPS** enabled.
- **Registrar / DNS:** Squarespace Domains (`graysongraham.com`).
  - Apex `@` `A` records → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
  - `www` `CNAME` → `graysongraham.com` (redirects `301` → `https://graysongraham.com/`)
  - `family` `CNAME` → `family-wheel.pages.dev` (separate Cloudflare Pages deployment — do not modify from this repo)

## Boundaries

- Keep the stack zero-build (plain HTML, CSS, vanilla JS).
- Do not add analytics, chat widgets, cookies, or tracking scripts.
- Do not copy private Graham OS vault notes, home addresses, private financials, client architectural drawings, or family-tree personal names/passwords into this public repository.
