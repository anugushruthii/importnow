# ImportNow 3D

React + Vite + three.js replica of the ImportNow landing page, with:

- 3D globe hero with animated shipping routes
- Scroll-driven 3D port, crane and container-ship scene
- Tilting 3D business licence
- Blog page (`#blog`) with filters and search
- Quote form that opens WhatsApp

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run preview
```

## Notes

- The globe texture loads from a CDN (unpkg, three-globe). To work offline,
  download `earth-blue-marble.jpg` into `public/` and set `EARTH = "/earth-blue-marble.jpg"`
  at the top of `src/ImportNow3D.jsx`.
- Phone number, WhatsApp number and all copy are at the top of `src/ImportNow3D.jsx`.

## Adding blog articles

Every file in `src/posts/` is an article. Add a new `.md` file and it appears
automatically on the blog page, home page, footer, sidebar and "related" list.
The file name becomes the link (`#post/<file-name>`).

```md
---
title: Your article title
category: Import guides
date: 2026-12-01
read: 6
icon: route
excerpt: One or two sentences shown on the blog cards.
---

Intro paragraph.

## 1. First section

Text with **bold** words.

- bullet one
- bullet two

> Tip: this becomes the red highlighted box.
```

- `category`: Import guides, Wholesale markets, Product guides, Business ideas, China trips, Shipping or Customs
- `icon`: route, market, sofa, scooter, plane, shield, container, doc, bulb
- `read` is optional (calculated from the length if left out); `cover` (1-6) is optional and picks the cover colour.
- Each `## Heading` is added to the "In this article" list automatically.

Only `how-to-import-from-china-to-india.md` has the full text. The other articles
contain just their summary, with a comment showing where to paste the rest.
