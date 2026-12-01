// Order storage and payment state machine for NoaPay.
// Pure functions only: the Worker does the KV reads and writes, this module
// decides whether a change is allowed. That keeps the rules testable.

export const ORDER_KEY_PREFIX = "noapay:order:";
export const INVOICE_KEY_PREFIX = "noapay:invoice:";
export const DELIVERY_KEY_PREFIX = "noapay:delivery:";
// Old versions stored every order inside this one value (read-modify-write).
// It is read-only now: existing orders still load and are copied into their own
// keys by the migration in the cron, then this value is left untouched.
export const LEGACY_ORDERS_KEY = "noapay:orders";

export const ORDER_RE = /^[a-z0-9]{8,64}$/;
export const TOKEN_RE = /^[A-Za-z0-9._~-]{6,160}$/;
export const DELIVERY_RE = /^[A-Za-z0-9._:-]{1,160}$/;

export const ORDER_STATES = [
  "created",
  "invoice_pending",
  "pending",
  "review",
  "paid",
  "failed",
  "expired",
  "cancelled",
  "verification_required"
];

// A paid order is terminal (never un-paid), and a failed/expired/cancelled order
// is not silently revived by a late event. Everything else is one step forward.
const TRANSITIONS = {
  created: ["invoice_pending", "pending", "failed", "expired", "cancelled", "verification_required"],
  invoice_pending: ["pending", "failed", "expired", "cancelled", "verification_required"],
  pending: ["review", "paid", "failed", "expired", "cancelled", "verification_required"],
  review: ["paid", "failed", "verification_required"],
  verification_required: ["paid", "failed", "cancelled"],
  paid: [],
  failed: [],
  expired: [],
  cancelled: []
};

export function isOrderState(s) {
  return ORDER_STATES.indexOf(s) !== -1;
}

export function orderKey(ref) {
  return ORDER_KEY_PREFIX + ref;
}

export function invoiceKey(token) {
  return INVOICE_KEY_PREFIX + token;
}

export function deliveryKey(id) {
  return DELIVERY_KEY_PREFIX + id;
}

export function isOrderRef(ref) {
  return typeof ref === "string" && ORDER_RE.test(ref);
}

export function isInvoiceToken(token) {
  return typeof token === "string" && TOKEN_RE.test(token);
}

function hex(bytes) {
  let out = "";
  for (const b of bytes) out += b.toString(16).padStart(2, "0");
  return out;
}

// 24 hex characters: short enough for a KV key and a return URL.
export function newOrderRef(rng) {
  const c = rng || globalThis.crypto;
  if (!c || typeof c.getRandomValues !== "function") throw new Error("no secure random source");
  const buf = new Uint8Array(12);
  c.getRandomValues(buf);
  return hex(buf);
}

export function canTransition(from, to) {
  if (!isOrderState(from) || !isOrderState(to)) return false;
  if (from === to) return false;
  return TRANSITIONS[from].indexOf(to) !== -1;
}

export function allowedNext(from) {
  return isOrderState(from) ? TRANSITIONS[from].slice() : [];
}

// Applied to a loaded order. `patch` never chooses the status itself.
export function applyTransition(order, to, patch, now) {
  const at = now || new Date().toISOString();
  const cur = (order && order.status) || "created";
  if (!isOrderState(to)) return { ok: false, changed: false, reason: "unknown state " + to };
  if (!isOrderState(cur)) return { ok: false, changed: false, reason: "unknown stored state " + cur };
  if (cur === to) return { ok: true, changed: false, order: order || null, reason: "same state" };
  if (!canTransition(cur, to)) return { ok: false, changed: false, reason: cur + " -> " + to + " is not allowed" };
  const next = Object.assign({}, order || {}, patch || {}, { status: to, updated: at });
  if (to === "paid") next.paidAt = at;
  const history = Array.isArray((order && order.history) ? order.history : []) ? (order.history || []).slice(-19) : [];
  history.push(Object.assign({ at, from: cur, to }, (patch && patch.event) ? { event: patch.event } : {}));
  next.history = history.slice(-20);
  return { ok: true, changed: true, order: next, reason: "" };
}

// Persian and Arabic-Indic digits are used in real orders, so they are folded
// into ASCII before the amount is parsed.
function asciiDigits(s) {
  return String(s == null ? "" : s)
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}
// Toman amounts arrive as strings, numbers or formatted text.
export function parseToman(v) {
  if (typeof v === "number") return Number.isFinite(v) ? Math.round(v) : NaN;
  const digits = asciiDigits(v).replace(/[^\d-]/g, "");
  if (!digits) return NaN;
  const n = parseInt(digits, 10);
  return Number.isFinite(n) ? n : NaN;
}

export function amountMatches(stored, sent, tolerance) {
  const a = parseToman(stored);
  const b = parseToman(sent);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
  const t = Number.isFinite(tolerance) ? Math.abs(tolerance) : 0.5;
  return Math.abs(a - b) <= t;
}

