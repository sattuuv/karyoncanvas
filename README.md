# Karyon Canvas

Free, open-source design editor (Canva alternative) by Karyon AI Labs. Runs fully in the browser — no account, no watermark, no Pro plan.

## Features
- **26 templates** — Instagram post/portrait/story/reel cover, YouTube thumbnail & banner, LinkedIn, Facebook, Pinterest, A4 poster, presentation, esports/gaming, blank sizes. Searchable by category.
- **AI background remover** — select an uploaded photo → "Remove background (AI)". Runs in-browser via `@imgly/background-removal` (ONNX); first use downloads the model (~30–80 MB from CDN, then browser-cached), photo never leaves the device. If the model cannot load (offline/CDN blocked), an automatic colour-key fallback removes plain/solid backgrounds.
- **Magic Resize** — convert the same design to 12 formats (IG, Story, YouTube, LinkedIn, Pinterest, A4, presentation…) with elements scaled and repositioned.
- **Text** — 24 fonts (Google Fonts), size, bold, alignment, letter spacing, line height, double-click to edit.
- **Text effects** — shadow, outline (width + colour), curved text.
- **Image tools** — upload, drag & drop, paste (Ctrl+V), flip, crop zoom, rounded corners, opacity, rotation.
- **Filters** — brightness, contrast, saturation, B&W, sepia, hue, blur + presets (Vivid, Mono, Warm, Cool, Vintage).
- **Shapes & stickers** — box, circle, triangle, star, line, badge, 20 emoji stickers.
- **34 free assets** — 16 gradient backgrounds, 7 patterns, 11 shapes/frames (original, MIT; see `assets/SOURCES.txt`, also zipped separately).
- **Alignment guides & snap** — elements snap to canvas centre/edges and to each other, with guide lines; align left/centre/right/middle buttons.
- **Layers** — reorder, duplicate, delete.
- **Copy/paste** — Ctrl+C / Ctrl+V elements, paste images from clipboard.
- **Keyboard shortcuts** — undo/redo, duplicate (Ctrl+D), save (Ctrl+S), delete, arrow-key nudge (Shift = faster). Full list in the ⌨ Keys dialog.
- **Save** — design saved in browser localStorage.
- **Export** — full-resolution PNG, JPG, PDF and SVG, no watermark.
- **PDF Tools panel** (header → ▤ PDF Tools) — merge PDFs (reorder ↑↓), split/extract page ranges or split every page to ZIP, rotate pages (all or a range), images (JPG/PNG) → PDF (A4/Letter/fit + margin), and export the current design to PDF. Powered by pdf-lib + JSZip loaded from CDN on first use; files never leave the device. Encrypted PDFs may not open; no compression claim (images inside PDFs are not recompressed).

## Run locally
Open `index.html`, or serve the folder: `python3 -m http.server` then visit localhost.
Note: background-removal AI and Google Fonts need internet on first use; everything else works offline.

## Deploy
Static site — `wrangler.toml` included for Cloudflare Workers/Pages. Point `canvas.karyonailabs.org` at it.

## Licence
MIT. Not affiliated with Canva. Background-removal library: `@imgly/background-removal` (loaded from CDN at runtime, its own licence applies).
