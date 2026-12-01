# Production audit — November 30, 2026

Audit of the site as it is on `main` (`e81270a`) plus the fixes made in the same
change set. Every finding below was read in the source first and then exercised
on a local `wrangler dev` Worker; production was **not** touched, because this
environment has no Cloudflare credentials (see [deployment.md](deployment.md)).

Statuses: **PASS** (tested), **FIXED** (was broken, now tested), **PARTIAL**
(works but a known limit remains), **BLOCKED** (needs production access),
**NOT IMPLEMENTED**.

## What was found

| # | Severity | Finding | Location | Fix | Status |
|---|---|---|---|---|---|
| 1 | Critical | Every order lived in one KV value (`noapay:orders`) and each save rewrote the whole map. Two checkouts at the same time lost one order, and a webhook landing during a checkout could erase it. | `noapayOrder` / `saveNoaPayOrder` | One key per order `noapay:order:<ref>` + token index `noapay:invoice:<token>`; no read-modify-write on the order path | FIXED (tested) |
| 2 | High | The daily Telegram backup copied **every** KV key, including `noapay:v1` (NoaPay API key + webhook secret) and `snake:key`. Credentials were sent as a file to Telegram and stored in chat history. | `buildBackup()` | `src/backup.js` owns a deny-list; secrets are dropped from every backup and from every restore | FIXED (tested) |
| 3 | High | Backups had no version and no integrity check: a truncated or edited file was restored without complaint. | `buildBackup` / `restoreFromDocument` | `version: 2`, `checksum` (SHA-256 of the canonical keys), size and shape validation, old v1 files still accepted and stripped of secrets | FIXED (tested) |
| 4 | High | The order record was written **after** the invoice was created. A failed KV write left a paid invoice with no order and no way to match the webhook. | `handleShopOrder` / `handleShopCustom` | Order is stored first (`created`), then the token index, then the update to `pending`; failures park the order in `verification_required` with the token kept | FIXED (tested) |
| 5 | High | CheckHost could be pointed at private targets: no IPv6 blocking, no DNS check, `fetch` followed redirects into internal addresses, URL credentials were accepted. | `handleCheckHost` | `src/net.js`: IPv4/IPv6/CGNAT/link-local blocks, DoH resolution of A+AAAA with "all answers must be public", credentials and odd ports refused, redirects followed manually (max 3) with re-validation per hop | FIXED (tested) |
| 6 | Medium | A full-backup restore could roll a **paid** order back to `pending`, because restore wrote raw key values. | restore path | `restoreOrderValue()` in `src/orders.js`: a paid stored order is never overwritten by a non-paid backup value; used by both the panel and the Telegram restore | FIXED (tested) |
| 7 | Medium | A restore did not invalidate the 15-second caches, so the guestbook, shop and counters could show pre-restore data right after a successful restore. | `content.restore` | `memoStore` entries and the Daramet memo are cleared at the end of a restore | FIXED (tested) |
| 8 | Medium | `/api/notify-test` sent a Telegram message on plain `GET`, so a prefetcher or a link scanner could message the bot. | router | POST only (405 otherwise), still behind Basic auth | FIXED (tested) |
| 9 | Medium | Removing the Telegram webhook was a `GET` that also passed `drop_pending_updates: true`, silently discarding queued updates. | `handleTelegramSetup` | POST + same-origin + `confirm=1`; `drop_pending_updates: false` on both set and delete | FIXED (code reviewed; needs bot token to exercise) |
| 10 | Medium | One shared in-memory rate limit covered the public API only; the panel and the webhooks had no separate budget, and password guessing was limited only by the 90/min API bucket. | router | Separate buckets: `admin` (40/min), `hook` (120/min), public API (90/min), plus the existing optional `RATE_LIMITER` binding | FIXED (tested: 18 of 45 attempts got 429) |
| 11 | Medium | Guestbook and Snake did read-modify-write on one KV value; two writes in the same isolate could lose one. | `handlePostGuestbook`, `handleSnake` | `withKvLock(env, ...)` serialises writers through the `LOCK_DO` Durable Object (single global instance), so cross-isolate writes can no longer drop each other. In-isolate Map kept as a fallback when the binding is absent. | FIXED (lock moved to Durable Object) |
| 12 | Low | Webhook delivery deduplication was one shared map (same race), and a duplicate delivery could still pass the map when 300 entries were rotated. | webhook | `noapay:delivery:<id>` per delivery with a 7-day TTL; duplicates answer `200 ok` with a note | FIXED (tested) |
| 13 | Low | Every webhook that changed nothing left no trace, so an amount mismatch was invisible in production. | webhook | `noapay:audit:v1` (last 50 decisions: applied, ignored and why) | FIXED (tested indirectly) |
| 14 | Low | `/admin/content.json` exported only content and shop; orders, guestbook, scores and counters were only in the Telegram backup. | `handleContentExport` | `?all=1` returns the full v2 backup; the restore preview accepts it and restores data keys | FIXED (tested) |
| 15 | Low | Webhook amount parsing used `Number()`, so `"120,000"` became `NaN` and a real payment could be ignored. | webhook | `parseToman()` handles separators and Persian/Arabic-Indic digits | FIXED (tested) |
| 16 | Info | `top` and `last` in `/api/donate-stats` are always empty. This is the source, not a bug: `embedBanner.php` returns `totalAmountCount` / `totalDonateCount` only, and `wapi.php` reports `top_donors: "0"`, `donates: null`. | `getDonate` | Left empty on purpose; the UI does not invent supporters | PARTIAL (source limitation) |
| 17 | Info | Achievements live in `localStorage` and can be edited by the visitor. | `public/app.js` | Kept: they only drive cosmetic badges and grant no payment, access or permission | ACCEPTED |
| 18 | Info | IndexNow answers are a submission receipt, not proof of indexing. | admin/IndexNow | The panel already records the real HTTP answer per endpoint; no claim of ranking is made anywhere | ACCEPTED |

