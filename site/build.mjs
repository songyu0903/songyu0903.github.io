import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { escapeHtml as h, github, origin, page, summary } from "./layout.mjs";
import { researchUpdated, topicDefinitions } from "./research-topics.mjs";
import { renderResearchHub, renderResearchTopic } from "./research-sections.mjs";
import { mathAssets, mathStyle, renderMath, renderParagraph } from "./math.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const notes = JSON.parse(readFileSync(new URL("./notes.json", import.meta.url), "utf8"));
const writing = JSON.parse(readFileSync(new URL("./writing.json", import.meta.url), "utf8"));
const papers = JSON.parse(readFileSync(new URL("./papers.json", import.meta.url), "utf8"));
const topics = topicDefinitions.map((definition) => {
  const note = notes.find(({ topic }) => topic === definition.slug);
  if (!note) throw new Error(`No note for ${definition.slug}`);
  const readings = papers.filter((paper) =>
    paper.topic === definition.slug || paper.relatedTopics?.includes(definition.slug));
  return { ...definition, note, papers: readings };
});
const topicBySlug = new Map(topics.map((topic) => [topic.slug, topic]));
const date = researchUpdated;
const researchStyle = '<link rel="stylesheet" href="/assets/research.css">';
const output = mathAssets();
const pages = [];

function register({ title, description, route, section, body, extraStyle, kind = "页面", tags = [], text = description }) {
  if (output.has(route)) throw new Error(`Duplicate route: ${route}`);
  output.set(route, page({ title, description, route, section, body, extraStyle }));
  pages.push({ kind, title: title === "首页" ? "学术主页" : title, url: route, date, tags, desc: description, text });
}

function routeDiagram() {
  const nodes = { A: [10, 58], B: [36, 21], C: [50, 74], D: [79, 34], E: [91, 67] };
  const edges = [
    ["A", "B", true], ["B", "D", true], ["D", "E", true], ["A", "C", false],
    ["B", "C", false], ["C", "D", false], ["C", "E", false],
  ];
  const lines = edges.map(([start, end, active]) => {
    const [x, y] = nodes[start];
    const [endX, endY] = nodes[end];
    const dx = endX - x;
    const dy = (endY - y) * 0.52;
    const length = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx) * 180 / Math.PI;
    return `<i class="route-edge${active ? " is-path" : ""}" style="--x:${x}%;--y:${y}%;--length:${length}%;--angle:${angle}deg"></i>`;
  });
  const points = Object.entries(nodes).map(([label, [x, y]]) =>
    `<span class="route-node" style="--x:${x}%;--y:${y}%">${label}</span>`);
  return `<div class="route-map" aria-hidden="true">${lines.join("")}${points.join("")}</div>`;
}

function topicLinks() {
  return topics.map(({ slug, title, short }) => `
    <li><a href="/research/${slug}/"><span><strong>${h(title)}</strong><small>${h(short)}</small></span><span class="link-arrow" aria-hidden="true">↗</span></a></li>`).join("");
}

function noteRows(entries) {
  return entries.map((note) => {
    const { slug, title } = topicBySlug.get(note.topic);
    const date = note.paper ? `<time datetime="${note.paper.published}">${note.paper.published}</time>` : "";
    return `
    <li class="note-row">
      <div class="note-list-meta"><a class="note-category" href="/research/${slug}/">${h(title)}</a>${date}</div>
      <h3><a href="/notes/${note.slug}/">${h(note.title)}</a></h3>
      <p>${h(note.summary)}</p>
    </li>`;
  }).join("");
}

