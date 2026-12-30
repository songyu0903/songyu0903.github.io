export const origin = "https://songyu0903.github.io";
export const github = "https://github.com/songyu0903";
export const email = "sy020903@163.com";
export const summary = "数学专业，研究方向为组合优化与机器学习。";

const navigation = [
  ["/", "#profile", "简介", "About"],
  ["/notes/", "#notes", "论文阅读", "Research"],
  ["/research/", "#research", "研究方向", "Interests"],
  ["/writing/", "#writing", "排版与绘图", "Projects"],
];

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function homeFooter(english) {
  return `<footer id="closing" class="site-footer home-closing" aria-labelledby="closing-title">
    <img class="closing-image" src="/assets/closing-alpine.webp" alt="" loading="lazy" decoding="async">
    <div class="site-container closing-content">
      <h2 id="closing-title">${english ? "Keep Exploring" : "继续探索"}</h2>
      <p>${english ? "Notes on optimization, learning, and algorithms." : "关于优化、学习与算法的笔记。"}</p>
      <div class="closing-actions">
        <a href="mailto:${email}">${english ? "Get in touch" : "邮件联系"} <span aria-hidden="true">↗</span></a>
        <a href="#top">${english ? "Back to top" : "返回顶部"} <span aria-hidden="true">↑</span></a>
      </div>
      <div class="closing-identity">
        <p>Opt.sy <span>· songyu0903</span></p>
        <nav aria-label="${english ? "Footer navigation" : "页脚导航"}">
          <a href="/about/">${english ? "About this site" : "关于本站"}</a><a href="/index.xml">RSS</a><a href="https://github.com/w-r-s/w-r-s.github.io">${english ? "Template by Rongsheng Wang" : "王荣胜的模板"}</a>
        </nav>
      </div>
    </div>
  </footer>`;
}

export function page({ title, description, route, section = route, body, extraStyle = "", language = "zh-CN" }) {
  const isHome = route === "/" || route === "/en/";
  const english = language === "en";
  const fullTitle = isHome ? `Opt.sy · ${english ? "Combinatorial Optimization and Machine Learning" : "组合优化与机器学习"}` : `${title} · Opt.sy`;
  const links = navigation.map(([url, anchor, chinese, translated]) => {
    const current = isHome ? url === "/" : url === section || (url === "/" && route === "/about/");
    return `<a href="${isHome ? anchor : url}"${current ? ' aria-current="location"' : ""}>${english ? translated : chinese}</a>`;
  });
  const canonical = route === "/404.html" ? "" : `\n  <link rel="canonical" href="${origin}${route}">`;
  const style = extraStyle ? `\n  ${extraStyle}` : "";
  const homeAlternates = isHome ? `\n  <link rel="alternate" hreflang="zh-CN" href="${origin}/">\n  <link rel="alternate" hreflang="en" href="${origin}/en/">` : "";
  const languageLink = english
    ? '<a class="language-switch" href="/" hreflang="zh-CN" lang="zh-CN" aria-label="切换到中文">中文</a>'
    : '<a class="language-switch" href="/en/" hreflang="en" lang="en" aria-label="Switch to English">EN</a>';
  const pauseLabel = english ? "Pause animation" : "暂停动画";
  const playLabel = english ? "Play animation" : "播放动画";
  const lightLabel = english ? "Switch to light theme" : "切换浅色主题";
  const darkLabel = english ? "Switch to dark theme" : "切换深色主题";
  const headerAction = `<div class="home-tools">${languageLink}<button class="ascii-toggle" type="button" aria-controls="ascii-flow" data-play-label="${playLabel}" data-pause-label="${pauseLabel}" hidden><span class="ascii-toggle-icon" aria-hidden="true"></span><span data-motion-label>${pauseLabel}</span></button><button class="home-theme" type="button" data-light-label="${lightLabel}" data-dark-label="${darkLabel}" hidden><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path class="theme-moon" d="M20.9 13.4A9 9 0 0 1 10.6 3.1a9 9 0 1 0 10.3 10.3Z"/><g class="theme-sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/></g></svg><span class="home-sr-only" data-theme-label>${darkLabel}</span></button></div>`;
  const innerStyle = isHome ? "" : '\n  <link rel="stylesheet" href="/assets/template-inner.css">';
  return `<!doctype html>
<html lang="${language}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#ffffff">
  <title>${escapeHtml(fullTitle)}</title>
  <meta name="description" content="${escapeHtml(description)}">${canonical}${homeAlternates}
  <link rel="icon" href="/assets/mark.svg" type="image/svg+xml">
  <link rel="alternate" type="application/rss+xml" title="${english ? "Research notes" : "研究笔记"}" href="/index.xml">
  <link rel="preload" href="/assets/fonts/outfit-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/assets/academic.css">
  <link rel="stylesheet" href="/assets/template.css">${innerStyle}${style}
  <link rel="stylesheet" href="/assets/template-rim.css">
  <script>try { if (localStorage.getItem("opt-home-theme") === "dark") document.documentElement.dataset.theme = "dark"; } catch (_) {}</script>
</head>
<body id="top" class="template-page ${isHome ? "home-page" : "inner-page"}">
  <a class="skip-nav" href="#main">${english ? "Skip to content" : "跳到主要内容"}</a>
  <canvas class="ascii-canvas" id="ascii-flow" aria-hidden="true"></canvas>
  <div class="reading-progress" aria-hidden="true"></div>
  <header class="site-header">
    <div class="site-container site-top">
      <a class="site-brand glass-monogram" href="${isHome ? "#profile" : "/"}" aria-label="${english ? "Opt.sy’s academic homepage" : "songyu0903 的学术主页"}">
        <canvas width="96" height="96" aria-hidden="true">Opt.sy</canvas>
      </a>
      <nav aria-label="${english ? "Primary navigation" : "主导航"}" class="site-nav glass-nav">${links.join("")}</nav>
      ${headerAction}
    </div>
  </header>
  ${body}
  ${homeFooter(english)}
  <script type="module" src="/assets/ascii-ocean.js"></script>
  <script type="module" src="/assets/home-glass.js"></script>
  <script type="module" src="/assets/home-controls.js"></script>
  <script type="module" src="/assets/template-rim.js"></script>
  <script type="module" src="/assets/template-mark.js"></script>
</body>
</html>
`;
}
