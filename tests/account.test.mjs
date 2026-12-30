/* The sign-in and the points, against a made-up accounts service: nothing leaves the computer. */
import { registerHooks } from "node:module";
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";

registerHooks({ resolve: (name, context, next) => next(/^\.\.?\//.test(name) && !/\.\w+$/.test(name) ? name + ".ts" : name, context) });
const box = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, String(v)), removeItem: (k) => void m.delete(k), clear: () => m.clear() }; };
const window = Object.assign(new EventTarget(), { localStorage: box(), sessionStorage: box() });
const location = { hostname: "opensmashultimate.com", origin: "https://opensmashultimate.com", href: "" };
Object.assign(globalThis, { window, location });
const A = await import("../lib/account.ts");

const jwt = (sub) => "x." + Buffer.from(JSON.stringify({ sub })).toString("base64url") + ".y";
let asked, answer;
globalThis.fetch = async (url, o = {}) => {
  asked.push({ url: String(url), ...o });
  const [status, body] = answer(String(url), o);
  return new Response(JSON.stringify(body), { status });
};
const stored = () => JSON.parse(window.localStorage.getItem("osu_account"));
const put = (s) => window.localStorage.setItem("osu_account", JSON.stringify({ access: jwt("me"), exp: Date.now() + 3e6, refresh: "r1", sub: "me", profile: null, ...s }));
beforeEach(() => { asked = []; answer = () => [500, {}]; window.localStorage.clear(); window.sessionStorage.clear(); location.href = ""; });

test("the sign-in asks with PKCE, comes back once, and goes where it was going", async () => {
  await A.startSignIn("account/");
  const u = new URL(location.href), q = u.searchParams;
  assert.equal(q.get("redirect_uri"), "https://opensmashultimate.com/auth/callback/");
  assert.equal(q.get("code_challenge_method"), "S256");
  const verifier = JSON.parse(window.sessionStorage.getItem("osu_account_pending")).verifier;
  assert.equal(q.get("code_challenge"), Buffer.from(await crypto.subtle.digest("SHA-256", Buffer.from(verifier))).toString("base64url"));
  answer = () => [200, { access_token: jwt("me"), refresh_token: "r1", expires_in: 3600 }];
  const back = "?code=abc&state=" + q.get("state");
  assert.deepEqual(await A.finishSignIn(back), { ok: true, next: "account/" });
  assert.equal(new URLSearchParams(asked[0].body).get("code_verifier"), verifier);
  assert.equal(stored().sub, "me");
  assert.deepEqual(await A.finishSignIn(back), { ok: false, reason: "not-yours" });
  assert.equal(asked.length, 1);
});
test("a wrong state, a refusal and an old sign-in are not accepted", async () => {
  await A.startSignIn(""); assert.equal((await A.finishSignIn("?code=a&state=other")).reason, "not-yours");
  await A.startSignIn(""); assert.equal((await A.finishSignIn("?error=access_denied&state=" + new URL(location.href).searchParams.get("state"))).reason, "cancelled");
  await A.startSignIn(""); assert.equal((await A.finishSignIn("?code=a&state=" + new URL(location.href).searchParams.get("state"))).reason, "failed");
  window.sessionStorage.setItem("osu_account_pending", JSON.stringify({ verifier: "v", state: "s", next: "", at: Date.now() - 11 * 60000 }));
  assert.equal((await A.finishSignIn("?code=a&state=s")).reason, "not-yours");
  assert.equal(window.localStorage.getItem("osu_account"), null);
});
test("after the sign-in only a page of this site opens", () => {
  for (const bad of ["//evil.example", "https://evil.example", "/x", "../x", "a//b", "javascript:1", "a?b", 5, null]) assert.equal(A.cleanNext(bad), "");
  assert.equal(A.cleanNext("leaderboard/"), "leaderboard/");
});
test("an old session is refreshed once for several requests", async () => {
  put({ exp: 0 });
  answer = (url) => (url.includes("/oauth/token") ? [200, { access_token: jwt("me"), refresh_token: "r2", expires_in: 3600 }] : [200, []]);
  await Promise.all([A.myMastery(), A.myRank()]);
  assert.equal(asked.filter((a) => a.url.includes("/oauth/token")).length, 1);
  assert.equal(stored().refresh, "r2");
});
test("a refused session ends; a service out of reach does not end it", async () => {
  put({ exp: 0 }); answer = () => [503, {}];
  await assert.rejects(A.myMastery()); assert.ok(A.session());
  answer = () => [400, { error: "invalid_grant" }];
  assert.equal(await A.myMastery(), null); assert.equal(A.session(), null);
});
test("spoiled answers of the board are left out, and a missing board is said so", async () => {
  answer = () => [200, [{ id: "0123456789abcdef", pos: 1, name: " Ann ", tag: 7, main_fighter: "mario", total: "12.9", total_count: 3 }, { id: "<b>", pos: 2 }, null]];
  assert.deepEqual(await A.masteryBoard("mario'--", 10, 0), { count: 3, rows: [{ pos: 1, id: "0123456789abcdef", name: "Ann", tag: 7, main: "mario", total: 12 }] });
  assert.equal(JSON.parse(asked[0].body).p_fighter, null);
  answer = () => [404, {}]; await assert.rejects(A.masteryBoard(null, 10, 0), A.NotThere);
});
test("www redirects to the apex domain before sign-in starts", async () => {
  const prev = { hostname: location.hostname, origin: location.origin, pathname: location.pathname, search: location.search, hash: location.hash };
  Object.assign(location, { hostname: "www.opensmashultimate.com", origin: "https://www.opensmashultimate.com", pathname: "/account/", search: "?signin=1", hash: "" });
  try {
    assert.equal(A.apexRedirectUrl(), "https://opensmashultimate.com/account/?signin=1");
    await A.startSignIn("account/");
    assert.equal(location.href, "https://opensmashultimate.com/account/?signin=1");
    assert.equal(window.sessionStorage.getItem("osu_account_pending"), null);
    assert.equal(asked.length, 0);
  } finally {
    Object.assign(location, prev);
  }
});
test("expired code fails cleanly and signOut clears the session", async () => {
  await A.startSignIn("account/");
  const st = new URL(location.href).searchParams.get("state");
  answer = () => [400, { error: "invalid_grant" }];
  assert.deepEqual(await A.finishSignIn("?code=expired&state=" + st), { ok: false, reason: "failed" });
  assert.equal(window.localStorage.getItem("osu_account"), null);
  put({ exp: Date.now() + 3e6 });
  assert.ok(A.session());
  A.signOut();
  assert.equal(A.session(), null);
  assert.equal(window.sessionStorage.getItem("osu_account_pending"), null);
});
test("a name is shown with its four-figure tag", () => assert.equal(A.displayName({ id: "x", username: "Ann", tag: 7 }), "Ann#0007"));
