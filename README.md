# Anabela Hotian — Bilingual Portfolio (EN / ES)

Personal bilingual portfolio built with pure **HTML, CSS, and Vanilla JavaScript** (zero build step, ready for **GitHub Pages** and local `file://` preview).

## Project Structure

- `index.html` — Semantic HTML5 layout and section containers
- `css/styles.css` — Light-mode Editorial Modern & Technical styling
- `js/config.js` — Central configuration (contact links, profile photo path, section visibility)
- `js/locales/en.js` — English content (default language)
- `js/locales/es.js` — Spanish content (idiomatic transcreation)
- `js/app.js` — Bilingual switcher (`EN | ES`), URL/localStorage persistence, DOM rendering, copy-email & progressive portrait loader
- `assets/` — Place your optional profile photo here (`assets/profile.jpg`)
- `favicon.svg` — Editorial `AH` monogram icon

## Quick Customization Guide

1. **Email & GitHub URL**: Edit `js/config.js` (`contact.email`, `contact.githubUrl`, `contact.githubLabel`).
2. **Profile Photo (optional)**: Save your photo as `assets/profile.jpg`. It will automatically replace the `AH` monogram card without changing any code.
3. **Vistatec / GPI bullets & TMS/CAT tools**: Search for `// EDITABLE:` comments in `js/locales/en.js` and `js/locales/es.js`.
4. **Show/Hide Selected Highlights (`#projects`)**: Set `showProjectsSection: false` in `js/config.js` if you prefer to hide that section.

## Preview Locally

Double-click `index.html` to open it directly in any browser, or run a local static server:

```bash
python -m http.server 8000
```

## Deploy on GitHub Pages

1. Push this repository to GitHub (`main` branch).
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, then click **Save**.
