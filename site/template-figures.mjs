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

function learning() {
  const inputs = [[18, 23], [18, 50], [18, 77]];
  const model = [49, 50];
  const decision = [81, 50];
  return inputs.map((input) => line(input, model)).join("")
    + line(model, decision, "paper-line-arrow")
    + inputs.map((input) => point(input)).join("")
    + point(model, "f") + point(decision, "x");
}

function coverage() {
  const facilities = [[36, 52], [65, 44]];
  const demand = [[16, 31], [25, 72], [45, 35], [49, 72], [76, 24], [82, 62]];
  return facilities.map(([x, y]) => `<span class="paper-coverage" style="${position(x, y)}"></span>`).join("")
    + demand.map((node) => `<span class="paper-demand" style="${position(...node)}"></span>`).join("")
    + facilities.map((node) => point(node, "F")).join("");
}

function competition() {
  const upper = [[26, 29], [49, 29], [75, 29]];
  const lower = [[26, 71], [57, 71], [75, 71]];
  return line(upper[1], lower[1], "paper-line-alternate")
    + [upper, lower].map((lane) => line(lane[0], lane[2], "paper-line-arrow")
    + lane.map((node, index) => point(node, String(index + 1))).join("")).join("")
    + label([13, 29], "A") + label([13, 71], "B");
}

const figures = {
  "machine-learning-for-combinatorial-optimization": {
    draw: learning,
    variant: "learning",
    zh: "示意图。实例和搜索状态的特征进入学习模块 f，其输出用于指导优化决策 x。",
    en: "Schematic. Features of an instance or search state enter model f, whose output guides decision x.",
  },
  "deep-learning-geospatial-optimization": {
    draw: coverage,
    variant: "coverage",
    zh: "选址示意图。两个设施及其覆盖范围与若干需求点一起标出。",
    en: "Facility location schematic showing two facilities, their coverage areas, and demand points.",
  },
  "nash-competitive-project-scheduling": {
    draw: competition,
    variant: "competition",
    zh: "竞争调度示意图。两家公司分别安排相同活动，虚线表示可比较同一活动的完成时间。",
    en: "Competitive scheduling schematic. Two firms schedule the same activities, and the dashed line marks a comparison of completion times.",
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
