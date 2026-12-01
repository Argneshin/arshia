# Deployment — November 30, 2026

Domain: `https://arshia.rrast.ir`. Runtime: Cloudflare Worker with KV, Cron
triggers and (optional) the `RATE_LIMITER` binding.

## Bindings

| Binding | Type | Purpose |
|---|---|---|
| `KV` (namespace) | KV | All data: content, orders, guestbook, scores, counters, backups |
| `LOCK_DO` | Durable Object | Serialises guestbook and Snake writers across isolates (single global instance). Migrated from the in-isolate `kvLocks` Map. |
| `RATE_LIMITER` | Rate Limit binding (optional) | Account-level rate limit; the Worker falls back to in-memory buckets when it is absent |
| Cron `*/10 * * * *` | Cron trigger | NoaPay reconciliation |

A single Durable Object (`LOCK_DO`, class `LockDO`) is used as a cross-isolate lock for guestbook and Snake writes. Guestbook and Snake data still live in KV (`guestbook:v1`, `snake:v1`), so no data migration is required and backups/restores are unchanged.

## Secrets (set in the Cloudflare dashboard, never in code)

| Name | Used by | Notes |
|---|---|---|
| `STATS_PASSWORD` | admin panel | Basic auth password |
| `NOAPAY_API_KEY` | invoice creation, status polling | NoaPay merchant key |
| `NOAPAY_WEBHOOK_SECRET` | webhook HMAC | Must match the value configured in NoaPay |
| `TELEGRAM_BOT_TOKEN` | Telegram setup, backup delivery, notify | Optional |
| `TELEGRAM_CHAT_ID` | backup delivery | Optional |
| `INDEXNOW_KEY` | IndexNow submission | Optional; `INDEXNOW_DISABLED=1` skips submission |

`wrangler secret put <NAME>` or the dashboard; never commit `.dev.vars`.

## Local run (for the integration tests in this repo)

```
cp .dev.vars.example .dev.vars   # add STATS_PASSWORD, INDEXNOW_DISABLED=1
npx wrangler dev --port 3001 --ip 127.0.0.1 --persist-to .wrangler/state
```

Seed the synthetic test data:

```
npx wrangler kv key put --local --binding STATS_KV "content:v1" "$(cat .tmp/content.json)"
npx wrangler kv key put --local --binding STATS_KV "shop:v1" "$(cat .tmp/shop.json)"
npx wrangler kv key put --local --binding STATS_KV "noapay:order:1" "$(cat .tmp/order1.json)"
npx wrangler kv key put --local --binding STATS_KV "noapay:invoice:tok_paid_1" "1"
npx wrangler kv key put --local --binding STATS_KV "guestbook:v1" "$(cat .tmp/guestbook.json)"
```

Then `node tests/integration.local.mjs` (expects `BASE=http://127.0.0.1:3001`).

## Migration

- No breaking migration is required: old `noapay:orders` is still read and
  converted lazily to `noapay:order:*` on first access, guarded by
  `noapay:legacy-migrated:v1`.
- The pre-restore snapshot key keeps 30 days of rollback data.
- Backup format moved from v1 to v2; v1 files are accepted on restore.

## Deploy steps

1. `npm run check` (must print `OK`).
2. `npm test` (33/33).
3. Run `tests/integration.local.mjs` against a local Worker seeded as above.
4. `npx wrangler deploy`.
5. Smoke-test the production routes listed in [production-test-report.md](production-test-report.md).
6. Check the Cloudflare dashboard for the Cron trigger and the KV namespace.

## Rollback

- Code: `git revert <sha>` then `npx wrangler deploy`.
- Data: restore the pre-restore snapshot or the last Telegram backup.
- Never delete the KV namespace; data lives there.

## Status in this environment

**BLOCKED.** `wrangler whoami` reports "not authenticated" and there is no
`CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID` in the environment, so no
deploy was attempted and no production data was read or changed. All work is
committed on `main`-compatible local branches and ready for the owner to deploy.
See [production-test-report.md](production-test-report.md) for the full BLOCKED
list.
