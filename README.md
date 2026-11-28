# AURUM — Liquid Gold Perfume

A luxury perfume house website (dark + gold, serif display type) built with
React 19 + TypeScript + Vite + Tailwind v4.

## Source — honest note

This is a **cover-frame-only build**. The source was a Facebook reel cover frame
titled **"THIS WEBSITE IS MADE OF LIQUID GOLD"** showing a perfume site with a
perfume bottle and a liquid-gold splash. Facebook's login wall blocked watching
the reel itself, so only the title and cover were visible. Everything here is an
**original interpretation** of that type of site — the layout, copy, fragrances,
prices and code were all written from scratch. No source code, images or assets
from the reel were copied (there were none available to copy).

## What it does

- **Hero** — "THIS WEBSITE IS MADE OF LIQUID GOLD" headline, an inline-SVG
  perfume bottle (gold liquid, cap, splash arcs), signature scent card.
- **Scroll-driven liquid gold** — a tall sticky section where a gold vessel
  fills and the bottle's gold rises as you scroll, driven by real scroll
  progress (`requestAnimationFrame` + scroll listener). Shows a live progress
  percentage and four stage labels: The Pour → The Bloom → The Splash →
  Liquid Gold.
- **Fragrance collection** — six perfumes (Aurum Noir, Golden Oud, Citrus Sol,
  Fleur Dorée, Ambre Royal, Velvet Rose). Clicking one opens a detail modal
  with the full note pyramid (top / heart / base notes), description, and a
  50 ml / 100 ml size selector that changes the displayed price.
- **Scent quiz** — three questions (occasion, intensity, preferred notes)
  scored against the collection to recommend one perfume, with a "why this
  one" line and add-to-cart from the result.
- **Cart drawer** — quantity controls, remove, subtotal, demo checkout with a
  validated name/email form, and a confirmation with a demo order number
  (e.g. `AUR-123456`). Cart and language persist in `localStorage`.
- **Bilingual EN/AR** — language toggle persisted in `localStorage`;
  `dir="rtl"` when Arabic. All UI strings live in
  `locales/en/common.json` and `locales/ar/common.json` with exact key parity.
- **Demo only** — a small "Demo" note is shown; no payment is taken and no
  real orders are placed. No literal `{{...}}` placeholders anywhere in the UI.
  All visuals are CSS/SVG — no external photos.

## Run

```bash
npm install   # node_modules is symlinked to the shared template copy
npm run build # tsc + vite build → dist/
npm run dev   # local dev server
```

## Stack

React 19, TypeScript, Vite, Tailwind v4, @phosphor-icons/react,
Playfair Display + Manrope (Google Fonts).
