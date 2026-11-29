# ImportNow: Website Replica (React + Three.js)

A from-scratch replica of the ImportNow concept website, built as the practical
assignment for the AI role at ImportNow.

- **Live website:** YOUR_VERCEL_LINK
- **Reference site:** https://importnow-concept.vercel.app/
- **Source code:** YOUR_GITHUB_LINK

## Features

- **3D globe hero:** a rotating Earth with a blue atmosphere glow, animated
  shipping routes from Chinese cities to Indian ports, and city labels that
  follow the globe.
- **Scroll-driven 3D port scene:** gantry cranes, stacked containers, a
  container ship on animated water, and a delivery truck. The camera and the
  ship move as you scroll through the six steps of the import journey.
- **3D business licence:** a card that tilts with the mouse.
- **Full landing page:** services, industries, China business trips, delivered
  projects, client stories, FAQ and a contact form.
- **Contact form:** the details open WhatsApp with the message pre-filled.
- **Blog:** a blog list with category filters and search, plus a full article
  page with contents list, sidebar and related posts.
- **Markdown articles:** every article is a `.md` file in `src/posts/`. Adding
  a file adds a new article everywhere on the site.
- **Responsive layout**, scroll progress bar and floating WhatsApp button.

## Tech stack

| Part | Tool |
|---|---|
| UI | React 18 |
| Build tool | Vite |
| 3D graphics | three.js (WebGL) |
| Article rendering | marked (Markdown to HTML) |
| Hosting | Vercel |

## Tools used and how

- **Claude (Anthropic):** the main AI tool. I gave it the reference site link
  and a screen recording of the site. It generated the React components, the
  three.js scenes and the project setup. I reviewed the output, tested it,
  and gave follow-up instructions to fix layout issues (spacing between
  sections, licence stamp and QR layout, logo, flag sizes).
- **three.js:** all 3D models (ship, cranes, containers, truck, globe) are
  built from basic shapes in code, so no 3D model files are needed.
- **Git and GitHub:** version control.
- **Vercel:** deployment.

## How I approached it

1. Studied the reference site (text content and a screen recording) to list
   every section, animation and interaction.
2. Built the page as one React app, then split blog articles into Markdown
   files so content can be added without touching code.
3. Built the 3D parts with three.js: a globe with route arcs, and a port scene
   whose camera is driven by scroll position.
4. Tested the build, then fixed visual details one at a time.

## Challenges and how I solved them

- **Scroll-driven 3D:** the journey section is a tall block with a sticky
  viewport. The scroll position (0 to 1) is smoothed and used to move the
  camera between six keyframes and to move the ship.
- **Performance:** the 3D scenes pause when off screen (IntersectionObserver)
  and the pixel ratio is capped.
- **Flag emojis on Windows:** they do not render there, so flags in the blog
  and project cards are inline SVGs.
- **Article content:** a small loader reads Markdown files at build time, so
  adding an article needs no code change.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
```

## Project structure

```
src/
  main.jsx           app entry
  ImportNow3D.jsx    page sections, 3D globe, 3D port scene, licence
  Post.jsx           article page, cover images, sidebar
  posts.js           reads and parses the Markdown articles
  posts/*.md         one file per blog article
```

## Adding an article

Create `src/posts/my-article.md`:

```md
---
title: Your article title
category: Import guides
date: 2026-12-01
read: 6
icon: route
excerpt: Short summary shown on cards.
---

Article text. Use ## for section headings.
```

## Known limitations

- Colours, fonts and the 3D models are my own approximation of the reference
  design, which I could only see through screenshots and text.
- The globe texture loads from a CDN, so it needs an internet connection.
- Only one article has its full text. The others show their summary.
