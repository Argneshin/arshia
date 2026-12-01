# Backup and restore — November 30, 2026

Source of truth: `src/backup.js` + `handleBackup`, `handleRestorePreview`,
`handleRestoreConfirm`, `handleContentExport` in `src/worker.js`.

## Backup format (v2)

```json
{
  "version": 2,
  "created_at": "2026-…",
  "site": "arshia",
  "keys": { "<kv-key>": "<value>" },
  "checksum": "<sha256 of the canonical sorted keys>",
  "count": 42
}
```

- `version` is required; v1 files are still accepted on restore and their
  checksum (if missing) is recomputed.
- `checksum` is SHA-256 over `JSON.stringify(Object.keys(keys).sort())` and is
  verified on import. A mismatched checksum is rejected before any write.
- Size limit: 5 MB (enforced on upload).
- Secrets are **never** present: `buildBackup()` drops `noapay:v1`,
  `snake:key`, `tg:`, `ann:`, `idem:`, `noapay:delivery:*`,
  `noapay:restore-pending`, `content:pre-restore:keys:v1` and any key whose name
  starts with `noapay:order:` is kept (orders are data, not secrets).
- Two scopes:
  - Panel "content" backup: content, shop, projects, posts, settings.
  - `GET /admin/content.json?all=1`: the full v2 backup including orders,
    guestbook, scores and counters.

## Restore flow (two steps)

1. `POST /admin/restore` with the file: validates shape, version, checksum,
   size and every key; returns a one-time `token` and a preview diff
   (added / changed / removed per category).
2. `POST /admin/restore/confirm` with the token: re-validates, takes an
   automatic pre-restore snapshot of every key that will change, applies the
   change, then clears caches.

- Token: 16 random bytes, hex, stored in `noapay:restore-pending` with a 10-minute
  TTL, bound to the admin session that requested it.
- The token is deleted only after a successful apply; a failed apply leaves it
  valid so the same preview can be retried.
- Merge mode keeps existing keys that are not in the backup; replace mode
  overwrites only the keys present in the backup. **No key is ever deleted** by
  a restore — deletes are not in the plan.

## Safety guarantees

- Pre-restore snapshot: every key that changes is copied to
  `content:pre-restore:keys:v1` with a 30-day TTL, so a bad restore can be
  reverted by restoring that snapshot.
- Order safety: `restoreOrderValue()` never overwrites a stored `paid` order
  with a non-paid value from the backup.
- Validation rejects: missing version, unknown version, bad checksum, oversize
  file, non-object `keys`, and any key name that is not a string.
- Caches (`memoStore`, Daramet memo) are cleared at the end of a successful
  restore, so stale data cannot outlive the write.
- Audit log entry is appended with the admin id and the counts.

## Rollback

1. Re-run restore with the pre-restore snapshot file (it is a valid v2 backup).
2. Or restore the automatic Telegram backup from the same day.
3. The previous code is one `git revert` away; the Worker has no migration that
   cannot be reversed, because old data shapes are still readable.

## Tests

Unit: `tests/backup.test.mjs` (8), `tests/restore.test.mjs` (4).
Integration: `tests/integration.local.mjs` (preview token, preview page, confirm
applies, cannot un-pay, data visible immediately, token not reusable).
