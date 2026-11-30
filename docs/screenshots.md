# Screenshot gallery

All images live in [`../screenshots/`](../screenshots) and are committed to this repository. The current UI set was captured on November 30, 2026 from the local Cloudflare Worker (`wrangler dev`) with Playwright, at 320, 390 and 1280 CSS pixels, in Persian and English.

## Post-deploy verification set (November 30, 2026)

Captured from the live site `https://arshia.rrast.ir` in the cloud browser **after** the deploy of commit `4f46b8f`, at 320, 390, 640, 768, 1024, 1280 and 1440 CSS pixels in Persian and English. The page was scrolled through before each `fullPage` shot so reveal animations had run; no mock HTML was used.

- [`../screenshots/live-2026-11-30/`](../screenshots/live-2026-11-30) — 42 WebP images: home, empty shop and pricing.
- [`../screenshots/local-2026-11-30/`](../screenshots/local-2026-11-30) — 24 WebP images: the admin tabs (overview, products, posts, payments, backup) at 390 and 1280 in both languages, plus `/shop` with one local test product.

Both folders store the shots as lossless WebP (`.webp`): decoding gives exactly the same pixels as the original PNG captures, while the two folders together take 10.3 MiB instead of 26.9 MiB. The older sets in [`../screenshots/`](../screenshots) are still PNG.

The admin set comes from a local `wrangler dev` with a local test password and `INDEXNOW_DISABLED=1`; the `disabled / FAIL` badge in the IndexNow box is that test configuration, not the production answer. The production shop had no published product when the live set was captured, so its empty state is real.

## How the earlier set was captured

- Browser: Playwright Chromium against the local Worker, not a mock or a design file.
- Widths: 320, 390 and 1280 pixels; the viewport height was 900 pixels.
- Full pages: `fullPage: true`, animations disabled, after scrolling through the page once so reveal effects had run.
- No retouching, no added browser chrome and no invented content.
- The local KV starts empty, so the shop screenshots show the real empty state ("No product has been published…"), not sample products.

## Current set

| Page | 320 | 390 | 1280 |
|---|---|---|---|
| Home (فارسی) | [final-home-fa-320.png](../screenshots/final-home-fa-320.png) | [final-home-fa-390.png](../screenshots/final-home-fa-390.png) | [final-home-fa-1280.png](../screenshots/final-home-fa-1280.png) |
| Home (English) | [final-home-en-320.png](../screenshots/final-home-en-320.png) | [final-home-en-390.png](../screenshots/final-home-en-390.png) | [final-home-en-1280.png](../screenshots/final-home-en-1280.png) |
| Pricing (فارسی) | [final-pricing-fa-320.png](../screenshots/final-pricing-fa-320.png) | [final-pricing-fa-390.png](../screenshots/final-pricing-fa-390.png) | [final-pricing-fa-1280.png](../screenshots/final-pricing-fa-1280.png) |
| Pricing (English) | [final-pricing-en-320.png](../screenshots/final-pricing-en-320.png) | [final-pricing-en-390.png](../screenshots/final-pricing-en-390.png) | [final-pricing-en-1280.png](../screenshots/final-pricing-en-1280.png) |
| Shop (فارسی) | [final-shop-fa-320.png](../screenshots/final-shop-fa-320.png) | [final-shop-fa-390.png](../screenshots/final-shop-fa-390.png) | [final-shop-fa-1280.png](../screenshots/final-shop-fa-1280.png) |
| Shop (English) | [final-shop-en-320.png](../screenshots/final-shop-en-320.png) | [final-shop-en-390.png](../screenshots/final-shop-en-390.png) | [final-shop-en-1280.png](../screenshots/final-shop-en-1280.png) |

## Gallery

### Home, Persian, 1280

![Home page in Persian at 1280 pixels](../screenshots/final-home-fa-1280.png)

### Home, English, 1280

![Home page in English at 1280 pixels](../screenshots/final-home-en-1280.png)

### Pricing, Persian, 1280

The four price cards, the three payment steps, the terms section and the short FAQ. The dark card is the free tier; the other three are the paid paths.

![Pricing page in Persian at 1280 pixels](../screenshots/final-pricing-fa-1280.png)

### Pricing, English, 1280

![Pricing page in English at 1280 pixels](../screenshots/final-pricing-en-1280.png)

### Mobile, 320 pixels

The same two pages at the narrowest tested width. The home page keeps its 2×2 menu and adds the full-width price link; the pricing page goes to one column.

| Home (فارسی) | Pricing (فارسی) |
|---|---|
| ![Home at 320 pixels in Persian](../screenshots/final-home-fa-320.png) | ![Pricing at 320 pixels in Persian](../screenshots/final-pricing-fa-320.png) |

## Other files in the folder

The folder also contains screenshots from earlier UI work: `v2-*`, `v3-*`, `prod-*`, `home2-*`, `a11y-*`, admin shots and layout audits. They are kept because they document earlier changes; they are not the current UI. Use the `final-*` set for the current state, and the two `docs/preview-*.png` files for the README header.
