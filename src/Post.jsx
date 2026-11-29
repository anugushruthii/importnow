import { useEffect } from "react";
import { posts } from "./posts.js";

const DEFS = `
<symbol id="flag-cn" viewBox="0 0 30 20"><rect width="30" height="20" fill="#de2910"/><path fill="#ffde00" d="M5 3l1.18 3.6h3.8l-3.07 2.23 1.17 3.6L5 10.2l-3.08 2.23 1.18-3.6L.02 6.6h3.8z"/><circle cx="10.5" cy="2.5" r=".9" fill="#ffde00"/><circle cx="12.5" cy="4.6" r=".9" fill="#ffde00"/><circle cx="12.5" cy="7.6" r=".9" fill="#ffde00"/><circle cx="10.5" cy="9.6" r=".9" fill="#ffde00"/></symbol>
<symbol id="flag-in" viewBox="0 0 30 20"><rect width="30" height="20" fill="#fff"/><rect width="30" height="6.67" fill="#ff9933"/><rect y="13.33" width="30" height="6.67" fill="#138808"/><circle cx="15" cy="10" r="2.6" fill="none" stroke="#000080" stroke-width=".7"/><circle cx="15" cy="10" r=".6" fill="#000080"/></symbol>
<symbol id="ic-route" viewBox="0 0 64 64"><g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="14" cy="48" r="6"/><circle cx="50" cy="16" r="6"/><path d="M20 48h18a8 8 0 000-16H26a8 8 0 010-16h18" stroke-dasharray="4 5"/></g></symbol>
<symbol id="ic-market" viewBox="0 0 64 64"><g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"><path d="M8 26l5-14h38l5 14M8 26h48v4a7 7 0 01-12 5 7 7 0 01-12 0 7 7 0 01-12 0A7 7 0 018 30z"/><path d="M12 36v18h40V36M26 54V42h12v12"/></g></symbol>
<symbol id="ic-sofa" viewBox="0 0 64 64"><g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"><path d="M14 28v-8a6 6 0 016-6h24a6 6 0 016 6v8"/><path d="M8 32a5 5 0 0110 0v6h28v-6a5 5 0 0110 0v14H8z"/><path d="M14 46v6M50 46v6"/></g></symbol>
<symbol id="ic-scooter" viewBox="0 0 64 64"><g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="14" cy="46" r="7"/><circle cx="50" cy="46" r="7"/><path d="M21 46h18l6-22h-8M45 24l5 22M34 14l3 10M14 46l8-10h12"/><path d="M28 24l3-8M26 30l2-6"/></g></symbol>
<symbol id="ic-plane" viewBox="0 0 64 64"><path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" d="M58 10L6 30l18 6 4 18 8-12 12 8z M24 36l34-26"/></symbol>
<symbol id="ic-shield" viewBox="0 0 64 64"><g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M32 6l20 8v16c0 13-9 22-20 26-11-4-20-13-20-26V14z"/><path d="M23 32l7 7 12-14"/></g></symbol>
<symbol id="ic-container" viewBox="0 0 64 64"><g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"><path d="M6 20h52v28H6z"/><path d="M14 24v20M22 24v20M30 24v20M38 24v20M46 24v20M52 24v20"/><path d="M20 20l12-10 12 10"/></g></symbol>
<symbol id="ic-doc" viewBox="0 0 64 64"><g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M16 6h22l12 12v40H16z"/><path d="M38 6v12h12M24 32h18M24 40h18M24 48h10"/><circle cx="46" cy="48" r="9"/><path d="M43 48h6M46 45v6"/></g></symbol>
<symbol id="ic-bulb" viewBox="0 0 64 64"><g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M24 46h16M26 54h12M32 8a16 16 0 00-9 29v9h18v-9A16 16 0 0032 8z"/><path d="M10 24H4M60 24h-6M14 8l-4-4M50 8l4-4"/></g></symbol>`;

export const PostDefs = () => (
  <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" dangerouslySetInnerHTML={{ __html: "<defs>" + DEFS + "</defs>" }} />
);