function home() {
  const demo = topics.find(({ slug }) => slug === "dynamic-programming");
  return `<main id="main" tabindex="-1" class="site-container">
  <section class="home-hero" aria-labelledby="home-title">
    <div>
      <p class="hero-label"><span></span> 数学 · 学术主页</p>
      <h1 id="home-title">从离散结构<br>到<span>优化决策</span></h1>
      <p class="hero-copy">我学数学，研究方向是组合优化与机器学习。这里记录如何把约束写成模型、把问题拆成子问题，并用可核算的例子理解算法。</p>
      <div class="home-actions">
        <a class="button" href="/research/">浏览研究方向 <span aria-hidden="true">↗</span></a>
        <a class="text-link" href="/notes/">阅读研究笔记 <span aria-hidden="true">→</span></a>
      </div>
    </div>
    <figure class="model-figure">
      <div class="figure-head"><span>有向图上的路径问题</span><span class="figure-tag">${renderMath(String.raw`A \to E`)}</span></div>
      ${routeDiagram()}
      <figcaption><span>把转移写成边，路径代价就能逐步计算。</span><a href="/notes/${demo.note.slug}/">阅读算例 <span aria-hidden="true">↗</span></a></figcaption>
    </figure>
  </section>
  <section class="home-fields" aria-labelledby="fields-title">
    <div class="section-title"><h2 id="fields-title">研究方向</h2><a href="/research/">所有方向 <span aria-hidden="true">↗</span></a></div>
    <ul class="field-index">${topicLinks()}</ul>
  </section>
  <div class="home-reading">
    <section aria-labelledby="notes-title">
      <div class="section-title"><h2 id="notes-title">近期论文阅读</h2><a href="/notes/">全部笔记 <span aria-hidden="true">↗</span></a></div>
      <ol class="note-list">${noteRows(papers)}</ol>
    </section>
    <aside class="typesetting-card" aria-labelledby="typesetting-title">
      <div class="sample-formula">${renderMath(String.raw`\min\; c^{\mathsf T}x`)}</div>
      <h2 id="typesetting-title">LaTeX 与 TikZ</h2>
      <p>也喜欢把数学推导排成易读的文稿，用 TikZ 把网络、状态转移和算法步骤画清楚。</p>
      <ul class="writing-preview">${writing.map(({ slug, title }) =>
        `<li><a href="/writing/${slug}/">${h(title)} <span aria-hidden="true">↗</span></a></li>`).join("")}</ul>
      <a class="text-link" href="/writing/">全部排版与绘图笔记 <span aria-hidden="true">→</span></a>
    </aside>
  </div>
</main>`;
}

function notesIndex() {
  return `<main id="main" tabindex="-1" class="site-container notes-page">
  <header class="page-intro">
    <h1>研究笔记</h1><p>用推导和可复算的算例梳理模型，也记录近期论文的假设、方法和证据。</p>
  </header>
  <section class="notes-archive" aria-labelledby="paper-reading-title">
    <h2 id="paper-reading-title">近期论文阅读</h2>
    <ol class="note-list">${noteRows(papers)}</ol>
  </section>
  <section class="notes-archive" aria-labelledby="foundations-title">
    <h2 id="foundations-title">模型与算法</h2>
    <ol class="note-list">${noteRows(notes)}</ol>
  </section>
</main>`;
}

function writingIndex() {
  const rows = writing.map(({ slug, title, summary: description }) =>
    `<li class="note-row"><h2><a href="/writing/${slug}/">${h(title)}</a></h2><p>${h(description)}</p></li>`);
  return `<main id="main" tabindex="-1" class="site-container notes-page">
  <header class="page-intro">
    <h1>排版与科研绘图</h1><p>LaTeX 公式与插图、TikZ 示意图，以及可复现的实验结果图。每篇都附代码示例。</p>
  </header>
  <ol class="note-list notes-archive">${rows.join("")}</ol>
</main>`;
}

function articleSection({ heading, paragraphs, code }, index) {
  const body = paragraphs.map(renderParagraph).join("");
  const example = code ? `<pre><code>${h(code)}</code></pre>` : "";
  return `<section id="section-${index + 1}"><h2>${h(heading)}</h2>${body}${example}</section>`;
}

