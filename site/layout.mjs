export const origin = "https://songyu0903.github.io";
export const github = "https://github.com/songyu0903";
export const email = "sy020903@163.com";
export const summary = "数学专业，研究方向为组合优化与机器学习。";

const navigation = [
  ["/", "首页"],
  ["/research/", "研究方向"],
  ["/notes/", "研究笔记"],
  ["/writing/", "排版与绘图"],
  ["/about/", "关于"],
];

const homeNavigation = [
  ["#profile", "简介", "About"],
  ["#notes", "论文阅读", "Reading"],
  ["#research", "研究方向", "Research"],
  ["#writing", "排版与绘图", "Writing"],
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
          <a href="/about/">${english ? "About this site" : "关于本站"}</a><a href="/index.xml">RSS</a>
        </nav>
      </div>
    </div>
  </footer>`;
}

export function page({ title, description, route, section = route, body, extraStyle = "", language = "zh-CN" }) {
  const isHome = route === "/" || route === "/en/";
  const english = language === "en";
  const fullTitle = isHome ? `Opt.sy · ${english ? "Combinatorial Optimization and Machine Learning" : "组合优化与机器学习"}` : `${title} · songyu0903`;
  const buildLink = ([url, label]) =>
    `<a href="${url}"${url === section ? ' aria-current="page"' : ""}>${label}</a>`;
  const canonical = route === "/404.html" ? "" : `\n  <link rel="canonical" href="${origin}${route}">`;
  const style = extraStyle ? `\n  ${extraStyle}` : "";
  const homeAlternates = isHome ? `\n  <link rel="alternate" hreflang="zh-CN" href="${origin}/">\n  <link rel="alternate" hreflang="en" href="${origin}/en/">` : "";
  const mark = isHome
    ? '<span class="home-mark" aria-hidden="true">O<span>.</span></span>'
    : '<img src="/assets/mark.svg" width="33" height="33" alt="">\n        <span>songyu0903</span>';
  const languageLink = english
    ? '<a class="language-switch" href="/" hreflang="zh-CN" lang="zh-CN" aria-label="切换到中文">中文</a>'
    : '<a class="language-switch" href="/en/" hreflang="en" lang="en" aria-label="Switch to English">EN</a>';
  const pauseLabel = english ? "Pause animation" : "暂停动画";
  const playLabel = english ? "Play animation" : "播放动画";
  const lightLabel = english ? "Switch to light theme" : "切换浅色主题";
  const darkLabel = english ? "Switch to dark theme" : "切换深色主题";
  const headerAction = isHome
    ? `<div class="home-tools">${languageLink}<button class="ascii-toggle" type="button" aria-controls="ascii-flow" data-play-label="${playLabel}" data-pause-label="${pauseLabel}" hidden><span class="ascii-toggle-icon" aria-hidden="true"></span><span data-motion-label>${pauseLabel}</span></button><button class="home-theme" type="button" data-light-label="${lightLabel}" data-dark-label="${darkLabel}" hidden><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path class="theme-moon" d="M20.9 13.4A9 9 0 0 1 10.6 3.1a9 9 0 1 0 10.3 10.3Z"/><g class="theme-sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/></g></svg><span class="home-sr-only" data-theme-label>${darkLabel}</span></button></div>`
    : `<a class="site-github" href="${github}">GitHub <span aria-hidden="true">↗</span></a>`;
  const footer = isHome ? homeFooter(english) : `<footer class="site-footer">
    <div class="site-container footer-content">
      <div><a href="/" class="footer-identity">songyu0903</a><p>数学 · 组合优化与机器学习</p></div>
      <nav aria-label="页脚导航"><a href="/research/">研究方向</a><a href="/notes/">研究笔记</a><a href="/writing/">排版与绘图</a><a href="/about/">关于</a><a href="/index.xml">RSS</a><a href="${github}">GitHub ↗</a></nav>
    </div>
  </footer>`;
  const links = isHome ? homeNavigation.map(([url, chinese, translated]) => [url, english ? translated : chinese]) : navigation;
  return `<!doctype html>
<html lang="${language}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="${isHome ? "#fcfdfe" : "#fcfbf7"}">
  <title>${escapeHtml(fullTitle)}</title>
  <meta name="description" content="${escapeHtml(description)}">${canonical}${homeAlternates}
  <link rel="icon" href="/assets/mark.svg" type="image/svg+xml">
  <link rel="alternate" type="application/rss+xml" title="${english ? "Research notes" : "研究笔记"}" href="/index.xml">
  <link rel="stylesheet" href="/assets/academic.css">${style}
${isHome ? '  <script>try { if (localStorage.getItem("opt-home-theme") === "dark") document.documentElement.dataset.theme = "dark"; } catch (_) {}</script>\n' : ''}</head>
<body${isHome ? ' id="top" class="home-page"' : ""}>
  <a class="skip-nav" href="#main">${english ? "Skip to content" : "跳到主要内容"}</a>${isHome ? '\n  <canvas class="ascii-canvas" id="ascii-flow" aria-hidden="true"></canvas>\n  <div class="reading-progress" aria-hidden="true"></div>' : ""}
  <header class="site-header">
    <div class="site-container site-top">
      <a class="site-brand" href="${english ? "/en/" : "/"}" aria-label="${english ? "Opt.sy’s academic homepage" : "songyu0903 的学术主页"}">
        ${mark}
      </a>
      <nav aria-label="${english ? "Primary navigation" : "主导航"}" class="site-nav">${links.map(buildLink).join("")}</nav>
      ${headerAction}
    </div>
  </header>
  ${body}
  ${footer}
</body>
</html>
`;
}
