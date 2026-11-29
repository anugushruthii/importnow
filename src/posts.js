import { marked } from "marked";

// Every .md file inside src/posts/ becomes an article automatically.
const files = import.meta.glob("./posts/*.md", { query: "?raw", import: "default", eager: true });
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function parse(raw, path) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  const meta = {};
  const body = m ? m[2] : raw;
  if (m) m[1].split(/\r?\n/).forEach((l) => { const i = l.indexOf(":"); if (i > 0) meta[l.slice(0, i).trim()] = l.slice(i + 1).trim(); });
  const slug = path.split("/").pop().replace(/\.md$/, "");
  const d = new Date(meta.date + "T00:00:00");
  const words = body.trim().split(/\s+/).length;
  const toc = [];
  let n = 0;
  let html = marked.parse(body);
  html = html.replace(/<h2>([\s\S]*?)<\/h2>/g, (_, t) => {
    const id = "s" + ++n;
    toc.push({ id, text: t.replace(/<[^>]+>/g, "") });
    return '<h2 id="' + id + '">' + t + "</h2>";
  });
  html = html.replace(/<blockquote>/g, '<div class="callout">').replace(/<\/blockquote>/g, "</div>");
  return {
    slug,
    title: meta.title || slug,
    category: meta.category || "Import guides",
    icon: meta.icon || "doc",
    date: meta.date || "",
    dateLabel: isNaN(d) ? "" : d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear(),
    read: meta.read ? Number(meta.read) : Math.max(1, Math.round(words / 200)),
    excerpt: meta.excerpt || "",
    cover: Number(meta.cover) || (slug.split("").reduce((a, c) => a + c.charCodeAt(0), 0) % 6) + 1,
    html,
    toc,
  };
}

export const posts = Object.entries(files)
  .map(([path, raw]) => parse(raw, path))
  .sort((a, b) => (a.date < b.date ? 1 : -1));