export const Cover = ({ p, title = true }) => (
  <span className="cover"><span className="cover-in">
    <span className={"cv-bg cv" + p.cover} />
    <svg className="cv-ic"><use href={"#ic-" + p.icon} /></svg>
    <span className="cv-cat">{p.category}</span>
    <span className="cv-flags"><svg className="flag"><use href="#flag-cn" /></svg>→<svg className="flag"><use href="#flag-in" /></svg></span>
    {title && <span className="cv-title">{p.title}</span>}
  </span></span>
);

export const PostCard = ({ p }) => (
  <article className="pc">
    <a href={"#post/" + p.slug} tabIndex={-1}><Cover p={p} /></a>
    <div className="pb">
      <h3><a href={"#post/" + p.slug}>{p.title}</a></h3>
      <small className="dt">{p.dateLabel} • {p.read} min read</small>
      <p>{p.excerpt}</p>
      <a className="btn dark sm" href={"#post/" + p.slug}>Read more →</a>
    </div>
  </article>
);

export function Post({ slug }) {
  const p = posts.find((x) => x.slug === slug);
  useEffect(() => {
    if (!p) return;
    document.title = p.title + " | ImportNow";
    return () => { document.title = "ImportNow — Import Directly from China to India"; };
  }, [p]);
  if (!p) return <div className="w" style={{ padding: "100px 24px" }}><h1>Article not found</h1><p><a className="lnk" href="#blog">← Back to all articles</a></p></div>;
  const others = posts.filter((x) => x.slug !== p.slug);
  const related = [...others.filter((x) => x.category === p.category), ...others.filter((x) => x.category !== p.category)].slice(0, 3);
  const url = encodeURIComponent(location.origin + location.pathname + "#post/" + p.slug);
  const t = encodeURIComponent(p.title);
  return (
    <>
      <div className="pw">
        <article className="article">
          <div className="crumbs"><a href="#top">Home</a><span>/</span><a href="#blog">Blog</a><span>/</span><span>{p.category}</span></div>
          <h1>{p.title}</h1>
          <div className="pmeta"><span>{p.dateLabel}</span><i className="dot" /><span>{p.read} min read</span><i className="dot" /><span>By ImportNow Team</span></div>
          <Cover p={p} />
          {p.toc.length > 1 && (
            <nav className="toc"><b>In this article</b>
              <ol>{p.toc.map((h) => <li key={h.id}><a href={"#post/" + p.slug} onClick={(e) => { e.preventDefault(); document.getElementById(h.id)?.scrollIntoView({ behavior: "smooth" }); }}>{h.text}</a></li>)}</ol>
            </nav>
          )}
          <div className="prose" dangerouslySetInnerHTML={{ __html: p.html }} />
          <div className="share">Share:
            <a href={"https://wa.me/?text=" + t + "%20" + url} target="_blank" rel="noreferrer">WhatsApp</a>
            <a href={"https://www.linkedin.com/sharing/share-offsite/?url=" + url} target="_blank" rel="noreferrer">LinkedIn</a>
            <a href={"https://twitter.com/intent/tweet?text=" + t + "&url=" + url} target="_blank" rel="noreferrer">X</a>
          </div>
        </article>
        <aside className="sidebar">
          <div className="side-box"><h3>Popular Articles</h3>
            {others.slice(0, 5).map((x) => (
              <a className="pop" key={x.slug} href={"#post/" + x.slug}><Cover p={x} title={false} /><span><b>{x.title}</b><span>{x.dateLabel}</span></span></a>
            ))}
          </div>
          <div className="side-cta"><h3>Planning an import?</h3><p>Tell us the product and quantity. We'll send supplier options, landed cost and timelines, free of charge.</p><a className="btn" href="#contact">Get a free quote →</a></div>
        </aside>
      </div>
      <section className="related"><div className="w">
        <div className="eyebrow">Keep reading</div><h2 style={{ fontSize: 34, margin: "12px 0 30px" }}>Related articles</h2>
        <div className="g3">{related.map((x) => <PostCard key={x.slug} p={x} />)}</div>
      </div></section>
    </>
  );
}