// IRT is the same unit as TOMAN (and IRR the same as RIAL); a rial amount is ten
// times a toman amount, so the two groups are never treated as equal.
const CURRENCY_GROUP = { IRT: "TOMAN", TOMAN: "TOMAN", IRR: "RIAL", RIAL: "RIAL" };
export function currencyOk(eventCurrency, orderCurrency) {
  const e = String(eventCurrency || "").trim().toUpperCase();
  const o = String(orderCurrency || "").trim().toUpperCase();
  if (!e) return true;
  if (!CURRENCY_GROUP[e]) return false;
  if (!o) return true;
  if (!CURRENCY_GROUP[o]) return true;
  return CURRENCY_GROUP[e] === CURRENCY_GROUP[o];
}

// What a signed webhook event is allowed to do to a stored order.
export function webhookDecision(order, token, state, event) {
  if (!order) return { action: "ignore", reason: "unknown invoice" };
  if (!isInvoiceToken(token)) return { action: "ignore", reason: "bad token" };
  if (order.invoice_token && order.invoice_token !== token) return { action: "ignore", reason: "token belongs to another order" };
  if (order.status === "paid") return { action: "ignore", reason: "already paid" };
  if (!isOrderState(state)) return { action: "ignore", reason: "unknown event state" };
  if (state === "paid") {
    const stored = order.total_toman != null ? order.total_toman : order.amount;
    if (!amountMatches(stored, event && event.total_toman)) return { action: "ignore", reason: "amount mismatch" };
    if (!currencyOk(event && event.currency, order.currency)) return { action: "ignore", reason: "currency mismatch" };
  }
  if (order.status === state) return { action: "ignore", reason: "same state" };
  if (!canTransition(order.status || "created", state)) return { action: "ignore", reason: "transition not allowed" };
  return { action: state === "paid" ? "pay" : "update", reason: "" };
}

// The cron asks the gateway only about orders that can still change, and only
// once they are old enough that the first webhook would have arrived.
export function shouldPoll(order, nowMs, maxAgeMs) {
  if (!order || !order.invoice_token) return false;
  if (order.status !== "pending" && order.status !== "review") return false;
  const created = Date.parse(order.created || order.updated || "");
  if (!Number.isFinite(created)) return true;
  const age = nowMs - created;
  if (age < 2 * 60 * 1000) return false;
  return age <= (Number.isFinite(maxAgeMs) ? maxAgeMs : 7 * 24 * 60 * 60 * 1000);
}

// Restoring an order key from a backup must not undo a payment: if the stored
// order is paid and the file is not, the stored value wins. Anything that is
// not a valid order record is skipped instead of written.
export function restoreOrderValue(currentRaw, backupRaw) {
  let incoming;
  try {
    incoming = typeof backupRaw === "string" ? JSON.parse(backupRaw) : backupRaw;
  } catch (e) {
    return { write: false, reason: "backup value is not JSON" };
  }
  if (!incoming || typeof incoming !== "object" || !isOrderRef(incoming.ref) || !isOrderState(incoming.status)) {
    return { write: false, reason: "backup value is not an order" };
  }
  let current = null;
  try {
    current = typeof currentRaw === "string" ? JSON.parse(currentRaw) : currentRaw;
  } catch (e) {
    current = null;
  }
  if (current && typeof current === "object" && current.status === "paid" && incoming.status !== "paid") {
    return { write: false, reason: "order is paid; a backup cannot un-pay it" };
  }
  return { write: true, value: JSON.stringify(incoming), reason: "" };
}

// Legacy single-key value -> list of orders, so a migration can copy them.
export function legacyOrdersToRecords(all) {
  const src = all && typeof all === "object" ? all : {};
  const out = [];
  for (const ref of Object.keys(src)) {
    const o = src[ref];
    if (!o || typeof o !== "object") continue;
    const id = isOrderRef(ref) ? ref : (isOrderRef(o.ref) ? o.ref : "");
    if (!id) continue;
    out.push({
      ref: id,
      order: {
        ref: id,
        kind: o.kind === "shop" ? "shop" : "custom",
        amount: parseToman(o.amount),
        total_toman: o.total_toman != null ? parseToman(o.total_toman) : parseToman(o.amount),
        desc: String(o.desc || ""),
        lang: o.lang === "en" ? "en" : "fa",
        product: String(o.product || ""),
        product_name: String(o.product_name || ""),
        fields: o.fields && typeof o.fields === "object" ? o.fields : {},
        status: isOrderState(o.status) ? o.status : "pending",
        invoice_token: typeof o.invoice_token === "string" ? o.invoice_token : "",
        payment_url: typeof o.payment_url === "string" ? o.payment_url : "",
        created: String(o.created || o.updated || ""),
        updated: String(o.updated || o.created || ""),
        migratedFrom: LEGACY_ORDERS_KEY,
        history: [{ at: o.created || new Date(0).toISOString(), from: "", to: isOrderState(o.status) ? o.status : "pending", event: "order.migrated" }]
      }
    });
  }
  return out;
}
