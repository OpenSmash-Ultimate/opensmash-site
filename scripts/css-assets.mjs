/* Writes app/assets.css: the two Latin fonts and the drawn grounds of the pages, inside the style sheet, so that neither
   costs a request. Run it after a change here or in fonts/:  node scripts/css-assets.mjs */
import { readFileSync, writeFileSync } from "node:fs";

const LATIN = "U+0020-007E,U+00A0-017F,U+0192,U+02C6,U+02DA,U+02DC,U+2010-2015,U+2018-2026,U+2030,U+2039,U+203A,U+20AC,U+2122,U+2190-2193,U+2212";
const MORE = "U+0180-0191,U+0193-02C5,U+0300-052F,U+1E00-1EFF,U+20AB";
const face = (weight, src, range) => `@font-face{font-family:"M PLUS 1p";font-weight:${weight};font-display:swap;src:url(${src}) format("woff2");unicode-range:${range}}`;
const inline = (file, type) => `data:${type};base64,` + readFileSync(new URL("../" + file, import.meta.url)).toString("base64");
const svg = (s) => `url("data:image/svg+xml,${s.replace(/"/g, "'").replace(/[<>#%]/g, (c) => "%" + c.charCodeAt(0).toString(16))}")`;

// Shafts of light and shade over a colour, after the launcher's PaintField (PlayScenes.cs): long thin splinters, bright at one
// side and gone at the other. White and black only, so that one drawing serves every page's colour.
function shafts() {
  let seed = 7;
  const rnd = (a, b) => { seed = (seed * 16807) % 2147483647; return a + ((b - a) * seed) / 2147483647; };
  const W = 1600, H = 900, d = Math.hypot(W, H), r = Math.round;
  const grads = [["a", "fff", 0, 0, 1, 0], ["b", "fff", 0, 0, 0, 1], ["c", "000", 1, 0, 0, 0], ["d", "000", 0, 1, 0, 0]]
    .map(([id, c, x1, y1, x2, y2]) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop stop-color="#${c}"/><stop offset="1" stop-color="#${c}" stop-opacity="0"/></linearGradient>`).join("");
  let out = "";
  for (let i = 0; i < 22; i++) {
    const x = rnd(-0.1, 1.1) * W, y = rnd(-0.1, 1.1) * H, a = rnd(0, 6.28), len = d * rnd(0.25, 0.8), wide = len * rnd(0.08, 0.3), dx = Math.cos(a), dy = Math.sin(a), dark = i % 3 === 0;
    out += `<path fill="url(#${(dark ? "cd" : "ab")[i % 2]})" opacity="${(dark ? rnd(0.12, 0.3) : rnd(0.07, 0.2)).toFixed(2)}" d="M${r(x)} ${r(y)}L${r(x + dx * len)} ${r(y + dy * len)}L${r(x + dx * len * 0.45 - dy * wide)} ${r(y + dy * len * 0.45 + dx * wide)}Z"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><defs>${grads}</defs>${out}</svg>`;
}
// The News page's dots, growing to the right (NewsArtwork.cs). Tiles downwards.
function newsDots() {
  const step = 12, cols = 40;
  let out = "";
  for (let i = 0; i < cols; i++) {
    const r = (5.4 * Math.min(1, (i + 1) / (cols * 0.7))).toFixed(1), x = i * step + step / 2;
    out += i % 2 ? `<circle cx="${x}" cy="0" r="${r}"/><circle cx="${x}" cy="${step * 2}" r="${r}"/>` : `<circle cx="${x}" cy="${step}" r="${r}"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${cols * step}" height="${step * 2}" fill="#5a5a5a">${out}</svg>`;
}

const css = `/* Made by scripts/css-assets.mjs: do not edit. Fonts: M PLUS 1p, SIL Open Font License 1.1 (fonts/MPLUS1p-OFL.txt). */
${face(500, inline("fonts/mplus1p-medium.woff2", "font/woff2"), LATIN)}
${face(900, inline("fonts/mplus1p-black.woff2", "font/woff2"), LATIN)}
${face(500, "../fonts/mplus1p-medium-ext.woff2", MORE)}
${face(900, "../fonts/mplus1p-black-ext.woff2", MORE)}
:root{--shafts:${svg(shafts())};--news-dots:${svg(newsDots())}}
`;
writeFileSync(new URL("../app/assets.css", import.meta.url), css);
console.log("app/assets.css", css.length, "bytes");
