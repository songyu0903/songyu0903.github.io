import { readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import katex from "katex";
import { escapeHtml } from "./layout.mjs";

const require = createRequire(import.meta.url);
const dist = dirname(require.resolve("katex"));
const assetPath = "/assets/math";

export const mathStyle = `<link rel="stylesheet" href="${assetPath}/katex.min.css">`;

export function renderMath(source, displayMode = false) {
  return katex.renderToString(source, {
    displayMode,
    output: "htmlAndMathml",
    throwOnError: true,
    strict: "error",
    trust: false,
  });
}

function prose(text) {
  if (/(?<!\\)\$/u.test(text)) throw new Error(`Unmatched LaTeX delimiter: ${text}`);
  return escapeHtml(text.replaceAll("\\$", "$"));
}

export function renderParagraph(text) {
  const display = /^\s*\$\$([\s\S]+?)\$\$\s*$/u.exec(text);
  if (display) return `<div class="math-block">${renderMath(display[1].trim(), true)}</div>`;

  let parts = "";
  let cursor = 0;
  for (const match of text.matchAll(/(?<!\\)\$((?:\\.|[^\\$\r\n])+)\$/gu)) {
    parts += prose(text.slice(cursor, match.index)) + renderMath(match[1]);
    cursor = match.index + match[0].length;
  }
  return `<p>${parts}${prose(text.slice(cursor))}</p>`;
}

export function mathAssets() {
  const fonts = readdirSync(join(dist, "fonts")).filter((file) => /\.(?:woff2|woff|ttf)$/u.test(file));
  return new Map([
    [`${assetPath}/katex.min.css`, readFileSync(join(dist, "katex.min.css"), "utf8")],
    [`${assetPath}/LICENSE.txt`, readFileSync(join(dist, "..", "LICENSE"), "utf8")],
    ...fonts.map((file) => [`${assetPath}/fonts/${file}`, readFileSync(join(dist, "fonts", file))]),
  ]);
}
