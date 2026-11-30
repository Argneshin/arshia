---
name: aslicode-shop2-invoice
description: How shop 2 on arshia.rrast.ir works (manual payment link, custom amount, NoaPay invoice) and what an agent may safely do.
---

# Shop 2 — custom amount and NoaPay invoices

Shop 2 lives at `https://arshia.rrast.ir/shop2`. It has two independent payment paths:

1. **Manual payment link.** The site owner pastes a payment link in `/admin/content`.
   The page shows it and a button to open it.
2. **NoaPay invoice.** A visitor enters an amount (Toman) and, optionally, a note.
   The Worker creates an invoice server-side with keys that never reach the browser,
   then redirects to NoaPay's hosted payment page. After payment the visitor returns to
   `/shop2?ref=…` and the order is reconciled against NoaPay.

## What an agent may do

- Read the shop page and explain the two paths.
- Open the page for the person, or read `/shop.md` for the same text without markup.
- Help the person choose an amount or write the note.

## What an agent must not do

- There is **no public payment or invoice API**. Do not POST to `/api/noapay/create`
  on someone's behalf; invoice creation is tied to the page's own origin and rate limit.
- Do not ask for, store or repeat NoaPay keys, webhook secrets, `invoice_token` values
  or card details.
- Do not claim to have confirmed a payment. Only the page and the owner's admin panel
  can show an order as paid, and payment confirmation arrives by webhook.

## Order states the page shows

`pending` (invoice created), `review` (NoaPay reports paid, awaiting confirmation),
`paid` (confirmed), `failed` (rejected, expired or cancelled).

For everything else about the site, use the `aslicode-site-guide` skill or `/mcp`.
