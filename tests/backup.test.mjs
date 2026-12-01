import test from "node:test";
import assert from "node:assert/strict";
import { BACKUP_VERSION, buildBackupDoc, isSecretKey, restorableKeys, sha256Hex, validateBackupDoc } from "../src/backup.js";
import { planKeyRestore } from "../src/restore.js";

const keys = {
  "content:v1": JSON.stringify({ projects: [], posts: [] }),
  "shop:v1": JSON.stringify({ products: [], custom: { enabled: false, min: 1000 } }),
  "noapay:order:abc12345": JSON.stringify({ ref: "abc12345", status: "paid" }),
  "noapay:invoice:tok1": "abc12345",
  "guestbook:v1": JSON.stringify([{ id: "1", text: "hi" }]),
  "noapay:v1": JSON.stringify({ apiKey: "SECRET", webhookSecret: "ALSO_SECRET" }),
  "snake:key": "random-secret",
  "tg:restore": JSON.stringify({ keys: {} }),
  "ann:1": "{}",
  "idem:gb:abc": "{}",
  "noapay:delivery:x": "1"
};

test("credentials and one-off admin state never go into a backup", () => {
  assert.equal(isSecretKey("noapay:v1"), true);
  assert.equal(isSecretKey("snake:key"), true);
  assert.equal(isSecretKey("tg:restore"), true);
  assert.equal(isSecretKey("content:restore-pending:v1"), true);
  assert.equal(isSecretKey("noapay:delivery:abc"), true);
  assert.equal(isSecretKey("content:v1"), false);
  assert.equal(isSecretKey("noapay:order:abc12345"), false);
  const safe = restorableKeys(keys);
  assert.equal(safe.keys["noapay:v1"], undefined);
  assert.equal(safe.keys["noapay:order:abc12345"], "{\"ref\":\"abc12345\",\"status\":\"paid\"}");
  assert.ok(safe.skipped >= 6);
  assert.equal(JSON.stringify(safe.keys).indexOf("SECRET"), -1);
});

test("a backup carries a version, a timestamp, a count and a checksum", async () => {
  const doc = await buildBackupDoc(keys, "2026-11-30T00:00:00.000Z");
  assert.equal(doc.version, BACKUP_VERSION);
  assert.equal(doc.at, "2026-11-30T00:00:00.000Z");
  assert.equal(doc.keyCount, 5);
  assert.match(doc.checksum, /^[a-f0-9]{64}$/);
  assert.equal(doc.keys["noapay:v1"], undefined);
});

test("the checksum is stable whatever the key order is", async () => {
  const a = await buildBackupDoc({ "b": "1", "a": "2" });
  const b = await buildBackupDoc({ "a": "2", "b": "1" });
  assert.equal(a.checksum, b.checksum);
  assert.equal(await sha256Hex("x"), (await sha256Hex("x")));
});

test("a valid full backup passes and keeps the data keys", async () => {
  const doc = await buildBackupDoc(keys);
  const check = await validateBackupDoc(JSON.parse(JSON.stringify(doc)));
  assert.equal(check.ok, true);
  assert.equal(check.doc.keys["noapay:order:abc12345"] != null, true);
  assert.equal(check.doc.keys["noapay:v1"], undefined);
});

test("an edited or truncated file is rejected by its checksum", async () => {
  const doc = await buildBackupDoc(keys);
  doc.keys["shop:v1"] = JSON.stringify({ products: [], custom: { enabled: true, min: 1 } });
  const check = await validateBackupDoc(doc);
  assert.equal(check.ok, false);
  assert.match(check.error, /checksum/);
});

test("a newer backup version, another app or an empty file is refused", async () => {
  const newer = { app: "aslicode", version: BACKUP_VERSION + 1, keys: { "content:v1": "{}" } };
  assert.equal((await validateBackupDoc(newer)).ok, false);
  assert.equal((await validateBackupDoc({ app: "other", version: 1, keys: {} })).ok, false);
  assert.equal((await validateBackupDoc({ app: "aslicode", version: 2, keys: { "noapay:v1": "x" } })).ok, false);
  assert.equal((await validateBackupDoc(null)).ok, false);
  assert.equal((await validateBackupDoc({ content: {}, shop: {} })).ok, false);
});

test("a version 1 backup without a checksum is still accepted", async () => {
  const old = { app: "aslicode", version: 1, at: "2026-01-01T00:00:00.000Z", keys: { "content:v1": "{}", "noapay:v1": "secret" } };
  const check = await validateBackupDoc(old);
  assert.equal(check.ok, true);
  assert.equal(check.doc.keys["noapay:v1"], undefined);
});

test("planning a key restore never deletes, and counts what it overwrites", () => {
  const plan = planKeyRestore({ "content:v1": "a", "guestbook:v1": "b", "noapay:v1": "c" }, { "content:v1": "a2", "guestbook:v1": "b2", "noapay:order:x1": "{}" }, isSecretKey);
  assert.deepEqual(plan.writes, ["content:v1", "guestbook:v1", "noapay:order:x1"]);
  assert.equal(plan.overwritten, 2);
  assert.deepEqual(plan.keptCurrent, []);
  assert.equal(plan.skippedSecrets, 0);
});
