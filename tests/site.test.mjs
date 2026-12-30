/* The built site (run `npm run build` first): pages, links, titles, downloads, and nothing that should not be there. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";

const OUT = new URL("../out/", import.meta.url), text = (p) => readFileSync(new URL(p, OUT), "utf8");
const PAGES = { "": 1, "gmpleaderboard/": 1, "competitive/": 1, "changelog/": 1, "privacy/": 1, "terms/": 1, "account/": 0, "leaderboard/gsp/": 0, "auth/callback/": 0 };
const html = Object.fromEntries(Object.keys(PAGES).map((p) => [p, text(p + "index.html")]));
html["404"] = text("404.html");
const moved = text("leaderboard/index.html");
const ids = (h) => new Set([...h.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));

test("every link inside the site goes to a page and an anchor that exist", () => {
  for (const [page, h] of Object.entries(html)) for (const [, href] of h.matchAll(/<a [^>]*href="([^"]+)"/g)) {
    if (/^https:/.test(href)) continue;
    const [path, hash] = href.split("#"), file = path === "" ? page : path.replace(/^\//, "").replace(/\?.*/, "");
    assert.ok(file in html, `${page}: ${href}`);
    if (hash) assert.ok(ids(html[file]).has(hash), `${page}: ${href}`);
  }
});
test("the old site's anchors are still there", () => { for (const id of ["top", "online", "features", "install", "main"]) assert.ok(ids(html[""]).has(id), id); });
test("each page has one title, one description, one h1, and is offered to search engines or not", () => {
  const titles = new Set();
  for (const [page, h] of Object.entries(html)) {
    const title = h.match(/<title>([^<]+)</)[1];
    assert.ok(!titles.has(title), title); titles.add(title);
    assert.equal(h.match(/<h1/g)?.length, 1, page);
    assert.equal(/name="robots" content="noindex/.test(h), !PAGES[page], page);
    if (PAGES[page]) for (const part of ['name="description"', 'property="og:image"', 'name="twitter:card"', `rel="canonical" href="https://opensmashultimate.com/${page}"`]) assert.ok(h.includes(part), page + " " + part);
  }
  assert.deepEqual([...text("sitemap.xml").matchAll(/<loc>https:\/\/opensmashultimate\.com\/(.*?)<\/loc>/g)].map((m) => m[1]).sort(), Object.keys(PAGES).filter((p) => PAGES[p]).sort());
});
test("the leaderboard's old address leads to the new one and keeps what follows it", () => {
  assert.match(moved, /location\.replace\("\/gmpleaderboard\/"\+location\.search\+location\.hash\)/);
  assert.match(moved, /<a [^>]*href="\/gmpleaderboard\/"/); assert.ok(moved.includes('rel="canonical" href="https://opensmashultimate.com/gmpleaderboard/"'));
  for (const [page, h] of Object.entries(html)) assert.doesNotMatch(h, /href="\/leaderboard\/["?#]/, page);
});
test("downloads only point to the last stable release, and only for systems that are out", async () => {
  const { SYSTEMS } = await import("../lib/config.ts"), files = new Set([...html[""].matchAll(/href="([^"]+\/releases\/[^"]+)"/g)].map((m) => m[1]));
  assert.deepEqual([...files].sort(), SYSTEMS.filter((s) => s.ready).flatMap((s) => s.files.map((f) => f.url)).sort());
  for (const f of files) assert.match(f, /\/releases\/latest\/download\/OpenSmash[\w.-]+$/);
});
test("the page never says that a system is out while its download says not yet", async () => {
  const { SYSTEMS } = await import("../lib/config.ts"), words = html[""].replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ");
  const ready = (id) => SYSTEMS.find((s) => s.id === id).ready, soon = SYSTEMS.filter((s) => !s.ready).map((s) => s.name);
  assert.equal(/\bMetal\b/.test(words), ready("macos"));
  assert.equal(/Steam Deck friendly/.test(words), ready("linux"));
  assert.equal(/launcher for (Linux|macOS)|experimental/.test(words), ready("macos") || ready("linux"));
  if (soon.length) assert.ok(words.includes(soon.join(" and ") + ": not yet."));
  assert.equal((words.match(/Not yet/g) ?? []).length, soon.length);
});
test("few files: at most 3 scripts and 1 style sheet for a page, nothing preloaded but them", () => {
  for (const [page, h] of Object.entries(html)) {
    const js = new Set([...h.matchAll(/<script[^>]+src="([^"]+)"(?![^>]*nomodule)/gi)].filter((m) => !/nomodule/i.test(m[0])).map((m) => m[1]));
    assert.ok(js.size <= 3, page + " " + [...js]); assert.equal(h.match(/rel="stylesheet"/g).length, 1, page);
    assert.ok(!/rel="(prefetch|modulepreload)"/.test(h), page);
  }
});
test("changelog starts with the current version, has no pre-releases, and links to GitHub releases", async () => {
  const { CURRENT_VERSION, RELEASES_URL } = await import("../lib/config.ts");
  const { CHANGELOG } = await import("../lib/changelog.ts");
  assert.ok(CHANGELOG.length >= 2);
  assert.equal(CHANGELOG[0].version, CURRENT_VERSION, "CHANGELOG[0].version must match CURRENT_VERSION in lib/config.ts");
  const seen = new Set();
  for (const e of CHANGELOG) {
    assert.ok(!seen.has(e.version), `duplicate version ${e.version}`); seen.add(e.version);
    assert.doesNotMatch(e.version + " " + e.tag, /(alpha|beta|rc|pre|test)/i);
    assert.ok(e.date && e.highlights.length >= 2, e.version);
  }
  assert.ok(html["changelog/"].includes(`href="${RELEASES_URL}"`), "changelog links to all releases on GitHub");
  assert.ok(html[""].includes('href="/changelog/"'), "home links to /changelog/");
});
test("no key, home folder or e-mail in what is published", () => {
  const walk = (d) => readdirSync(new URL(d, OUT)).flatMap((n) => (statSync(new URL(d + n, OUT)).isDirectory() ? walk(d + n + "/") : [d + n]));
  for (const f of walk("")) if (/\.(html|js|css|txt|json|xml)$/.test(f)) assert.ok(!/\/Users\/|\/home\/|service_role|sb_secret|@gmail\./.test(text(f)), f);
  assert.ok(existsSync(new URL("og.png", OUT)) && existsSync(new URL("favicon.ico", OUT)));
});
