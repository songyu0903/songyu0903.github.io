export const origin = "https://songyu0903.github.io";
export const github = "https://github.com/songyu0903";
export const summary = "数学专业，研究方向为组合优化与机器学习。";

const navigation = [
  ["/", "首页"],
  ["/research/", "研究方向"],
  ["/notes/", "研究笔记"],
  ["/writing/", "排版与绘图"],
  ["/about/", "关于"],
];

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

export function page({ title, description, route, section = route, body, extraStyle = "" }) {
  const fullTitle = title === "首页" ? "songyu0903 · 组合优化与机器学习" : `${title} · songyu0903`;
  const buildLink = ([url, label]) =>
    `<a href="${url}"${url === section ? ' aria-current="page"' : ""}>${label}</a>`;
  const canonical = route === "/404.html" ? "" : `\n  <link rel="canonical" href="${origin}${route}">`;
  const style = extraStyle ? `\n  ${extraStyle}` : "";
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#fcfbf7">
  <title>${escapeHtml(fullTitle)}</title>
  <meta name="description" content="${escapeHtml(description)}">${canonical}
  <link rel="icon" href="/assets/mark.svg" type="image/svg+xml">
  <link rel="alternate" type="application/rss+xml" title="研究笔记" href="/index.xml">
  <link rel="stylesheet" href="/assets/academic.css">${style}
</head>
<body>
  <a class="skip-nav" href="#main">跳到主要内容</a>
  <header class="site-header">
    <div class="site-container site-top">
      <a class="site-brand" href="/" aria-label="songyu0903 的学术主页">
        <img src="/assets/mark.svg" width="33" height="33" alt="">
        <span>songyu0903</span>
      </a>
      <nav aria-label="主导航" class="site-nav">${navigation.map(buildLink).join("")}</nav>
      <a class="site-github" href="${github}">GitHub <span aria-hidden="true">↗</span></a>
    </div>
  </header>
  ${body}
  <footer class="site-footer">
    <div class="site-container footer-content">
      <div><a href="/" class="footer-identity">songyu0903</a><p>数学 · 组合优化与机器学习</p></div>
      <nav aria-label="页脚导航"><a href="/research/">研究方向</a><a href="/notes/">研究笔记</a><a href="/writing/">排版与绘图</a><a href="/about/">关于</a><a href="/index.xml">RSS</a><a href="${github}">GitHub ↗</a></nav>
    </div>
  </footer>
</body>
</html>
`;
}
