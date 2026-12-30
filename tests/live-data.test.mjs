/* The job that writes the counts (.github/workflows/live-data.yml), without the network. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { buildStatus, isArchive, worthWriting } from "../scripts/live-data.mjs";

test("counts are summed, a silent region is down, two lobbies of one region are one", () => {
  const s = buildStatus([["eu", { online: 4, rooms: 1, matches: { total: 10, today: 2, by_mode: { room: 10 } }, players: ["Ann"] }], ["na-east", null], ["sa", { online: 2, rooms: "x" }], ["eu", { online: 40 }]], "t");
  assert.equal(s.online, 46); assert.equal(s.regions.eu.online, 44); assert.deepEqual(s.regions["na-east"], { up: false });
  assert.deepEqual(s.matches, { total: 10, today: 2, by_mode: { quickplay: 0, arena: 0, room: 10 } });
  assert.ok(!JSON.stringify(s).includes("Ann"));
  assert.deepEqual(buildStatus([["eu", null]], "t"), { updated: "t", up: false });
});
test("unchanged counts are written again only after ten minutes", () => {
  const a = { updated: "2026-01-01T00:00:00Z", online: 1 };
  assert.ok(!worthWriting(a, { ...a, updated: "2026-01-01T00:05:00Z" })); assert.ok(worthWriting(a, { ...a, updated: "2026-01-01T00:10:00Z" }));
  assert.ok(worthWriting(a, { ...a, online: 2 })); assert.ok(worthWriting(null, a));
});
test("only a frozen GSP list is copied", () => { assert.ok(isArchive({ players: [{}], fighters: {}, frozen: "x" })); assert.ok(!isArchive({ players: [], fighters: {}, frozen: "x" })); assert.ok(!isArchive(null)); });
test("the job is off by itself, and no list of players is in the repository", () => {
  assert.match(readFileSync(new URL("../.github/workflows/live-data.yml", import.meta.url), "utf8"), /if: vars\.LIVE_DATA == 'on'/);
  const files = execFileSync("git", ["ls-files"], { cwd: new URL("..", import.meta.url), encoding: "utf8" });
  assert.doesNotMatch(files, /gsp_archive|mastery.*\.json|leaderboard\.json|status\.json/);
});
