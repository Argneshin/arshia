import test from "node:test";
import assert from "node:assert/strict";
import {
  applyTransition,
  allowedNext,
  amountMatches,
  canTransition,
  currencyOk,
  invoiceKey,
  isInvoiceToken,
  isOrderRef,
  legacyOrdersToRecords,
  newOrderRef,
  orderKey,
  parseToman,
  restoreOrderValue,
  shouldPoll,
  webhookDecision
} from "../src/orders.js";

const NOW = "2026-11-30T10:00:00.000Z";
const base = (extra) => Object.assign({ ref: "abc12345", status: "pending", total_toman: 120000, created: "2026-11-30T09:00:00.000Z" }, extra || {});

test("order refs are 24 lowercase hex characters and become their own key", () => {
  const ref = newOrderRef();
  assert.match(ref, /^[a-f0-9]{24}$/);
  assert.equal(orderKey(ref), "noapay:order:" + ref);
  assert.ok(isOrderRef(ref));
  assert.ok(!isOrderRef("../../etc"));
  assert.ok(!isOrderRef("short"));
});

test("invoice tokens are validated before they are used in a key", () => {
  assert.ok(isInvoiceToken("inv_abc-123.XYZ"));
  assert.ok(!isInvoiceToken("../noapay:v1"));
  assert.equal(invoiceKey("tok_abc123"), "noapay:invoice:tok_abc123");
});

test("the happy path walks created -> pending -> review -> paid", () => {
  const a = applyTransition({ status: "created" }, "pending", {}, NOW);
  assert.equal(a.ok, true);
  assert.equal(a.changed, true);
  assert.equal(a.order.status, "pending");
  const b = applyTransition(a.order, "review", {}, NOW);
  assert.equal(b.order.status, "review");
  const c = applyTransition(b.order, "paid", {}, NOW);
  assert.equal(c.order.status, "paid");
  assert.equal(c.order.paidAt, NOW);
  assert.equal(c.order.history.at(-1).to, "paid");
});

test("a paid order never goes back and is never fulfilled twice", () => {
  const paid = applyTransition(base({ status: "review" }), "paid", {}, NOW).order;
  assert.equal(applyTransition(paid, "failed", {}, NOW).ok, false);
  assert.equal(applyTransition(paid, "pending", {}, NOW).ok, false);
  const again = applyTransition(paid, "paid", {}, NOW);
  assert.equal(again.ok, true);
  assert.equal(again.changed, false);
});

test("failed, expired and cancelled are terminal", () => {
  for (const s of ["failed", "expired", "cancelled"]) {
    assert.deepEqual(allowedNext(s), []);
    assert.equal(canTransition(s, "paid"), false);
  }
});

test("unknown and same states are handled without a write", () => {
  assert.equal(applyTransition(base(), "bogus", {}, NOW).ok, false);
  const same = applyTransition(base(), "pending", {}, NOW);
  assert.equal(same.changed, false);
  assert.equal(canTransition("pending", "pending"), false);
});

test("history records each allowed step and is capped at 20", () => {
  let order = applyTransition({ status: "created", history: [] }, "pending", {}, NOW).order;
  order = applyTransition(order, "review", {}, NOW).order;
  order = applyTransition(order, "paid", {}, NOW).order;
  assert.deepEqual(order.history.map((h) => h.to), ["pending", "review", "paid"]);
  const long = { status: "pending", history: new Array(25).fill({ at: NOW, from: "created", to: "pending" }) };
  const next = applyTransition(long, "review", {}, NOW).order;
  assert.equal(next.history.length, 20);
  assert.equal(next.history.at(-1).to, "review");
});

test("toman amounts are read from formatted text and compared with a tolerance", () => {
  assert.equal(parseToman("120,000"), 120000);
  assert.equal(parseToman("۱۲۰٬۰۰۰"), 120000);
  assert.equal(parseToman(120000.4), 120000);
  assert.ok(Number.isNaN(parseToman("abc")));
  assert.equal(amountMatches(120000, "120,000"), true);
  assert.equal(amountMatches(120000, 121000), false);
  assert.equal(amountMatches(undefined, 120000), false);
});

test("currency is only compared when the gateway sends one", () => {
  assert.equal(currencyOk(undefined, "TOMAN"), true);
  assert.equal(currencyOk("IRT", "TOMAN"), true);
  assert.equal(currencyOk("USD", "TOMAN"), false);
});

