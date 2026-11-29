# AGENTS.md

Operating rules for AI agents working in `grysngrhm-tech/graysongraham-com`.

## Architecture

- Static site deployed directly from `main` via GitHub Pages (`.nojekyll`, `CNAME` = `graysongraham.com`).
- Zero build step, zero frameworks, zero trackers. Keep all code in plain `index.html`, `styles.css`, and `app.js`.
- Every project showcase uses a custom theme-aware inline SVG architectural diagram (`viewBox="0 0 840 340"`) with unique `<pattern id="...-grid">` IDs so patterns never collide across diagrams. Public sites may also pair a `Live Site` screenshot tab under `img/projects/`.

## Hard boundaries (public repository)

- **Never** publish private vault notes, personal home addresses, private phone/email contact details, or internal financials.
- **Never** publish family names, living-relative details, or passwords from the Family Tree project. The Family Tree showcase links only to the encrypted unlock page (`https://family.graysongraham.com`) and uses an anonymous geometric wheel diagram.
- **Never** publish client architectural drawings or private loan/borrower data in `3D Plan Set` or `TD3` showcases.
- **Never** modify DNS records for `family.graysongraham.com` (hosted separately on Cloudflare Pages).
- Keep body prose in first person and free of em-dashes.

## Verification checklist before pushing to `main`

1. Verify `node --check app.js` passes and JSON-LD in `index.html` is valid JSON.
2. Verify all local `src`/`href` paths exist, no duplicate HTML IDs, no broken `#anchor` / `aria-controls` / `data-jump` targets, and no unused CSS classes.
3. Verify external links return `200` (or expected browser-only auth status).
4. Visually check desktop (`1680px`), laptop (`1280x760`), iPad Portrait (`820px`), and mobile (`390px`, `scrollWidth === innerWidth`) in both **Paper** and **Blueprint** themes.
5. Update `dateModified` in `index.html` JSON-LD and `<lastmod>` in `sitemap.xml` when making substantive content changes, and keep `llms.txt` aligned.