function paperDetails(paper) {
  if (!paper) return "";
  return `<aside class="paper-details" aria-label="论文出处">
    <p><a href="${h(paper.url)}"><cite>${h(paper.title)}</cite> <span aria-hidden="true">↗</span></a></p>
    <p>${h(paper.authors.join("、"))} · ${h(paper.venue)} · <time datetime="${h(paper.published)}">${h(paper.published)}</time></p>
  </aside>`;
}

function noteArticle(note, topic) {
  const sections = note.blocks.map(articleSection);
  const references = note.references.map(({ title, url }) =>
    `<li><a href="${h(url)}">${h(title)} <span aria-hidden="true">↗</span></a></li>`);
  const toc = note.blocks.map(({ heading }, index) =>
    `<li><a href="#section-${index + 1}">${h(heading)}</a></li>`);
  const breadcrumb = topic
    ? `<a href="/notes/">研究笔记</a><span aria-hidden="true">/</span><a href="/research/${topic.slug}/">${h(topic.title)}</a>`
    : '<a href="/writing/">排版与科研绘图</a>';
  return `<main id="main" tabindex="-1" class="site-container article-page">
  <header class="page-intro article-intro">
    <nav class="breadcrumbs" aria-label="当前位置">${breadcrumb}</nav>
    <h1>${h(note.title)}</h1>
    <p>${h(note.summary)}</p>
    ${note.paper ? paperDetails(note.paper) : `<time datetime="${date}">${date}</time>`}
  </header>
  <div class="article-layout">
    <nav class="article-toc" aria-label="本文目录">
      <p>本文目录</p><ol>${toc.join("")}<li><a href="#references">进一步阅读</a></li></ol>
    </nav>
    <article class="note-text">${sections.join("")}
      <section id="references"><h2>进一步阅读</h2><ul class="article-references">${references.join("")}</ul></section>
    </article>
  </div>
</main>`;
}

function about() {
  return `<main id="main" tabindex="-1" class="site-container about-page">
  <header class="page-intro"><h1>关于</h1><p>${summary}</p></header>
  <div class="profile-grid">
    <section><h2>研究兴趣</h2><p>想弄清楚两件事：离散问题的结构怎样影响求解，以及数据驱动的方法怎样改善优化决策。现阶段关注供应链、机器学习、排序与调度、动态规划和旅行商问题。</p><a class="text-link" href="/research/">浏览研究方向 <span aria-hidden="true">↗</span></a></section>
    <section id="typesetting"><h2>排版与绘图</h2><p>我对 LaTeX 数学排版和 TikZ 绘图也感兴趣。排版时关心推导是否容易逐步复核，绘图时关心图能否清楚表达状态、约束和变量之间的关系。</p><a class="text-link" href="/writing/">浏览排版与科研绘图 <span aria-hidden="true">↗</span></a></section>
    <section><h2>代码与站点</h2><p>可以在 GitHub 主页查看我的公开仓库，也可以通过 RSS 订阅研究笔记。</p><a class="text-link" href="${github}">GitHub <span aria-hidden="true">↗</span></a><a class="text-link profile-rss" href="/index.xml">RSS <span aria-hidden="true">↗</span></a></section>
  </div>
</main>`;
}

register({ title: "首页", description: summary, route: "/", body: home(), extraStyle: mathStyle });
register({
  title: "研究方向", description: "供应链、机器学习、排序与调度、动态规划和旅行商问题。",
  route: "/research/", body: renderResearchHub(topics), extraStyle: researchStyle,
});
register({ title: "研究笔记", description: "模型、算例和进一步阅读资料。", route: "/notes/", body: notesIndex() });
register({ title: "排版与科研绘图", description: "LaTeX、TikZ 和可复现绘图笔记。", route: "/writing/", body: writingIndex() });
register({ title: "关于", description: summary, route: "/about/", body: about() });