test("webhook decisions: unknown invoice, token mismatch, amount, terminal state", () => {
  assert.equal(webhookDecision(null, "tok_abc123", "paid", { total_toman: 1 }).action, "ignore");
  assert.equal(webhookDecision(base({ invoice_token: "other" }), "tok_abc123", "paid", { total_toman: 120000 }).action, "ignore");
  assert.equal(webhookDecision(base(), "tok_abc123", "paid", { total_toman: 5 }).reason, "amount mismatch");
  assert.equal(webhookDecision(base({ currency: "TOMAN" }), "tok_abc123", "paid", { total_toman: 120000, currency: "USD" }).reason, "currency mismatch");
  assert.equal(webhookDecision(base(), "tok_abc123", "paid", { total_toman: 120000 }).action, "pay");
  assert.equal(webhookDecision(base({ status: "paid" }), "tok_abc123", "paid", { total_toman: 120000 }).reason, "already paid");
  assert.equal(webhookDecision(base({ status: "failed" }), "tok_abc123", "paid", { total_toman: 120000 }).action, "ignore");
  assert.equal(webhookDecision(base(), "tok_abc123", "failed", {}).action, "update");
  assert.equal(webhookDecision(base(), "tok_abc123", "paid", {}).reason, "amount mismatch");
});

test("a paid webhook without a total is ignored, not trusted", () => {
  assert.equal(webhookDecision(base(), "tok_abc123", "paid", { status: "confirmed" }).action, "ignore");
});

test("the cron only asks about orders that can still change", () => {
  const now = Date.parse("2026-11-30T10:00:00.000Z");
  assert.equal(shouldPoll(base({ created: "2026-11-30T09:59:00.000Z", invoice_token: "t" }), now), false);
  assert.equal(shouldPoll(base({ created: "2026-11-30T09:00:00.000Z", invoice_token: "t" }), now), true);
  assert.equal(shouldPoll(base({ status: "paid", created: "2026-11-30T09:00:00.000Z", invoice_token: "t" }), now), false);
  assert.equal(shouldPoll(base({ created: "2026-11-30T09:00:00.000Z" }), now), false);
  assert.equal(shouldPoll(base({ created: "2026-10-01T09:00:00.000Z", invoice_token: "t" }), now), false);
});

test("legacy single-key orders are converted without losing fields", () => {
  const recs = legacyOrdersToRecords({
    abc12345: { kind: "shop", amount: 50000, total_toman: 51000, status: "paid", invoice_token: "tok_abc123", created: "2026-11-01T00:00:00.000Z", product: "prd-1", fields: { phone: "0912" } },
    broken: { kind: "shop", amount: "x" },
    other98765: null
  });
  assert.equal(recs.length, 1);
  assert.equal(recs[0].ref, "abc12345");
  assert.equal(recs[0].order.status, "paid");
  assert.equal(recs[0].order.total_toman, 51000);
  assert.equal(recs[0].order.invoice_token, "tok_abc123");
  assert.equal(recs[0].order.migratedFrom, "noapay:orders");
  assert.equal(recs[0].order.history[0].event, "order.migrated");
});

test("restoring an order never un-pays it and skips non-orders", () => {
  const paid = JSON.stringify({ ref: "abc12345", status: "paid", total_toman: 120000 });
  const pending = JSON.stringify({ ref: "abc12345", status: "pending", total_toman: 120000 });
  assert.equal(restoreOrderValue(paid, pending).write, false);
  assert.match(restoreOrderValue(paid, pending).reason, /paid/);
  assert.equal(restoreOrderValue(pending, paid).write, true);
  assert.equal(restoreOrderValue(null, pending).write, true);
  assert.equal(restoreOrderValue(pending, "not json").write, false);
  assert.equal(restoreOrderValue(pending, JSON.stringify({ ref: "../x", status: "paid" })).write, false);
  assert.equal(restoreOrderValue(pending, JSON.stringify({ ref: "abc12345", status: "weird" })).write, false);
});

test("a legacy record with an unknown status is not trusted as paid", () => {
  const recs = legacyOrdersToRecords({ abc12345: { status: "refunded?", amount: 1000 } });
  assert.equal(recs[0].order.status, "pending");
});
