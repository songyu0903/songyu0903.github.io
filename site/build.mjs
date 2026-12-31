import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { email, escapeHtml as h, github, origin, page, summary } from "./layout.mjs";
import { researchUpdated, topicDefinitions } from "./research-topics.mjs";
import { renderResearchHub, renderResearchTopic } from "./research-sections.mjs";
import { mathAssets, mathStyle, renderParagraph } from "./math.mjs";
import { englishTopics, englishWriting } from "./home-english.mjs";
import { figureDialog, paperFigure } from "./template-figures.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const notes = JSON.parse(readFileSync(new URL("./notes.json", import.meta.url), "utf8"));
const writing = JSON.parse(readFileSync(new URL("./writing.json", import.meta.url), "utf8"));
const papers = JSON.parse(readFileSync(new URL("./paper-readings.json", import.meta.url), "utf8"));
const archivedPapers = JSON.parse(readFileSync(new URL("./papers.json", import.meta.url), "utf8"));
const topics = topicDefinitions.map((definition) => {
  const note = notes.find(({ topic }) => topic === definition.slug);
  if (!note) throw new Error(`No note for ${definition.slug}`);
  const readings = papers.filter((paper) =>
    paper.topic === definition.slug || paper.relatedTopics?.includes(definition.slug));
  return { ...definition, note, papers: readings };
});
const topicBySlug = new Map(topics.map((topic) => [topic.slug, topic]));
const date = researchUpdated;
const readingUpdated = [date, ...[...papers, ...notes].map((note) => note.updated ?? date)].sort().at(-1);
const homeStyle = '<link rel="stylesheet" href="/assets/template-figures.css">';
const output = mathAssets();
const pages = [];

function register({ title, description, route, section, body, extraStyle, language, updated = date, kind = "页面", tags = [], text = description }) {
  if (output.has(route)) throw new Error(`Duplicate route: ${route}`);
  output.set(route, page({ title, description, route, section, body, extraStyle, language }));
  pages.push({ kind, title: title === "首页" ? "学术主页" : title, url: route, date: updated, tags, desc: description, text });
}

function timeTag(value) {
  return value ? `<time datetime="${h(value)}">${h(value)}</time>` : "";
}

function topicLinks(english) {
  return topics.map((topic) => {
    const { slug } = topic;
    const { title, short } = english ? englishTopics[slug] : topic;
    return `
    <li data-glass-row="list"><a href="/research/${slug}/"><strong>${h(title)}</strong><span>${h(short)}</span><span class="link-arrow" aria-hidden="true">↗</span></a></li>`;
  }).join("");
}

function noteRows(entries) {
  return entries.map((note) => {
    const topic = topicBySlug.get(note.topic);
    const { title, summary } = note;
    const category = topic ? `<a class="note-category" href="/research/${topic.slug}/">${h(topic.title)}</a>` : `<span class="note-category">${h(note.category)}</span>`;
    return `
    <li class="note-row" data-glass-row="paper">
      <div class="note-list-meta">${category}${timeTag(note.paper?.published)}</div>
      <h3><a class="paper-title" href="/notes/${note.slug}/"><span>${h(title)}</span></a></h3>
      <p>${h(summary)}</p>
    </li>`;
  }).join("");
}

function publicationRows(english) {
  return papers.map((note) => {
    const { slug, topic, paper } = note;
    const { title, summary } = english ? note.english : note;
    const category = english ? englishTopics[topic].title : topicBySlug.get(topic).title;
    const { venue, authors } = english ? note.english : paper;
    const links = [
      `<a href="/notes/${slug}/">${english ? "Reading notes" : "阅读笔记"}</a>`,
      ...(paper.url ? [`<a href="${h(paper.url)}">${english ? "Original paper" : "原论文"} <span aria-hidden="true">↗</span></a>`] : []),
      `<a href="/research/${topic}/">${h(category)}</a>`,
    ].join('<span aria-hidden="true">/</span>');
    return `<li class="publication-row note-row" data-paper-topic="${topic}" data-glass-row="paper">
      ${paperFigure(slug, title, english)}
      <div class="publication-copy">
        <h3><a class="paper-title" href="/notes/${slug}/"><span>${h(title)}</span></a> <span class="venue-badge">${h(venue)}</span></h3>
        <p class="publication-authors">${h(authors.join(english ? ", " : "、"))}${paper.published ? ` <span aria-hidden="true">·</span> ${timeTag(paper.published)}` : ""}</p>
        <div class="publication-links">${links}</div>
        <p class="publication-summary">${h(summary)}</p>
      </div>
    </li>`;
  }).join("\n");
}