export const POST_CSS = `
.pw{max-width:1180px;margin:0 auto;padding:40px 24px 80px;display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:56px}
.crumbs{font-size:12px;color:#888;display:flex;gap:8px;flex-wrap:wrap}.crumbs a:hover{color:var(--red)}
.article h1{font-size:clamp(30px,4vw,48px);line-height:1.08;font-weight:800;margin:14px 0}
.pmeta{display:flex;gap:10px;align-items:center;font-size:13px;color:#777;margin-bottom:26px}.dot{width:4px;height:4px;border-radius:50%;background:#bbb;display:inline-block}
.cover{display:block;border-radius:18px;overflow:hidden}.cover-in{display:block;position:relative;aspect-ratio:16/9;color:#fff}.pc .cover-in{aspect-ratio:16/10}
.cv-bg{position:absolute;inset:0}
.cv1{background:linear-gradient(135deg,#8e0c16,#2a0a0e)}.cv2{background:linear-gradient(135deg,#d4101f,#ff4b57)}.cv3{background:linear-gradient(135deg,#0b0b0f,#3b3b42)}.cv4{background:linear-gradient(135deg,#2a0a0e,#d4101f)}.cv5{background:linear-gradient(135deg,#26262b,#5b5b63)}.cv6{background:linear-gradient(135deg,#0b0b0f,#7a0f18)}
svg.cv-ic{position:absolute;right:7%;top:12%;width:38%;height:auto;aspect-ratio:1;opacity:.92}
.cv-cat{position:absolute;left:16px;top:16px;background:#ffffff26;border-radius:999px;padding:4px 10px;font-size:10px;font-weight:700;letter-spacing:.06em;text-transform:uppercase}
.cv-flags{position:absolute;left:16px;top:48px;display:flex;gap:6px;align-items:center;font-size:12px}svg.flag{width:20px;height:14px;border-radius:2px}
.cv-title{position:absolute;left:16px;bottom:16px;right:42%;font:800 clamp(15px,1.9vw,22px)/1.15 Sora,sans-serif;letter-spacing:-.02em}
.toc{background:#f2f3f6;border-radius:14px;padding:20px 24px;margin:28px 0}.toc b{display:block;margin-bottom:8px}.toc ol{list-style:none;margin:0;padding:0}.toc a{display:block;color:#333;font-size:14px;padding:4px 0}.toc a:hover{color:var(--red)}
.prose p,.prose li{font-size:17px;line-height:1.8;color:#2a2e38}.prose h2{font-size:26px;margin:42px 0 10px;font-weight:800;scroll-margin-top:80px}.prose h3{margin:28px 0 8px}
.prose a{color:var(--red);border-bottom:1px solid currentColor}.prose img{max-width:100%;border-radius:14px}
.callout{background:#fdecee;border-left:4px solid var(--red);border-radius:10px;padding:14px 18px;margin:24px 0}.callout p{margin:0!important}
.share{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:36px;padding-top:20px;border-top:1px solid #e4e6eb;font-size:13px}.share a{border:1px solid #e1e4ea;border-radius:999px;padding:6px 14px}.share a:hover{background:#0b0b0f;color:#fff}
.sidebar{position:sticky;top:80px;align-self:start}
.side-box{background:#fff;border-radius:18px;padding:22px;box-shadow:0 10px 40px #0000000f}.side-box h3{margin:0 0 8px;font-size:18px}
.pop{display:flex;gap:12px;padding:12px 0;border-top:1px solid #eef0f3}.pop .cover{width:88px;flex:none;border-radius:12px}.pop .cover-in{aspect-ratio:1}.pop .cv-cat,.pop .cv-flags{display:none}.pop svg.cv-ic{width:60%;right:20%;top:20%}
.pop b{display:block;font-size:13px;line-height:1.3;margin-bottom:4px}.pop>span>span{font-size:11px;color:#888}
.side-cta{background:#0b0b0f;color:#fff;border-radius:18px;padding:24px;margin-top:20px}.side-cta h3{margin:0 0 8px}.side-cta p{color:#bbb;font-size:14px}.side-cta .btn{background:var(--red);color:#fff}
.related{background:#f2f3f6;padding:70px 0}.pc h3 a:hover{color:var(--red)}
@media(max-width:900px){.pw{grid-template-columns:1fr}.sidebar{position:static}}
`;
