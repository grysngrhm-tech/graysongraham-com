# graysongraham.com

Personal site and software showcase for Grayson Graham (Bend, Oregon), live at **https://graysongraham.com/**.

Built as a fast, zero-dependency static site on GitHub Pages — no build step, no frameworks, no analytics, and no third-party trackers.

## Features

- **Adaptive architectural layout:** Responsive across phones (`< 680px`), iPad Portrait (`680–1023px`, 2-column top hero), iPad Landscape / laptops (`1024–1359px`), and wide Mac displays (`1360px+`, 3-column dense project grid and 3-column timeline).
- **Expandable software showcase:** Clicking any project tile (or `Inspect ⤢`) expands it to the full grid width, at the start of its row so the grid never leaves holes. Each opens a project-specific diagram of how the system works (built in HTML, so text stays readable at every width and the layout stacks on narrow screens), engineering highlights, verified tech stack, and direct sign-in / documentation links. Public projects (`FireApproved`, `The Bend Emblem`) also include a `How It Works | Live Site` toggle.
- **Light by default, dark on request:** The warm paper palette is the default. The dark Blueprint palette is served only when the visitor's device asks for dark mode (`prefers-color-scheme`). There is no theme switch.
- **Search:** One search box (or `⌘K` / `Ctrl+K` / `/`) finds projects and roles by name, title or description. Choosing a result opens the project or scrolls to the role.
- **Roles filter and tenure map:** The current roles can be filtered by `Real Estate`, `Boards` or `HOA & ARC`; the 2012–2027 tenure map follows the filter, and selecting a row jumps to that role.
- **Section links:** The left rail (and the top bar on tablets) links to Projects, Current Roles and Earlier.

Kept deliberately simple: no theme toggle, no project filter, no copy buttons or pop-up messages.
- **Print CV stylesheet:** `@media print` strips interactive chrome and formats the page as a clean single-column bio.

## Repository layout

```text
index.html        Main document, JSON-LD ProfilePage schema, responsive HTML project diagrams
styles.css        Design tokens (light palette, dark palette via prefers-color-scheme), responsive grid, print rules
app.js            Vanilla JS: showcase expansion and grid ordering, roles filter, tenure map jumps, section highlighting, search
CNAME             GitHub Pages custom domain (graysongraham.com)
.nojekyll         Disables Jekyll processing on GitHub Pages
favicon.svg       Vector monogram favicon
fonts/            Self-hosted Inter, Newsreader, JetBrains Mono (latin, OFL)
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
