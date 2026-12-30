/* Writes what the site reads and the lobbies cannot give it themselves (they speak plain HTTP, an HTTPS page may not read
   that): status.json, the counts of the three regions. Counts only: no player is in it.
     node scripts/live-data.mjs <folder>              the counts
     node scripts/live-data.mjs <folder> --archive    also gsp_archive.json, once, from GSP_ARCHIVE_FROM (it holds players'
                                                      names and Discord pictures: only for the `data` branch, never for main)
   Run by .github/workflows/live-data.yml through scripts/live-data.sh. After Denkishi's leaderboard.py (GPL-3.0). */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LOBBIES = [
  ["eu", "http://eu.lobby.opensmashultimate.com:39421/status.json"],
  ["na-east", "http://na.lobby.opensmashultimate.com:39421/status.json"],
  ["sa", "http://sa.lobby.opensmashultimate.com:39421/status.json"],
  ["eu", "https://opensmash-lobby.duckdns.org/status.json"],   // (where the 0.4 games still play: added to Europe)
];
const KEYS = ["online", "rooms", "arenas", "open_rooms", "playing"], MODES = ["quickplay", "arena", "room"];
const HEARTBEAT_MS = 600000;   // (unchanged counts are written again after this long, so that the page shows a fresh age)

const isObject = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const whole = (v) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.floor(v) : null);
const sum = (list) => list.reduce((n, v) => n + (whole(v) ?? 0), 0);
function counts(docs) {
  const out = Object.fromEntries(KEYS.map((k) => [k, sum(docs.map((d) => d[k]))]));
  const played = docs.map((d) => d.matches).filter((m) => isObject(m) && whole(m.total) !== null);
  if (played.length) out.matches = { total: sum(played.map((m) => m.total)), today: sum(played.map((m) => m.today)), by_mode: Object.fromEntries(MODES.map((k) => [k, sum(played.map((m) => m.by_mode?.[k]))])) };
  return out;
}
/** answers: [region, the lobby's own document or null]; a region is up when one of its lobbies answers */
export function buildStatus(answers, updated) {
  const all = answers.filter(([, d]) => isObject(d));
  if (!all.length) return { updated, up: false };
  const regions = {};
  for (const id of [...new Set(answers.map(([r]) => r))].sort()) {
    const docs = all.filter(([r]) => r === id).map(([, d]) => d);
    regions[id] = docs.length ? { up: true, ...counts(docs) } : { up: false };
  }
  return { updated, up: true, ...counts(all.map(([, d]) => d)), regions };
}
export function worthWriting(was, now) {
  const bare = (d) => JSON.stringify({ ...d, updated: "" });
  return !was || bare(was) !== bare(now) || !(Date.parse(now.updated) - Date.parse(was.updated) < HEARTBEAT_MS);
}
export const isArchive = (d) => isObject(d) && Array.isArray(d.players) && d.players.length > 0 && isObject(d.fighters) && typeof d.frozen === "string";

async function getJson(url) {
  try {
    const r = await fetch(url, { headers: { "User-Agent": "opensmash-site" }, signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error("HTTP " + r.status);
    return await r.json();
  } catch (e) { console.log(`${url}: no answer (${e.name})`); return null; }
}
const read = (file) => { try { return JSON.parse(readFileSync(file, "utf8")); } catch { return null; } };
const write = (file, doc) => { writeFileSync(file + ".tmp", JSON.stringify(doc) + "\n"); renameSync(file + ".tmp", file); };

if (import.meta.main) {
  const dir = process.argv[2];
  if (!dir) { console.error("usage: node scripts/live-data.mjs <folder> [--archive]"); process.exit(2); }
  mkdirSync(dir, { recursive: true });
  const status = join(dir, "status.json"), archive = join(dir, "gsp_archive.json");
  const now = buildStatus(await Promise.all(LOBBIES.map(async ([region, url]) => [region, await getJson(url)])), new Date().toISOString().replace(/\.\d+/, ""));
  const changed = worthWriting(read(status), now);
  if (changed) write(status, now);
  console.log("status.json", changed ? "written" : "unchanged");
  if (process.argv.includes("--archive") && !existsSync(archive)) {
    const d = await getJson(process.env.GSP_ARCHIVE_FROM);
    if (isArchive(d)) { write(archive, d); console.log("gsp_archive.json copied:", d.players.length, "players"); } else console.log("gsp_archive.json: nothing good to copy, left out");
  }
}
