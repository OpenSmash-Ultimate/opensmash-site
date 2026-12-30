/* The mastery leaderboard as this site reads it: always a hundred rows from a multiple of a hundred, so that everybody asks
   the same few questions and the database can answer from the copy it keeps for five minutes. What this tab has read stays in
   it for five minutes too (sessionStorage), for the home and the leaderboard alike: going back or opening again asks nothing. */
import { masteryBoard, type BoardRow } from "./account";

export const BLOCK = 100;
const KEEP_MS = 5 * 60000, KEY = "osu_gmp:";
export type Block = { rows: BoardRow[]; count: number | null };
const coming = new Map<string, Promise<Block>>();
const nameOf = (fighter: string, block: number) => `${KEY}${fighter}:${block}`;

function read(key: string): Block | null {
  try {
    const v = JSON.parse(window.sessionStorage.getItem(key) ?? "null"), age = Date.now() - v?.at;
    return age >= 0 && age < KEEP_MS && Array.isArray(v.rows) ? { rows: v.rows, count: v.count } : null;
  } catch { return null; }
}
function keep(key: string, b: Block) {
  try {
    const s = window.sessionStorage;
    for (const k of Array.from({ length: s.length }, (_, i) => s.key(i)!)) if (k.startsWith(KEY) && !read(k)) s.removeItem(k);
    s.setItem(key, JSON.stringify({ at: Date.now(), ...b }));
  } catch { /* no room, or blocked: it is asked for again */ }
}

/** the rows that are here already, if they are not older than five minutes */
export const kept = (fighter: string, block: number) => read(nameOf(fighter, block));
/** true while these rows are on their way */
export const onTheWay = (fighter: string, block: number) => coming.has(nameOf(fighter, block));
/** a block of the list of a fighter, or ("") of all: from this tab's copy, or with one request however many ask for it */
export function masteryBlock(fighter: string, block: number): Promise<Block> {
  const key = nameOf(fighter, block), here = read(key);
  if (here) return Promise.resolve(here);
  let ask = coming.get(key);
  if (!ask) {
    ask = masteryBoard(fighter || null, BLOCK, block * BLOCK).then((b) => { keep(key, b); return b; }).finally(() => coming.delete(key));
    coming.set(key, ask);
  }
  return ask;
}
