/* The shared OpenSmash / SSBU Arena account, and the mastery points it holds.
   This site is a public OAuth client of the accounts service: authorization code + PKCE (S256), no secret, no library. The
   player signs in on account.opensmashultimate.com and comes back to auth/callback/ with a one-time code, which is exchanged
   for this site's own session. The session (localStorage "osu_account") = { access, exp (ms), refresh, sub, profile }; a
   sign-in on its way (sessionStorage "osu_account_pending") is used once. Refresh tokens work once: one refresh at a time,
   over every tab (Web Locks). */
import { ACCOUNT, SITE_URL } from "./config";

const KEY = "osu_account", PENDING = "osu_account_pending", CHANGED = "osu-account";
const TOKEN = ACCOUNT.project + "/auth/v1/oauth/token", RPC = ACCOUNT.project + "/rest/v1/rpc/";
const SKEW_MS = 60000, PENDING_MAX_MS = 10 * 60 * 1000;
export const MANAGE_URL = ACCOUNT.central + "/account";

export type Profile = { id: string; username: string; tag: number | string | null; elo?: number; created_at?: string };
export type Session = { access: string; exp: number; refresh: string; sub: string; profile: Profile | null };
type Area = "localStorage" | "sessionStorage";

const read = (area: Area, k: string) => { try { return window[area].getItem(k); } catch { return null; } };
const write = (area: Area, k: string, v: string) => { try { window[area].setItem(k, v); return true; } catch { return false; } };
const drop = (area: Area, k: string) => { try { window[area].removeItem(k); } catch { /* blocked */ } };
const changed = () => window.dispatchEvent(new Event(CHANGED));

/* (the same object as long as the stored text is the same: React compares them) */
let rawWas: string | null = null, sessionWas: Session | null = null;
export function session(): Session | null {
  const raw = read("localStorage", KEY);
  if (raw === rawWas) return sessionWas;
  let s: Session | null = null;
  try {
    const v = raw ? JSON.parse(raw) : null;
    if (v && typeof v === "object" && v.refresh && v.sub) s = v;
  } catch { /* spoiled */ }
  if (raw && !s) { drop("localStorage", KEY); rawWas = null; } else rawWas = raw;
  return (sessionWas = s);
}
export function onSession(tell: () => void) {
  const other = (e: StorageEvent) => { if (e.key === KEY || e.key === null) tell(); };
  window.addEventListener(CHANGED, tell);
  window.addEventListener("storage", other);
  return () => { window.removeEventListener(CHANGED, tell); window.removeEventListener("storage", other); };
}
const save = (s: Session) => write("localStorage", KEY, JSON.stringify(s));
const valid = (s: Session | null) => !!(s && s.access && s.exp > Date.now() + SKEW_MS);
const end = () => { drop("localStorage", KEY); changed(); };

export function signOut() { drop("sessionStorage", PENDING); end(); }

export function displayName(p: Profile | null | undefined) {
  if (!p?.username) return "";
  const tag = p.tag == null || p.tag === "" ? "" : String(p.tag).padStart(4, "0");
  return p.username + (tag ? "#" + tag : "");
}

