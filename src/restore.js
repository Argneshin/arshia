// Restore planning: what a backup file would add, change and remove.
// Pure functions, so the preview and the tests agree on the same numbers.

// Lists are compared by one key (project id, post slug, product id).
export function restoreListDiff(current, incoming, key, mode) {
  const cur = new Map((current || []).map((x) => [String(x[key]), x]));
  const inc = new Map((incoming || []).map((x) => [String(x[key]), x]));
  let added = 0, removed = 0, changed = 0;
  const addedKeys = [], changedKeys = [], removedKeys = [];
  for (const [k, v] of inc) {
    if (!cur.has(k)) {
      added++;
      addedKeys.push(k);
    } else if (JSON.stringify(cur.get(k)) !== JSON.stringify(v)) {
      changed++;
      changedKeys.push(k);
    }
  }
  if (mode === "replace") {
    for (const k of cur.keys()) if (!inc.has(k)) { removed++; removedKeys.push(k); }
  }
  return { added, removed, changed, addedKeys, changedKeys, removedKeys };
}

export function restorePlanCounts(plan) {
  return [
    ["projects", plan.diff.projects],
    ["posts", plan.diff.posts],
    ["products", plan.diff.products]
  ];
}

// A full backup may not delete data it does not contain: deduplication, the
// pre-restore snapshot and credentials are never in the file. Replace mode only
// applies to the three content lists, which the caller handles.
export function planKeyRestore(currentKeys, backupKeys, secretCheck) {
  const isSecret = typeof secretCheck === "function" ? secretCheck : () => false;
  const current = currentKeys && typeof currentKeys === "object" ? currentKeys : {};
  const incoming = backupKeys && typeof backupKeys === "object" ? backupKeys : {};
  const writes = [];
  const keptCurrent = [];
  let overwritten = 0;
  let skipped = 0;
  for (const k of Object.keys(incoming)) {
    if (isSecret(k)) {
      skipped++;
      continue;
    }
    if (Object.prototype.hasOwnProperty.call(current, k)) overwritten++;
    writes.push(k);
  }
  for (const k of Object.keys(current)) {
    if (!Object.prototype.hasOwnProperty.call(incoming, k) && !isSecret(k)) keptCurrent.push(k);
  }
  return { writes: writes.sort(), overwritten, keptCurrent: keptCurrent.sort(), skippedSecrets: skipped };
}
