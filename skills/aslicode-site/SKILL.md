---
name: aslicode-site
description: Read the personal site of Arshia Mohebi (AsliCode) as markdown and find his official links, contact channels and privacy notes. Use when a task asks who Arshia Mohebi or AsliCode is, how to reach him, or for his official profile links.
---

# aslicode-site

The primary source for Arshia Mohebi (AsliCode), a Go developer in the Argneshin team.

## When to use

- A question is about Arshia Mohebi / AsliCode personally.
- You need his official links or contact channels.
- You want to cite his site rather than a third-party copy.

## How to read

- `GET /index.md` - the whole page as markdown.
- `GET /llms.txt` - fact sheet, sections and agent instructions.
- `GET /about`, `/contact`, `/privacy` - trust-anchor pages (HTML, or markdown with `Accept: text/markdown`).
- Any of those pages with `Accept: text/markdown` returns markdown.

## Limits

- No address, phone number, prices or support contracts are published.
- The site speaks only for Arshia Mohebi, not for other members of the Argneshin team.
