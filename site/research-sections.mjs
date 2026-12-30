const replacements = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function html(value) {
  return String(value).replace(/[&<>"']/g, (character) => replacements[character]);
}

function directionUrl(slug) {
  return `/research/${encodeURIComponent(slug)}/`;
}

function noteUrl(slug) {
  return `/notes/${encodeURIComponent(slug)}/`;
}

function renderDirectionCard(topic) {
  const titleId = `${html(topic.slug)}-title`;

  return `
    <article class="research-card" id="${html(topic.slug)}" data-glass-row="list" aria-labelledby="${titleId}">
      <h2 id="${titleId}">
        <a class="research-card-link" href="${directionUrl(topic.slug)}">
          ${html(topic.title)}<span aria-hidden="true">↗</span>
        </a>
      </h2>
      <p>${html(topic.summary)}</p>
      <a class="research-note-link" href="${noteUrl(topic.note.slug)}">${html(topic.note.title)}</a>
    </article>`;
}

export function renderResearchHub(topics) {
  return `
<main id="main" class="research-page" tabindex="-1">
  <div class="site-container">
    <header class="research-masthead">
      <h1>研究方向</h1>
      <p>我关注如何用数学描述离散决策、用算法求解，以及如何检验机器学习对实际决策的帮助。以下是以组合优化与机器学习为主线的五个研究方向。</p>
    </header>
    <div class="research-grid">${topics.map(renderDirectionCard).join("")}
    </div>
  </div>
</main>`.trim();
}

export function renderResearchTopic(topic, topics) {
  const relatedDirections = topic.related
    .map((slug) => topics.find((direction) => direction.slug === slug))
    .map((direction) => `
      <li><a href="${directionUrl(direction.slug)}">${html(direction.title)}<span aria-hidden="true">↗</span></a></li>`)
    .join("");
  const questions = topic.questions.map((question) => `<li>${html(question)}</li>`).join("");
  const paperLinks = topic.papers.map((paper) =>
    `<li data-glass-row="list"><a href="${noteUrl(paper.slug)}">${html(paper.title)} <span aria-hidden="true">↗</span></a></li>`).join("");

  return `
<main id="main" class="research-page" tabindex="-1">
  <div class="site-container">
    <header class="research-masthead research-masthead--topic">
      <nav class="research-crumb" aria-label="当前位置">
        <a href="/">首页</a><span aria-hidden="true">/</span>
        <a href="/research/">研究方向</a><span aria-hidden="true">/</span>
        <span aria-current="page">${html(topic.title)}</span>
      </nav>
      <h1>${html(topic.title)}</h1>
      <p>${html(topic.summary)}</p>
    </header>
    <div class="research-topic-grid">
      <section aria-labelledby="research-question-heading">
        <h2 id="research-question-heading">关注的问题</h2>
        <ul class="research-questions">${questions}</ul>
      </section>
      <section class="research-topic-note" data-glass-row="paper" aria-labelledby="research-note-heading">
        <h2 id="research-note-heading">研究笔记</h2>
        <a class="research-feature-link" href="${noteUrl(topic.note.slug)}">
          ${html(topic.note.title)}<span aria-hidden="true">↗</span>
        </a>
        <p>${html(topic.note.summary)}</p>${paperLinks ? `\n        <div class="topic-paper-readings"><h3>论文阅读</h3><ul>${paperLinks}</ul></div>` : ""}
      </section>
    </div>
    <section class="research-related" aria-labelledby="research-related-heading">
      <h2 id="research-related-heading">相关方向</h2>
      <ul>${relatedDirections}</ul>
    </section>
  </div>
</main>`.trim();
}