/* ---- signing in ---- */
const b64url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const random = () => b64url(crypto.getRandomValues(new Uint8Array(32)));
/** where to go after a sign-in: only a plain path inside this site */
export const cleanNext = (v: unknown) => (typeof v === "string" && v.length <= 100 && /^[A-Za-z0-9][A-Za-z0-9_\-/.]*$/.test(v) && !v.includes("..") && !v.includes("//") ? v : "");
const isLocal = () => location.hostname === "localhost" || location.hostname === "127.0.0.1";
const redirectUri = () => (isLocal() ? location.origin + "/" : SITE_URL) + "auth/callback/";
/** If the visitor is on www.<site>, return the apex URL so sign-in storage and the OAuth callback share one origin. */
export function apexRedirectUrl(): string | null {
  const host = new URL(SITE_URL).hostname;
  if (location.hostname !== "www." + host) return null;
  const path = (location.pathname || "/").replace(/^\//, "");
  return SITE_URL + path + (location.search || "") + (location.hash || "");
}

export async function startSignIn(next: string) {
  const apex = apexRedirectUrl();
  if (apex) { location.href = apex; return; }
  if (!globalThis.crypto?.subtle) throw new Error("This browser cannot sign in (Web Crypto is missing).");
  const verifier = random(), state = random();
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  if (!write("sessionStorage", PENDING, JSON.stringify({ verifier, state, next: cleanNext(next), at: Date.now() })))
    throw new Error("This browser blocks the storage the sign-in needs. Allow site data for this page and try again.");
  location.href = ACCOUNT.project + "/auth/v1/oauth/authorize?" + new URLSearchParams({
    response_type: "code", client_id: ACCOUNT.clientId, redirect_uri: redirectUri(), scope: "email",
    state, code_challenge: b64url(new Uint8Array(hash)), code_challenge_method: "S256",
  });
}
/** the accounts site's sign-up, which then comes back here and signs in by itself */
export const signUpUrl = ACCOUNT.central + "/signup?return_to=" + encodeURIComponent(SITE_URL + "account/?signin=1");

async function postToken(params: Record<string, string>) {
  const r = await fetch(TOKEN, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", apikey: ACCOUNT.publishableKey }, body: new URLSearchParams(params).toString() });
  const j = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, j: (j ?? {}) as { access_token?: string; refresh_token?: string; expires_in?: number; error?: string } };
}
function subOf(jwt: string) {
  try {
    const sub = JSON.parse(atob(jwt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).sub;
    return typeof sub === "string" && sub ? sub : null;
  } catch { return null; }
}
const expiry = (s?: number) => Date.now() + (Number(s) || 3600) * 1000;

export type SignInEnd = { ok: true; next: string } | { ok: false; reason: "cancelled" | "not-yours" | "failed" };
export async function finishSignIn(search: string): Promise<SignInEnd> {
  const raw = read("sessionStorage", PENDING);
  drop("sessionStorage", PENDING);   // (one use, whatever comes next)
  let pending: { verifier?: unknown; state?: unknown; next?: unknown; at?: unknown } | null = null;
  try { pending = raw ? JSON.parse(raw) : null; } catch { /* spoiled */ }
  const q = new URLSearchParams(search), state = q.get("state"), code = q.get("code"), error = q.get("error");
  if (!pending || typeof pending.verifier !== "string" || typeof pending.at !== "number" || !(Date.now() - pending.at <= PENDING_MAX_MS) || !state || state !== pending.state)
    return { ok: false, reason: "not-yours" };
  if (error) return { ok: false, reason: error === "access_denied" ? "cancelled" : "failed" };
  if (!code) return { ok: false, reason: "failed" };
  try {
    const { ok, j } = await postToken({ grant_type: "authorization_code", code, client_id: ACCOUNT.clientId, redirect_uri: redirectUri(), code_verifier: pending.verifier });
    const sub = ok && j.access_token && j.refresh_token ? subOf(j.access_token) : null;
    if (!sub || !save({ access: j.access_token!, exp: expiry(j.expires_in), refresh: j.refresh_token!, sub, profile: null })) return { ok: false, reason: "failed" };
    changed();
    return { ok: true, next: cleanNext(pending.next) };
  } catch { return { ok: false, reason: "failed" }; }
}

/* ---- the session's own requests ---- */
/** signed out for good (the service refused the refresh token), and not only out of reach */
class SignedOut extends Error {}
let refreshing: Promise<Session> | null = null;
function refresh() {
  const run = async () => {
    const s = session();
    if (!s) throw new SignedOut("signed out");
    if (valid(s)) return s;   // (another tab did it while this one waited)
    const { ok, status, j } = await postToken({ grant_type: "refresh_token", refresh_token: s.refresh, client_id: ACCOUNT.clientId });
    if (ok && j.access_token && j.refresh_token) {
      const fresh = { ...s, access: j.access_token, exp: expiry(j.expires_in), refresh: j.refresh_token };
      save(fresh);
      return fresh;
    }
    const why = `The session could not be refreshed (${j.error || status}).`;
    if (status === 400 || status === 401) { end(); throw new SignedOut(why); }
    throw new Error(why);
  };
  return (refreshing ??= (navigator.locks ? navigator.locks.request("osu-account-refresh", run) as Promise<Session> : run()).finally(() => { refreshing = null; }));
}
/** a request as the signed-in player; null when signed out. After a 401 one refresh and one more try, then the session ends. */
async function authed(url: string, json?: object): Promise<Response | null> {
  const once = (access: string) => fetch(url, {
    headers: { apikey: ACCOUNT.publishableKey, Authorization: "Bearer " + access, ...(json ? { "Content-Type": "application/json" } : {}) },
    ...(json ? { method: "POST", body: JSON.stringify(json) } : {}),
  });
  try {
    let s = session();
    if (!s) return null;
    if (!valid(s)) s = await refresh();
    let r = await once(s.access);
    if (r.status !== 401) return r;
    const now = session();
    if (now) save({ ...now, exp: 0 });
    r = await once((await refresh()).access);
    if (r.status !== 401) return r;
    end();
    return null;
  } catch (e) {
    if (e instanceof SignedOut) return null;
    throw e;
  }
}

export async function fetchProfile(): Promise<Profile | null> {
  const was = session();
  if (!was) return null;
  const r = await authed(`${ACCOUNT.project}/rest/v1/profiles?select=id,username,tag,elo,created_at&id=eq.${encodeURIComponent(was.sub)}`);
  if (!r) return null;
  if (!r.ok) throw new Error(`The account service answered HTTP ${r.status}.`);
  const rows = await r.json(), p = Array.isArray(rows) ? rows[0] : null;
  if (!p) throw new Error("Your profile was not found.");
  const s = session();
  if (!s) return null;   // (signed out meanwhile)
  const profile: Profile = { id: p.id, username: p.username, tag: p.tag, elo: p.elo, created_at: p.created_at };
  save({ ...s, profile });
  changed();
  return profile;
}

/* ---- mastery points (GMP): every region and SSBU Arena summed, one place for both sites ---- */
export class NotThere extends Error {}
const whole = (v: unknown) => { const x = Number(v); return v !== null && v !== "" && typeof v !== "boolean" && isFinite(x) && x >= 0 ? Math.floor(x) : 0; };
export const wholeOrNull = (v: unknown) => (v == null || v === "" ? null : whole(v));
const fighterIn = (v: unknown) => (typeof v === "string" && /^[A-Za-z0-9_ .&/'\u00e9-]{1,40}$/.test(v) ? v : null);
async function rows(r: Response, list = true): Promise<Record<string, unknown>[]> {
  if (r.status === 404) throw new NotThere("Mastery points are not available yet.");
  if (!r.ok) throw new Error(`The account service answered HTTP ${r.status}.`);
  const d = await r.json();
  if (list && !Array.isArray(d)) throw new Error("The account service sent an unexpected answer.");
  return (Array.isArray(d) ? d : [d]).filter((x) => x && typeof x === "object");
}

/** something of the account service's that everybody may read, as rows: a function (with `body`) or a table */
export const publicRows = (what: string, body?: object) => fetch(ACCOUNT.project + "/rest/v1/" + what, {
  headers: { apikey: ACCOUNT.publishableKey, ...(body ? { "Content-Type": "application/json" } : {}) }, ...(body ? { method: "POST", body: JSON.stringify(body) } : {}),
}).then((r) => rows(r));

export type BoardRow = { pos: number; id: string; name: string | null; tag: number | null; main: string | null; total: number };
/** the public list, for everybody: `limit` rows from `offset`, of one fighter or (null) of all */
export async function masteryBoard(fighter: string | null, limit: number, offset: number): Promise<{ rows: BoardRow[]; count: number | null }> {
  const got = (await publicRows("rpc/opensmash_mastery_board", { p_fighter: fighter && /^[a-z0-9_]{1,32}$/.test(fighter) ? fighter : null, p_limit: limit, p_offset: offset })).filter((x) => typeof x.id === "string" && /^[0-9a-f]{16}$/.test(x.id) && whole(x.pos) > 0);
  return {
    count: got.length ? wholeOrNull(got[0].total_count) : null,
    rows: got.map((x) => ({
      pos: whole(x.pos), id: x.id as string, name: typeof x.name === "string" && x.name.trim() ? x.name.trim().slice(0, 64) : null,
      tag: wholeOrNull(x.tag), main: fighterIn(x.main_fighter), total: whole(x.total),
    })),
  };
}

export type MyRow = { fighter: string; points: number; veteran: number; total: number; games: number; opensmash: number | null; arena: number | null };
export async function myMastery(): Promise<MyRow[] | null> {
  const r = await authed(RPC + "my_opensmash_mastery", {});
  if (!r) return null;
  return (await rows(r)).filter((x) => fighterIn(x.fighter)).map((x) => {
    const points = whole(x.points), veteran = whole(x.veteran);
    return { fighter: x.fighter as string, points, veteran, total: x.total == null ? points + veteran : whole(x.total), games: whole(x.games), opensmash: wholeOrNull(x.points_opensmash), arena: wholeOrNull(x.points_arena) };
  }).sort((a, b) => b.total - a.total || a.fighter.localeCompare(b.fighter));
}
export type MyRank = { pos: number; id: string | null; total: number; of: number | null; main: string | null };
export async function myRank(): Promise<MyRank | null> {
  const r = await authed(RPC + "my_opensmash_mastery_rank", {});
  const x = r ? (await rows(r, false))[0] : null;
  if (!x || !(whole(x.pos) > 0)) return null;
  return { pos: whole(x.pos), id: typeof x.id === "string" ? x.id : null, total: whole(x.total), of: wholeOrNull(x.total_count), main: fighterIn(x.main_fighter) };
}