for (const topic of topics) {
  const { title, slug, summary: description, questions } = topic;
  register({
    title, description, route: `/research/${slug}/`, section: "/research/",
    body: renderResearchTopic(topic, topics), kind: "研究方向", tags: [title],
    extraStyle: researchStyle, text: [description, ...questions].join(" "),
  });
}

for (const note of [...papers, ...notes]) {
  const topic = topicBySlug.get(note.topic);
  register({
    title: note.title, description: note.summary, route: `/notes/${note.slug}/`, section: "/notes/",
    body: noteArticle(note, topic), kind: note.paper ? "论文阅读" : "研究笔记",
    tags: [topic.title, ...(note.relatedTopics ?? []).map((slug) => topicBySlug.get(slug).title)],
    extraStyle: mathStyle, text: note.blocks.flatMap(({ heading, paragraphs }) => [heading, ...paragraphs]).join(" "),
  });
}

for (const note of writing) {
  register({
    title: note.title, description: note.summary, route: `/writing/${note.slug}/`, section: "/writing/",
    body: noteArticle(note), kind: "排版与绘图", extraStyle: mathStyle,
    text: note.blocks.flatMap(({ heading, paragraphs }) => [heading, ...paragraphs]).join(" "),
  });
}

output.set("/404.html", page({
  title: "找不到页面", description: "回到学术主页或浏览研究方向。", route: "/404.html",
  body: '<main id="main" tabindex="-1" class="site-container page-intro not-found"><h1>找不到页面</h1><p>这个地址可能已经变更。你可以回到首页，或打开现在的研究方向。</p><div class="home-actions"><a class="button" href="/">返回首页</a><a class="text-link" href="/research/">浏览研究方向 ↗</a></div></main>',
}));
const published = new Date(`${date}T00:00:00+08:00`).toUTCString();
const rss = pages.filter(({ kind }) => ["论文阅读", "研究笔记", "排版与绘图"].includes(kind)).map(({ title, url, desc }) =>
  `    <item><title>${h(title)}</title><link>${origin}${url}</link><guid>${origin}${url}</guid><description>${h(desc)}</description><pubDate>${published}</pubDate></item>`).join("\n");
output.set("/index.xml", `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>songyu0903 · 研究笔记</title><link>${origin}/notes/</link><description>组合优化与机器学习笔记</description><language>zh-CN</language>
${rss}
</channel></rss>
`);
output.set("/search-index.json", JSON.stringify(pages, null, 2) + "\n");
output.set("/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(({ url }) => `  <url><loc>${origin}${url}</loc><lastmod>${date}</lastmod></url>`).join("\n")}
</urlset>
`);

function routeFile(route) {
  return join(root, route.slice(1), route.endsWith("/") ? "index.html" : "");
}

for (const [route, html] of output) {
  if (!route.endsWith("/") && !route.endsWith(".html")) continue;
  for (const [, href] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const target = new URL(href, origin + route);
    if (target.origin !== origin) continue;
    const destination = output.get(target.pathname);
    if (!destination && !existsSync(routeFile(target.pathname))) {
      throw new Error(`Broken site link in ${route}: ${href}`);
    }
    if (destination && target.hash && !destination.includes(`id="${target.hash.slice(1)}"`)) {
      throw new Error(`Missing section in ${route}: ${href}`);
    }
  }
}

const check = process.argv.includes("--check");
for (const [route, content] of output) {
  const file = routeFile(route);
  if (check) {
    const checked = existsSync(file) && (Buffer.isBuffer(content)
      ? content.equals(readFileSync(file))
      : readFileSync(file, "utf8").replaceAll("\r\n", "\n") === content.replaceAll("\r\n", "\n"));
    if (!checked) {
      throw new Error(`Generated file needs rebuilding: ${route}`);
    }
  } else {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content);
  }
}
console.log(`${pages.length} public pages, ${papers.length} paper readings, ${notes.length} research notes and ${writing.length} writing notes.`);
