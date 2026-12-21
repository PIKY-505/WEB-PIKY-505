# WEB-PIKY-505 - Personal Web Portfolio

A high-performance personal portfolio web application showcasing IT projects, certifications, technical resume, and interactive 3D WebGL backgrounds.

## 🚀 Overview

**WEB-PIKY-505** is built with modern frontend technologies to deliver a fast, responsive, and visually compelling experience. It highlights software engineering, systems administration (ASIR), cybersecurity, and frontend development projects.

## 🛠️ Tech Stack

- **React 19**: Component architecture and stateful UI workflows.
- **Vite**: Next-generation frontend tooling and development server with Hot Module Replacement (HMR).
- **Three.js & @react-three/fiber**: Hardware-accelerated 3D shaders, particle fields, and interactive WebGL canvas backgrounds.
- **Framer Motion**: Smooth modal transitions and spring animations.
- **Zustand**: Lightweight global state management for theme selection and modal navigation.
- **Sass (SCSS)**: Modular, maintainable styling structure.

## 📂 Project Structure

```text
scripts/
├── build-docs.sh            # Private CV/certificate PDFs -> watermarked, low-res WebP previews
├── capture-previews.py      # Records the animated theme previews (src/assets/img/bkg/*.webp)
└── preview.html             # Harness used by capture-previews.py (one background, no UI)
src/
├── assets/
│   ├── brand/               # Braille raven (dock logo + favicon)
│   ├── docs/                # Generated previews (output of build-docs.sh)
│   └── img/bkg/             # Animated background previews (<id>.webp)
├── components/
│   ├── Backgrounds/         # One component per background, lazy-loaded by BackgroundController
│   │   └── defaults/        # Default settings per background (first render + Reset)
│   ├── Portfolio/           # Projects, Certificates, Resume, DocViewer, theme selector
│   └── UI/                  # Dock, LoadingScreen, AsciiPlayer, BackgroundCustomizer
├── content/readmes/         # README snapshots shown in the Projects README viewer
├── lib/ascii/               # Vendored ascii-magic-art kit + pieces (MIT, see LICENSE there)
├── store/                   # Zustand global store (useStore.js)
└── styles/                  # SCSS stylesheets
```

### Changing a background's defaults

Edit its file in `src/components/Backgrounds/defaults/` (e.g. `glassCoins.js`). The React Bits
backgrounds added later share one file, `defaults/extra.js`: each entry holds its defaults and
the controls its settings panel shows, so a new one only needs an entry there. That single
object is used both on first render and by the customizer's Reset button. The background
shown on first load is `activeBackground` in `src/store/useStore.js`.

### Projects and their READMEs

Projects live in `src/components/Portfolio/Projects.jsx`. Private repos get a "Privado" badge
and no repository link. A project with `readme: "<name>"` shows `src/content/readmes/<name>.md`
in a GitHub-style viewer (Markdown + Mermaid diagrams). Those files are snapshots: refresh
public ones from GitHub; for private ones, remove local paths and anything sensitive first.
Keep READMEs free of local paths, usernames, local IPs and screenshots of your machine.

### CV and certificates

The original PDFs never enter the repo: put them in `private-docs/` (git-ignored, same
layout as the script expects) or pass another folder. `scripts/build-docs.sh [source dir]` renders them to
watermarked WebP previews (with personal data such as phone, address and DNI blacked out) in
`src/assets/docs/`, which `DocViewer` shows without a download link. Re-run it after updating a
document; if the CV layout changes, adjust the redaction boxes in the script.

## 💻 Getting Started

Requires Node.js 20.19 or newer (`.nvmrc` pins 22, the version CI uses).

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Local Development Server
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

### 3. Build for Production
```bash
npm run build
```
Optimized static files will be generated in the `dist/` directory.

### 4. Preview Production Build
```bash
npm run preview
```

## 🚢 Deployment

Every push to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes
`dist/` to GitHub Pages at <https://piky-505.github.io/WEB-PIKY-505/>. Pull requests run
`ci.yml` (install + build) first, so a broken build is caught before it is merged.

The site is served from a sub-path, so `base` in `vite.config.js` must stay `/WEB-PIKY-505/`
(change it if the repository is renamed). `npm run preview` serves the build under the same path.

## 📜 Featured Sections

- **Projects**: Catalog grouped by category (Ciberseguridad, Sistemas & Redes, Web...), from security tooling (AETHER, ALLMIND) and infrastructure (HOME-LAB, Fedora-Conf, the ASIR intermodular projects) to web work (TROYANET, Red-XTART, Geo-s-Corp). Public repos link to GitHub; private ones get a "Privado" badge, and several open their README in the built-in viewer.
- **Certificates**: Fortinet, Cisco Networking Academy and Accenture certificates, viewable as protected previews.
- **Resume**: Technical background, education and skills, plus a protected preview of the full CV.
- **Visual Themes**: Switch between interactive real-time backgrounds (Floating Lines, Light Pillars, Galaxy, Hyperspeed, Glass Coins, Faulty Terminal, Letter Glitch, ASCII Art, Silk, Pixel Snow, Ballpit, Gradient, Scanner, plus 14 React Bits effects such as Lightfall, Radar, Grid Scan and Web Threads), each with its own settings panel.
- **Loading screen**: Terminal-style boot log with a live ASCII animation; skippable with Enter/Esc.

## 🙏 Credits

- Several backgrounds (incl. Scanner and the 14 in `src/components/Backgrounds/reactbits/`, configured in `defaults/extra.js`) and UI pieces in `src/components/UI/reactbits/` (PillNav, Magnet, ClickSpark, StarBorder, SpotlightCard, TiltedCard, LogoLoop) come from [React Bits](https://reactbits.dev) (MIT + Commons Clause).
- ASCII animations from [ascii-magic-art](https://github.com/kailashsr38/ascii-magic-art) (MIT), vendored in `src/lib/ascii/`.

---
© 2026 PIKY-505. All rights reserved.