function foundationRows(english) {
  const englishTitles = {
    "inventory-critical-fractile": "The demand quantile in single-period inventory",
    "algorithm-selection": "Selecting a solver for each instance",
    "earliest-due-date": "Reducing maximum lateness on a single machine",
    "dag-shortest-path": "Shortest paths in a DAG from the final edge",
    "held-karp-tsp": "Subset dynamic programming for the traveling salesman problem",
  };
  return notes.map((note) => {
    const topic = english ? (englishTopics[note.topic]?.title ?? note.englishCategory) : (topicBySlug.get(note.topic)?.title ?? note.category);
    const title = english ? (note.englishTitle ?? englishTitles[note.slug]) : note.title;
    return `<li class="news-entry" data-glass-row="list"><span>${h(topic)}</span><a href="/notes/${note.slug}/">${h(title)}</a></li>`;
  }).join("");
}

function paperFilters(english) {
  const categories = new Set(papers.map(({ topic }) => topic));
  const buttons = [...categories].map((slug) => {
    const title = (english ? englishTopics[slug] : topicBySlug.get(slug)).title;
    return `<button type="button" data-paper-filter="${slug}" aria-pressed="false">${h(title)} <span data-filter-count aria-hidden="true"></span></button>`;
  });
  return `<div class="paper-filters" role="group" aria-label="${english ? "Filter by topic" : "按方向筛选"}" hidden>
    <button type="button" data-paper-filter="all" aria-pressed="true">${english ? "All" : "全部"} <span data-filter-count aria-hidden="true"></span></button>${buttons.join("")}
  </div>`;
}

function introDialog(english) {
  const slides = english ? [
    ["Mathematics", "I’m Opt.sy, a master’s student in mathematics. My research interests are combinatorial optimization and machine learning."],
    ["Algorithms and decisions", "I read about supply chains, scheduling, dynamic programming, and the traveling salesman problem. I use worked examples to check what algorithms actually guarantee."],
    ["Writing and figures", "I share paper notes and tools for explaining mathematics, including LaTeX for typesetting, TikZ for diagrams, and Matplotlib for experimental figures."],
  ] : [
    ["数学与研究", "我是 Opt.sy，数学专业硕士研究生，研究组合优化与机器学习。"],
    ["算法与决策", "我关注供应链、排序与调度、动态规划和旅行商问题，也用可复算的算例检验算法保证。"],
    ["写作与绘图", "我整理论文阅读笔记，也分享如何用 LaTeX 排公式、用 TikZ 画示意图、用 Matplotlib 展示实验结果。"],
  ];
  const slidesHtml = slides.map(([title, text], index) => `<section class="intro-slide" data-intro-slide${index ? " hidden" : ""}><h3>${h(title)}</h3><p>${h(text)}</p></section>`).join("");
  const title = english ? "Meet Opt.sy" : "认识 Opt.sy";
  const play = english ? "Play" : "播放";
  const pause = english ? "Pause" : "暂停";
  return `<dialog class="intro-dialog" aria-labelledby="intro-title">
    <div class="intro-head"><h2 id="intro-title">${title}</h2><button type="button" data-intro-close aria-label="${english ? "Close" : "关闭"}">×</button></div>
    ${slidesHtml}
    <progress data-intro-progress aria-label="${english ? "Slide progress" : "章节进度"}"></progress>
    <div class="intro-controls">
      <button type="button" data-intro-prev aria-label="${english ? "Previous slide" : "上一页"}">←</button>
      <button type="button" data-intro-play data-play-label="${play}" data-pause-label="${pause}">${pause}</button>
      <button type="button" data-intro-next aria-label="${english ? "Next slide" : "下一页"}">→</button>
      <span data-intro-status data-format="${english ? "Slide {current} of {total}" : "第 {current} / {total} 页"}" aria-live="polite"></span>
    </div>
  </dialog>`;
}

