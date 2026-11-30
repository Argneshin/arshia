# AsliCode — notes for AI coding tools

A link page on one Cloudflare Worker with static assets. No framework, no build step.

**License:** PolyForm Noncommercial with `LICENSE-PERMISSIONS.md`: changes are fine, selling is not. Keep the license files and copyright lines.

| Path | What |
|---|---|
| `site.config.js` | All personal settings. Public, so no secrets here |
| `src/worker.js` | Routes, API, KV, cron, Telegram bot. Fills the HTML templates from the config |
| `src/home.html`, `src/overlay.html`, `src/404.html` | Templates with `{{key}}` placeholders (see `renderHome` / `handleOverlay` / `fill`) |
| `public/` | Served as is: `style.css`, `app.js`, `grid.js`, `tips.js`, `world-map.js`, `logo.png`, `og.png` |
| `wrangler.jsonc` | KV binding `STATS_KV`, cron every minute, assets folder |

Content pages: `/projects` and `/blog` (with `/blog/<slug>`, `/blog/feed.xml` and `.md` twins) are server-rendered from the KV entry `content:v1`. They are edited at `/admin/content` (Basic auth with `STATS_PASSWORD`), which posts to `/api/content`; `getContent()` caches the entry for 15s and `saveContent()` clears that cache. Never write the KV entry by hand. Visits are counted per path (`u:` keys in the same batched `clicks:v1` counter, see `isCountedPath()`); `/stats` shows them as a table and a bar chart. Projects and posts carry a `status` of `published` or `draft`; every public surface (pages, post URLs, `.md` twins, feed, sitemap) reads through `publishedOnly()`, so a draft never leaks. A draft post can still be previewed at `/blog/<slug>` (and its `.md` twin) with admin Basic auth; that response is `noindex, nofollow` with `no-store` caching, and `/admin/content` shows a Preview link beside each draft. `/admin/content.json` downloads the whole entry as a JSON backup, and the panel edits existing items in place. After each save the changed public URLs are pushed to Bing and Yandex with IndexNow: the key is `seo.indexNowKey` in `site.config.js`, served at `/<key>.txt`, and `submitIndexNow()` is skipped when `INDEXNOW_DISABLED=1` (use that in local tests). Every shell starts with a skip link to `#main` and honours `prefers-reduced-motion`; the `.skip` and motion rules live twice, in `public/style.css` for the home page and in `A11Y_CSS` for the server-rendered pages, so change both. Text pages share `docShell()`; post bodies go through `miniMd()` (escapes first, then headings, lists, links).

- The browser gets its settings from `window.SITE` (`clientSite()` in the worker). `off('part')` in `app.js` tells if a part is off; CSS hides it with `.off-<part>` on `<body>`.
- New routes: `/shop` (Daramet Plus products, scraped server-side) and `/shop2` (NoaPay arbitrary-amount invoice flow). NoaPay API key and webhook secret are stored in KV under `noapay:v1` and edited from `/admin/content`; orders under `noapay:orders`, webhook at `/noapay/webhook` with HMAC verification. `/admin/content` also restores/merges `content:v1` from an uploaded JSON backup (replace or merge by id/slug) and shows the IndexNow result (Bing/Yandex response codes) after each save. IndexNow now submits only HTML pages (no `.md` twins or feed).
- Developer surface (all public, read-only, no key): `/developers` (portal with quickstart and auth notes), `/openapi.json` (OpenAPI 3.1), `/.well-known/api-catalog` (RFC 9727, `application/linkset+json`), `/ask` (NLWeb v0.55 in JSON or SSE), `/api/sandbox/echo` (echoes a JSON body, writes nothing) and `/.well-known/agent-skills/index.json`. The skills index lists `public/skills/*.md`; those files are imported as text (see the `rules` globs in `wrangler.jsonc`) so the SHA-256 digest always matches the served bytes. Keep the LLM-facing files (`/llms.txt`, `/index.md`, sitemap and `handleLlms`) in sync when adding a route. `/ask` indexes `PAGES` bodies plus published projects and posts in **both** languages, so a query does not need the page's language.
- Rate limits use `overLimit()` and are **async**: always `await` it (`if (await overLimit(...))`). A missing `await` makes the Promise truthy and returns 429 to every request.
- Values put into HTML go through `escHtml`, values put into a script go through `scriptJson`.
- Texts exist in `fa` and `en` (`I18N` in `app.js`). Add both. The page is RTL in Persian: use logical CSS properties (`inset-inline-start`, `margin-inline-end`). Elements with `data-i18n-aria` / `data-i18n-placeholder` get their `aria-label` / `placeholder` translated by `applyLang()`; the guestbook validates in `app.js` and shows `#gbErr` (`role="alert"`, `aria-invalid` on the field) instead of the browser bubble. Dialogs are native `<dialog>` + `showModal()`, which already trap focus, close on Escape and restore focus.
- The fixed language switch and achievements button fade out while scrolling down and come back when scrolling stops or up (`html.scroll-down` in `style.css`, 500ms timer in `app.js`). They keep `pointer-events:none` only while invisible, and `:focus` / `:focus-within` restores them for keyboard users.
- KV free plan: 1,000 writes a day. Do not write on every request; see `trackClick`.
- Workers: never share a promise between requests. `memo()` caches values only.
- Bot texts are in Persian.
- Before finishing: `npm run check`, then `npm run dev` and look at `/`, `/?lang=en` and `/overlay?demo=1`.