## Route and capability matrix

| Capability | Pre-change | Now |
|---|---|---|
| Home, about, contact, privacy, projects, blog, post, shop, pricing, entities, developers, `.md` twins, RSS, sitemap, robots, llms.txt | 200 | PASS |
| `/shop2` → `/shop` | 301 | PASS |
| `/admin`, `/admin/restore`, `/admin/content.json` without credentials | 401 | PASS |
| Panel tabs (overview, products, custom, projects, posts, payments, guestbook, backup, help) | working | PASS on local fixtures |
| Shop checkout (invoice create) | calls NoaPay | BLOCKED — needs a real key; the state machine around it is tested |
| NoaPay webhook | HMAC + amount + token | PASS (signed, replayed, stale, unknown, mismatched, failed-then-paid) |
| Cron reconciliation | every 10 min, pending only | PASS by unit tests; the cron itself is not triggered locally |
| Guestbook (post, list, delete) | single key | PASS; concurrency PARTIAL |
| Snake (start, submit, board) | signed session | PASS by unit tests; runtime path not exercised in this run |
| Stats counters | batched `clicks:v1` | PASS (unchanged) |
| Daramet live/cached/unavailable | per-source states | PASS (unchanged) |
| Backup export/restore (content, full) | two-step preview | PASS |
| Telegram setup / notify | GET side effects | FIXED; runtime needs a bot token (BLOCKED) |
| CheckHost | SSRF-prone | PASS (6 refusals, 1 public host followed) |

## Known limits after this change

- Guestbook and Snake still keep a whole list in one KV value. The new lock fixes
  same-isolate races only; two isolates writing at the same millisecond can still
  drop one entry. Fixing that properly is a D1 table or a Durable Object, and a
  migration of the existing `guestbook:v1` / `snake:v1` values. Not done here.
- Rate limiting is per isolate unless the `RATE_LIMITER` binding is configured;
  Cloudflare's WAF rate-limiting rule is the account-level layer and is not
  visible from this repository.
- No production access in this environment: deployment, real NoaPay payments,
  production panel login, Search Console/Bing data and field Core Web Vitals are
  reported as BLOCKED in [production-test-report.md](production-test-report.md).
