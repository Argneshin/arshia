import test from "node:test";
import assert from "node:assert/strict";
import { restoreListDiff, restorePlanCounts } from "../src/restore.js";

const current = [
  { id: "a", title: "A" },
  { id: "b", title: "B" }
];

test("replace mode reports additions, changes and removals", () => {
  const incoming = [{ id: "a", title: "A2" }, { id: "c", title: "C" }];
  const d = restoreListDiff(current, incoming, "id", "replace");
  assert.equal(d.added, 1);
  assert.equal(d.changed, 1);
  assert.equal(d.removed, 1);
  assert.deepEqual(d.addedKeys, ["c"]);
  assert.deepEqual(d.changedKeys, ["a"]);
  assert.deepEqual(d.removedKeys, ["b"]);
});

test("merge mode keeps everything that is not in the file", () => {
  const d = restoreListDiff(current, [{ id: "c", title: "C" }], "id", "merge");
  assert.equal(d.added, 1);
  assert.equal(d.removed, 0);
  assert.deepEqual(d.removedKeys, []);
});

test("identical lists produce an empty diff", () => {
  const d = restoreListDiff(current, current.map((x) => Object.assign({}, x)), "id", "replace");
  assert.deepEqual([d.added, d.changed, d.removed], [0, 0, 0]);
});

test("the plan table always has the three content lists", () => {
  const d = { added: 1, changed: 0, removed: 2, addedKeys: [], changedKeys: [], removedKeys: [] };
  const rows = restorePlanCounts({ diff: { projects: d, posts: d, products: d } });
  assert.deepEqual(rows.map((r) => r[0]), ["projects", "posts", "products"]);
  assert.equal(rows[0][1].removed, 2);
});
