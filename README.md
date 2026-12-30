# Bundle Builder

A four-step security system builder with a live review panel. React, TypeScript and Vite.

## Run it

Needs Node 20.19 or newer.

```bash
npm install
npm start        # app and API at http://localhost:5173
```

Production build:

```bash
npm run build
npm run serve    # app and API at http://localhost:3000 (set PORT to change it)
```

Checks: `npm test` and `npm run lint`. Run Lighthouse on the production build, since `npm start` serves unminified code.

## How it works

- `server/catalog.json` holds every step, product, price and the starting selection. No component contains product-specific markup.
- `server/api.js` serves that file at `GET /api/catalog` (the bonus). Both servers above use it.
- `src/domain/` has the logic, without React: selection, review lines, totals and storage.
- `src/features/` has the builder and the review panel, and `src/components/` what they share.

All state is one map of quantities per product and color (`cam-v4:white`). Cards, counts, review lines and totals are calculated from it, so they can't get out of sync. "Save my system for later" stores it in `localStorage`, and it is checked against the catalog when it's restored.

## Decisions and tradeoffs

- **Pan v3 price:** the design shows $34.98 on the card but $47.98 for two in the review panel. I used the card price everywhere, so two cost $69.96 and the starting total is $209.87 instead of the design's $187.89. The savings stay at $50.92.
- **Totals:** as in the design, the total includes the first month of the plan, and the struck-through total leaves out shipping. The financing line has no formula in the design, so it is a fixed share of the total, taken from the design's own figures.
- **Minus button:** the Cam v4 card draws it disabled at 1. Here it is disabled only at 0, so items can be removed.
- **Steps 2 to 4:** they have no open design, so they reuse the product card with the products from the review panel. The last step has no "Next" button because nothing follows it.
- **Color names** appear in the review panel unless only the default color is chosen.
- **Restoring** brings back quantities and colors. Step 1 is always open on load.
- **Font:** Gilroy is commercial and can't go in a public repo, so I used Urbanist, the closest free match I found. A few lines wrap differently.
- **Photos:** the design has only 48px images of the grey and black Cam v4 and the black Pan v3. I made larger ones by recoloring its white photos.
- **Animations** are my addition. They use the Motion library (about 35 kB gzipped) and turn off when the system asks for reduced motion.
- **Contrast:** the pale group labels keep the design's color, which is below the WCAG minimum.

## Not finished

- "Learn More" links all go to wyze.com, because the design gives no destinations.
- Checkout shows a summary and places no order.
- The app needs its server, so static-only hosting won't work.