function home(english = false) {
  const demo = topics.find(({ slug }) => slug === "dynamic-programming");
  const bio = english
    ? `<p>I study <a href="#research">combinatorial optimization and machine learning</a>. I’m interested in how discrete structure shapes algorithms and how models can learn to make better decisions.</p>
      <p>This site collects <a href="#notes">paper notes</a> and worked algorithm examples, along with practical notes on LaTeX, TikZ, and Matplotlib for communicating mathematics and experimental results.</p>`
    : `<p>我研究<a href="#research">组合优化与机器学习</a>，关注离散结构怎样影响求解，以及数据怎样改善优化决策。</p>
      <p>这里整理<a href="#notes">论文阅读</a>和可复算的算法例子，也分享 LaTeX、TikZ 和 Matplotlib 的使用笔记。</p>`;
  const writingLinks = writing.map((note) => {
    const { slug } = note;
    const { title, summary } = english ? englishWriting[slug] : note;
    return `<li data-glass-row="list"><a href="/writing/${slug}/"><strong>${h(title)}</strong><span>${h(summary)}</span><span class="link-arrow" aria-hidden="true">↗</span></a></li>`;
  }).join("");
  return `<main id="main" tabindex="-1" class="site-container home-document">
  <section id="profile" class="home-profile" aria-labelledby="profile-heading">
    <div class="profile-identity">
      <div class="profile-illustration">
        <img class="profile-avatar" src="/assets/profile-avatar.jpg" width="460" height="460" alt="${english ? "Opt.sy’s GitHub avatar" : "Opt.sy 的 GitHub 头像"}">
        <nav class="profile-links" aria-label="${english ? "Contact and profiles" : "联系方式与个人主页"}">
          <a class="profile-link" href="mailto:${email}" aria-label="${english ? "Email address" : "邮箱地址"}" data-hint="${english ? "Copy email" : "复制邮箱"}" data-copied="${english ? "Email copied" : "邮箱已复制"}">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>
          </a>
          <span class="profile-link" role="link" aria-disabled="true" aria-label="${english ? "Phone number not available" : "电话暂未设置"}" data-hint="${english ? "Phone number not available" : "电话暂未设置"}">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2 16 16 0 0 0 16 16 2 2 0 0 0 2-2v-3l-5-2-2 2a13 13 0 0 1-6-6l2-2-2-5Z"/></svg>
          </span>
          <a class="profile-link" href="${github}" aria-label="GitHub" data-hint="GitHub">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5C5.7.5.6 5.6.6 11.9c0 5 3.3 9.3 7.9 10.8.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.7-1.3-1.7-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 .1.5 2.7 3.2 1.9.1-.8.4-1.3.8-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.6.1-3.1 0 0 1-.3 3.2 1.2.9-.3 1.9-.4 2.9-.4s2 .1 2.9.4c2.2-1.5 3.2-1.2 3.2-1.2.6 1.5.2 2.8.1 3.1.8.9 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6 4.6-1.5 7.9-5.8 7.9-10.8C23.4 5.6 18.3.5 12 .5Z"/></svg>
          </a>
        </nav>
        <span class="home-sr-only" data-copy-status role="status"></span>
      </div>
      <button type="button" class="intro-launch" data-intro-open aria-haspopup="dialog" hidden><span aria-hidden="true">▶</span>${english ? "Meet me" : "快速了解"}</button>
      <span class="profile-animation-slot" data-ascii-mobile aria-hidden="true"></span>
    </div>
    <div class="profile-bio">
      <div class="profile-names"><h1 id="profile-heading">Opt.sy</h1><span>songyu0903</span></div>
      <p class="profile-role">${english ? "Master’s student in mathematics" : "数学专业硕士研究生"}</p>
      ${bio}
    </div>
  </section>
  <div id="academic-content">
  <section class="home-section reading-section" aria-labelledby="foundation-title">
    <div class="home-section-head"><h2 id="foundation-title">${english ? "Models &amp; Algorithms" : "模型与算法"}</h2><a href="/notes/">${english ? "All notes" : "全部笔记"} <span aria-hidden="true">↗</span></a></div>
    <ul class="foundation-list">${foundationRows(english)}</ul>
  </section>
  <section id="notes" class="home-section reading-section home-notes" aria-labelledby="notes-title">
    <div class="home-section-head"><h2 id="notes-title">${english ? "Paper Readings" : "论文阅读"}</h2><a href="/notes/">${english ? "All notes" : "全部笔记"} <span aria-hidden="true">↗</span></a></div>
    ${paperFilters(english)}
    <ol class="note-list publications" id="publications">${publicationRows(english)}</ol>
  </section>
  <section id="research" class="home-section" aria-labelledby="research-title">
    <div class="home-section-head"><h2 id="research-title">${english ? "Research Interests" : "研究方向"}</h2><a href="/research/">${english ? "Research index" : "研究索引"} <span aria-hidden="true">↗</span></a></div>
    <ul class="home-index">${topicLinks(english)}</ul>
    <a class="home-example" href="/notes/${demo.note.slug}/">${english ? "Worked example: shortest paths in a DAG" : "从最后一条边推导 DAG 最短路"} <span aria-hidden="true">↗</span></a>
  </section>
  <section id="writing" class="home-section" aria-labelledby="writing-title">
    <div class="home-section-head"><h2 id="writing-title">${english ? "Typesetting &amp; Figures" : "排版与科研绘图"}</h2><a href="/writing/">${english ? "All articles" : "全部文章"} <span aria-hidden="true">↗</span></a></div>
    <ul class="home-index writing-index">${writingLinks}</ul>
  </section>
  </div>
</main>
${introDialog(english)}
${figureDialog(english)}
<script type="module" src="/assets/template-figures.js"></script>
<script type="module" src="/assets/home-intro.js"></script>
<script type="module" src="/assets/home-papers.js"></script>`;
}

