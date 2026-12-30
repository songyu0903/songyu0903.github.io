import { escapeHtml as h } from "./layout.mjs";

const aspect = 8 / 5;

function position(x, y) {
  return `--x:${x}%;--y:${y}%`;
}

function line([x, y], [endX, endY], style = "") {
  const dx = endX - x;
  const dy = (endY - y) / aspect;
  const angle = Math.atan2(dy, dx) * 180 / Math.PI;
  return `<span class="paper-line ${style}" style="${position(x, y)};--length:${Math.hypot(dx, dy)}%;--angle:${angle}deg"></span>`;
}

function point([x, y], label = "") {
  return `<span class="paper-point" style="${position(x, y)}">${label}</span>`;
}

function label([x, y], text) {
  return `<span class="paper-symbol" style="${position(x, y)}">${text}</span>`;
}

function dag() {
  const start = [14, 52];
  const upper = [48, 25];
  const lower = [48, 76];
  const finish = [85, 52];
  return line(start, lower, "paper-line-alternate paper-line-arrow")
    + line(lower, finish, "paper-line-alternate paper-line-arrow")
    + line(start, upper, "paper-line-arrow") + line(upper, finish, "paper-line-arrow")
    + point(start, "s") + point(upper, "u") + point(lower, "v") + point(finish, "t");
}

function sales() {
  return `<span class="paper-censored-zone"></span>`
    + line([17, 81], [88, 81], "paper-line-axis") + line([17, 81], [17, 14], "paper-line-axis")
    + line([17, 81], [57, 39]) + line([57, 39], [87, 39])
    + line([57, 39], [57, 81], "paper-line-alternate")
    + label([58, 90], "Q") + label([91, 89], "D") + label([11, 13], "S")
    + label([72, 25], "S = Q");
}

function power() {
  const blocks = [[22, 30, 25], [36, 42, 34], [49, 56, 44], [62, 70, 33], [77, 86, 26]];
  const cap = [[17, 45], [44, 45], [44, 29], [72, 29], [72, 46], [89, 46]];
  return line([17, 81], [89, 81], "paper-line-axis") + line([17, 81], [17, 15], "paper-line-axis")
    + blocks.map(([start, end, height]) =>
      `<span class="paper-power-block" style="--x:${start}%;--length:${end - start}%;--height:${height}%"></span>`).join("")
    + cap.slice(1).map((end, index) => line(cap[index], end, "paper-line-cap")).join("")
    + label([58, 15], "P<sub>max</sub>(t)") + label([91, 89], "t") + label([11, 13], "P");
}

function route() {
  const nodes = [[51, 48], [59, 23], [80, 23], [89, 54], [70, 78]];
  const cells = ["02213", "20231", "22013", "13102", "31320"];
  return `<span class="paper-heat">${cells.join("").split("").map((shade) =>
    `<span class="paper-heat-${shade}"></span>`).join("")}</span>`
    + label([26, 83], "p(e)")
    + line(nodes[0], nodes[2], "paper-line-alternate") + line(nodes[1], nodes[3], "paper-line-alternate")
    + line(nodes[2], nodes[4], "paper-line-alternate")
    + nodes.map((node, index) => line(node, nodes[(index + 1) % nodes.length])).join("")
    + nodes.map((node) => point(node)).join("");
}

const figures = {
  "reading-dag-all-pairs-essential-edges": {
    draw: dag,
    variant: "dag",
    zh: "示意图。起点 s 经 u 或 v 到达终点 t，两条路径用不同颜色标出。",
    en: "Schematic. Two directed paths reach t from s, one via u and the other via v.",
  },
  "paper-censored-newsvendor-2026": {
    draw: sales,
    variant: "sales",
    zh: "示意图。需求 D 达到库存 Q 后，观测销量 S 保持在 Q。",
    en: "Schematic. Once demand D reaches inventory Q, observed sales S remain at Q.",
  },
  "paper-peak-power-job-shop-2026": {
    draw: power,
    variant: "power",
    zh: "示意图。作业的功率用矩形表示，阶梯线表示随时间变化的功率上限。",
    en: "Schematic. Rectangles show job power use below a time-varying step-shaped power cap.",
  },
  "paper-tsp-heatmap-guarantee-2026": {
    draw: route,
    variant: "route",
    zh: "示意图。左侧网格表示边预测的热图，右侧表示从候选边中构造的巡回。",
    en: "Schematic. The left grid represents predictions for candidate edges. The graph shows a tour through selected edges.",
  },
};

export function paperFigure(slug, title, english = false) {
  const figure = figures[slug];
  if (!figure) return "";
  const description = english ? figure.en : figure.zh;
  const action = english ? `Enlarge the diagram for ${title}` : `放大《${title}》的示意图`;
  return `<div class="paper-media">
    <button type="button" class="paper-zoom" data-paper-zoom data-figure-title="${h(title)}" data-figure-description="${h(description)}" aria-label="${h(action)}" aria-haspopup="dialog" aria-controls="paper-figure-dialog" disabled>
      <span class="paper-figure paper-figure-${figure.variant}" aria-hidden="true">${figure.draw()}</span>
      <span class="paper-zoom-icon" aria-hidden="true">⤢</span>
    </button>
  </div>`;
}

export function figureDialog(english = false) {
  const close = english ? "Close diagram" : "关闭示意图";
  return `<dialog class="paper-figure-dialog" id="paper-figure-dialog" aria-labelledby="paper-figure-title" aria-describedby="paper-figure-description">
    <header class="paper-figure-dialog-heading"><h2 id="paper-figure-title"></h2><button type="button" data-paper-zoom-close aria-label="${close}" title="${close}" autofocus>×</button></header>
    <div class="paper-figure-view" data-paper-figure-view></div>
    <p id="paper-figure-description"></p>
  </dialog>`;
}
