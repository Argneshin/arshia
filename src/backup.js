// Backup format: what may be written into a backup file, and how it is checked
// before it is allowed to overwrite anything.

export const BACKUP_APP = "devparsi";
export const BACKUP_VERSION = 2;
// Older files (version 1) had no checksum and no redaction; they are still
// accepted, but their secret keys are dropped on restore.
export const MAX_BACKUP_VERSION = 2;
export const MAX_BACKUP_BYTES = 4 * 1024 * 1024;

// Credentials and one-off admin state never leave the Worker: the NoaPay panel
// stores the API key and webhook secret in one KV value, so a full KV copy used
// to email them to Telegram.
const SECRET_KEYS = [
  "noapay:v1",
  "snake:key",
  "content:restore-pending:v1",
  "content:pre-restore:keys:v1"
];
const SECRET_PREFIXES = ["tg:", "ann:", "idem:", "noapay:delivery:"];

export function isSecretKey(name) {
  const k = String(name || "");
  if (!k) return true;
  if (SECRET_KEYS.indexOf(k) !== -1) return true;
  return SECRET_PREFIXES.some((p) => k.indexOf(p) === 0);
}

export function restorableKeys(keys) {
  const src = keys && typeof keys === "object" ? keys : {};
  const out = {};
  let skipped = 0;
  for (const k of Object.keys(src)) {
    if (isSecretKey(k)) {
      skipped++;
      continue;
    }
    out[k] = src[k];
  }
  return { keys: out, skipped };
}

function hex(buf) {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function sha256Hex(text) {
  const buf = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(text)));
  return hex(buf);
}

// The checksum covers the canonical string form of the keys, so it is stable
// whatever the JSON formatting of the file is.
export async function checksumOf(keys) {
  const ordered = {};
  for (const k of Object.keys(keys || {}).sort()) ordered[k] = keys[k];
  return sha256Hex(JSON.stringify(ordered));
}

export async function buildBackupDoc(keys, now) {
  const safe = restorableKeys(keys);
  const doc = {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    at: now || new Date().toISOString(),
    keyCount: Object.keys(safe.keys).length,
    skippedSecretKeys: safe.skipped,
    checksum: await checksumOf(safe.keys),
    keys: safe.keys
  };
  return doc;
}

export function isFullBackup(doc) {
  // Accept the legacy "aslicode" app id too, so backups written before the rebrand still restore.
  return !!doc && typeof doc === "object" && (doc.app === BACKUP_APP || doc.app === "aslicode") && doc.keys && typeof doc.keys === "object";
}

// Returns { ok, error, doc } — never throws, so a bad file cannot abort a request.
export async function validateBackupDoc(doc) {
  if (!isFullBackup(doc)) return { ok: false, error: "not a full site backup", doc: null };
  const version = Number(doc.version || 0);
  if (!Number.isFinite(version) || version < 1) return { ok: false, error: "missing backup version", doc: null };
  if (version > MAX_BACKUP_VERSION) return { ok: false, error: "backup was written by a newer version (" + version + ")", doc: null };
  const safe = restorableKeys(doc.keys);
  const count = Object.keys(safe.keys).length;
  if (!count) return { ok: false, error: "backup contains no restorable keys", doc: null };
  if (doc.checksum) {
    const actual = await checksumOf(safe.keys);
    if (actual !== doc.checksum) return { ok: false, error: "checksum mismatch: the file was edited or truncated", doc: null };
  }
  return { ok: true, error: "", doc: { version, at: String(doc.at || ""), keys: safe.keys, skippedSecrets: safe.skipped } };
}