function notesIndex() {
  return `<main id="main" tabindex="-1" class="site-container notes-page">
  <header class="page-intro">
    <h1>研究笔记</h1><p>用推导和可复算的算例梳理模型，也记录近期论文的假设、方法和证据。</p>
  </header>
  <section class="notes-archive" aria-labelledby="paper-reading-title">
    <h2 id="paper-reading-title">论文阅读</h2>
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
    `<li class="note-row" data-glass-row="paper"><h2><a class="paper-title" href="/writing/${slug}/"><span>${h(title)}</span></a></h2><p>${h(description)}</p></li>`);
  return `<main id="main" tabindex="-1" class="site-container notes-page">
  <header class="page-intro">
    <h1>排版与科研绘图</h1><p>LaTeX 公式与插图、TikZ 示意图，以及可复现的实验结果图。每篇都附代码示例。</p>
  </header>
  <ol class="note-list notes-archive">${rows.join("")}</ol>
</main>`;
}

function articleSection({ heading, paragraphs, code }, index, headingLevel) {
  const body = paragraphs.map(renderParagraph).join("");
  const example = code ? `<pre><code>${h(code)}</code></pre>` : "";
  return `<section id="section-${index + 1}" data-glass-row="paper"><${headingLevel}>${h(heading)}</${headingLevel}>${body}${example}</section>`;
}

function paperDetails(paper) {
  if (!paper) return "";
  const title = `<cite>${h(paper.title)}</cite>`;
  return `<aside class="paper-details" aria-label="论文出处">
    <p>${paper.url ? `<a href="${h(paper.url)}">${title} <span aria-hidden="true">↗</span></a>` : title}</p>
    <p>${h(paper.authors.join("、"))} · ${h(paper.venue)}${paper.published ? ` · ${timeTag(paper.published)}` : ""}</p>
  </aside>`;
}

function journalRanking(ranking) {
  return `<dl class="journal-ranking" aria-label="期刊分区">${[["JCR 分区", ranking.jcr], ["中科院分区", ranking.cas]].map(([name, metric]) => `
    <div><dt>${name}</dt><dd><strong>${h(metric.value)}</strong>${metric.source ? `<a href="${h(metric.source)}">${h(metric.label ?? "分区来源")} <span aria-hidden="true">↗</span></a>` : ""}</dd></div>`).join("")}
  </dl>`;
}

function researchProgress(progress) {
  return `<section id="research-progress" aria-labelledby="research-progress-title">
    <h2 id="research-progress-title">最新研究进展</h2>
    <ul class="research-progress">${progress.map(({ title, date, summary, url }) => `
      <li data-glass-row="list">${timeTag(date)}<h3><a href="${h(url)}">${h(title)} <span aria-hidden="true">↗</span></a></h3>${renderParagraph(summary)}</li>`).join("")}
    </ul>
  </section>`;
}

function noteArticle(note, topic) {
  const paperReading = Boolean(note.ranking);
  const sections = note.blocks.map((block, index) => articleSection(block, index, paperReading ? "h3" : "h2")).join("");
  const reading = paperReading ? `<section class="paper-reading" aria-labelledby="reading-notes"><h2 id="reading-notes">论文阅读笔记</h2>${sections}</section>` : sections;
  const progress = note.progress?.length ? researchProgress(note.progress) : "";
  const referencesLabel = paperReading ? "相关链接" : "进一步阅读";
  const references = note.references.map(({ title, url }) =>
    `<li><a href="${h(url)}">${h(title)} <span aria-hidden="true">↗</span></a></li>`);
  const toc = note.blocks.map(({ heading }, index) =>
    `<li><a href="#section-${index + 1}">${h(heading)}</a></li>`);
  const breadcrumb = topic
    ? `<a href="/notes/">研究笔记</a><span aria-hidden="true">/</span><a href="/research/${topic.slug}/">${h(topic.title)}</a>`
    : note.category
      ? `<a href="/notes/">研究笔记</a><span aria-hidden="true">/</span><span>${h(note.category)}</span>`
      : '<a href="/writing/">排版与科研绘图</a>';
  return `<main id="main" tabindex="-1" class="site-container article-page">
  <header class="page-intro article-intro" data-glass-row="paper">
    <nav class="breadcrumbs" aria-label="当前位置">${breadcrumb}</nav>
    <h1>${h(note.title)}</h1>
    <p>${h(note.summary)}</p>
    ${note.paper ? `${paperDetails(note.paper)}${paperReading ? journalRanking(note.ranking) : ""}` : timeTag(note.updated ?? date)}
  </header>
  <div class="article-layout">
    <nav class="article-toc" aria-label="本文目录">
      <p>本文目录</p><ol>${toc.join("")}${progress ? '<li><a href="#research-progress">最新研究进展</a></li>' : ""}<li><a href="#references">${referencesLabel}</a></li></ol>
    </nav>
    <article class="note-text template-article">${reading}${progress ? `\n      ${progress}` : ""}
      <section id="references" data-glass-row="paper"><h2>${referencesLabel}</h2><ul class="article-references">${references.join("")}</ul></section>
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

register({
  title: "首页", description: summary, route: "/", body: home(), extraStyle: homeStyle, updated: readingUpdated,
});
register({
  title: "Academic homepage", description: "A mathematics master’s student studying combinatorial optimization and machine learning.",
  route: "/en/", body: home(true), extraStyle: homeStyle, language: "en", updated: readingUpdated,
});
register({
  title: "研究方向", description: "供应链、机器学习、排序与调度、动态规划和旅行商问题。",
  route: "/research/", body: renderResearchHub(topics),
});
register({ title: "研究笔记", description: "模型、算例和进一步阅读资料。", route: "/notes/", body: notesIndex(), updated: readingUpdated });
register({ title: "排版与科研绘图", description: "LaTeX、TikZ 和可复现绘图笔记。", route: "/writing/", body: writingIndex() });
register({ title: "关于", description: summary, route: "/about/", body: about() });

for (const topic of topics) {
  const { title, slug, summary: description, questions } = topic;
  register({
    title, description, route: `/research/${slug}/`, section: "/research/",
    body: renderResearchTopic(topic, topics), kind: "研究方向", tags: [title], updated: readingUpdated,
    text: [description, ...questions].join(" "),
  });
}

for (const note of [...papers, ...notes, ...archivedPapers]) {
  const topic = topicBySlug.get(note.topic);
  register({
    title: note.title, description: note.summary, route: `/notes/${note.slug}/`, section: "/notes/",
    body: noteArticle(note, topic), kind: note.paper ? "论文阅读" : "研究笔记",
    tags: [topic?.title ?? note.category, ...(note.relatedTopics ?? []).map((slug) => topicBySlug.get(slug).title)],
    updated: note.updated,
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
const rss = pages.filter(({ kind }) => ["论文阅读", "研究笔记", "排版与绘图"].includes(kind)).map(({ title, url, desc, date }) =>
  `    <item><title>${h(title)}</title><link>${origin}${url}</link><guid>${origin}${url}</guid><description>${h(desc)}</description><pubDate>${new Date(`${date}T00:00:00+08:00`).toUTCString()}</pubDate></item>`).join("\n");
output.set("/index.xml", `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>songyu0903 · 研究笔记</title><link>${origin}/notes/</link><description>组合优化与机器学习笔记</description><language>zh-CN</language>
${rss}
</channel></rss>
`);
output.set("/search-index.json", JSON.stringify(pages, null, 2) + "\n");
output.set("/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(({ url, date }) => `  <url><loc>${origin}${url}</loc><lastmod>${date}</lastmod></url>`).join("\n")}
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
