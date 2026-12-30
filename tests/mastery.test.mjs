/* How often the leaderboard asks the database, against a made-up one. */
import { registerHooks } from "node:module";
import { beforeEach, mock, test } from "node:test";
import assert from "node:assert/strict";

registerHooks({ resolve: (name, context, next) => next(/^\.\.?\//.test(name) && !/\.\w+$/.test(name) ? name + ".ts" : name, context) });
let store, asked, down;
globalThis.window = Object.assign(new EventTarget(), { sessionStorage: { get length() { return store.size; }, key: (i) => [...store.keys()][i] ?? null, getItem: (k) => store.get(k) ?? null, setItem: (k, v) => void store.set(k, String(v)), removeItem: (k) => void store.delete(k) } });
globalThis.fetch = async (url, o) => {
  if (down) throw new Error("down");
  const q = JSON.parse(o.body); asked.push(q);
  return new Response(JSON.stringify(Array.from({ length: Math.max(0, Math.min(q.p_limit, 230 - q.p_offset)) }, (_, i) => ({ pos: q.p_offset + i + 1, id: "0123456789abcdef", name: "Ann", tag: 7, main_fighter: "fox", total: 9, total_count: 230 }))));
};
const { masteryBlock, kept } = await import("../lib/mastery.ts");
mock.timers.enable({ apis: ["Date"], now: 1e12 });
beforeEach(() => { store = new Map([["other", "stays"]]); asked = []; down = false; });

test("a hundred rows from a multiple of a hundred, once, however many ask", async () => {
  const [a, b] = await Promise.all([masteryBlock("", 0), masteryBlock("", 0)]); await masteryBlock("", 0); await masteryBlock("", 2); await masteryBlock("fox", 0);
  assert.deepEqual(asked, [{ p_fighter: null, p_limit: 100, p_offset: 0 }, { p_fighter: null, p_limit: 100, p_offset: 200 }, { p_fighter: "fox", p_limit: 100, p_offset: 0 }]);
  assert.equal(a, b); assert.equal(kept("", 2).rows.length, 30); assert.equal(kept("", 0).count, 230);
});
test("after five minutes it asks again, and the old copies go", async () => {
  await masteryBlock("", 0); await masteryBlock("", 1); mock.timers.tick(299999); await masteryBlock("", 0); assert.equal(asked.length, 2);
  mock.timers.tick(1); await masteryBlock("", 0); assert.equal(asked.length, 3); assert.deepEqual([...store.keys()], ["other", "osu_gmp::0"]);
});
test("a failure is not kept; a spoiled or full storage does no harm", async () => {
  down = true; await assert.rejects(masteryBlock("", 0)); down = false; assert.equal((await masteryBlock("", 0)).rows.length, 100);
  store.set("osu_gmp::0", "{oops"); assert.equal(kept("", 0), null); await masteryBlock("", 0); assert.equal(asked.length, 2);
  const set = window.sessionStorage.setItem; window.sessionStorage.setItem = () => { throw new Error("full"); }; assert.equal((await masteryBlock("", 1)).rows.length, 100); window.sessionStorage.setItem = set;
});
