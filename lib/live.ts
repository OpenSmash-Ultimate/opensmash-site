/* The live counts and the frozen GSP list. Read only. */
import { DATA_BASE, GSP_ARCHIVE_URL, LOBBY_HTTPS, REGIONS, type Region } from "./config";

export type Counts = { up?: boolean; online?: number; rooms?: number; arenas?: number; open_rooms?: number; playing?: number; matches?: { total: number; today?: number } };
export type Status = Counts & { updated?: string; regions?: Partial<Record<Region, Counts>> };
export type View = Counts & { partial?: boolean };

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
export const count = (v: unknown) => (typeof v === "number" && isFinite(v) ? v : null);

async function getJson(url: string, ms = 12000): Promise<unknown> {
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), ms);
  try {
    const r = await fetch(url, { cache: "no-store", signal: stop.signal });
    if (!r.ok) throw new Error("HTTP " + r.status);
    return await r.json();
  } finally { clearTimeout(timer); }
}

/** one region's counts, or (null) all of them summed; null when there is nothing to show for it */
export function viewOf(s: Status | null, region: Region | null): View | null {
  if (!isObject(s)) return null;
  const regions = isObject(s.regions) ? (s.regions as Status["regions"])! : null;
  if (region) return regions && isObject(regions[region]) ? regions[region]! : null;
  const all = regions ? REGIONS.map((r) => regions[r.id]).filter((c): c is Counts => isObject(c)) : [];
  if (!all.length) return s;
  const up = all.filter((c) => c.up !== false && count(c.online) !== null);
  const sum = (k: "online" | "rooms" | "arenas" | "open_rooms") => up.reduce((n, c) => n + (Number(c[k]) || 0), 0);
  const played = up.filter((c) => count(c.matches?.total) !== null);
  return {
    up: up.length > 0, partial: up.length < all.length,
    online: sum("online"), rooms: sum("rooms"), arenas: sum("arenas"), open_rooms: sum("open_rooms"),
    ...(played.length ? { matches: { total: played.reduce((n, c) => n + c.matches!.total, 0), today: played.reduce((n, c) => n + (Number(c.matches!.today) || 0), 0) } } : {}),
  };
}

/* The lobbies themselves, where they have an HTTPS address (config.ts). After a failure they are left alone for five minutes. */
let lobbiesRestUntil = 0;
async function fromLobbies(): Promise<Status | null> {
  const known = (Object.entries(LOBBY_HTTPS) as [Region, string][]).filter(([, u]) => /^https:\/\//.test(u));
  if (!known.length || Date.now() < lobbiesRestUntil) return null;
  const got = await Promise.all(known.map(async ([id, u]) => {
    try {
      const d = await getJson(u.replace(/\/?$/, "/") + "status.json", 4000);
      return [id, isObject(d) && count(d.online) !== null ? { ...(d as Counts), up: true } : { up: false }] as const;
    } catch { return [id, { up: false } as Counts] as const; }
  }));
  if (!got.some(([, c]) => c.up)) { lobbiesRestUntil = Date.now() + 300000; return null; }
  return { updated: new Date().toISOString(), up: true, regions: Object.fromEntries(got) };
}

export async function loadStatus(): Promise<Status> {
  const live = await fromLobbies();
  if (live) return live;
  // (GitHub keeps each address for five minutes: a new one every minute, so that the age that is shown is right)
  const d = await getJson(DATA_BASE + "status.json?t=" + Math.floor(Date.now() / 60000));
  if (!isObject(d)) throw new Error("not a status file");
  return d as Status;
}

export type GspRow = { id: string; rank: number; gsp: number; fighter?: number | null; name?: string; avatar?: string };
export type Gsp = { players: GspRow[]; fighters: Record<string, { name: string; top?: GspRow[] }>; frozen?: string; updated?: string };
export async function loadGsp(): Promise<Gsp> {
  const d = await getJson(GSP_ARCHIVE_URL);
  if (!isObject(d) || !Array.isArray(d.players)) throw new Error("not a GSP file");
  return { ...d, fighters: isObject(d.fighters) ? d.fighters : {} } as Gsp;
}

/** "just now", "5 min ago", "3 h ago", "2 d ago"; null for no date */
export function ago(iso?: string): { min: number; text: string } | null {
  const t = Date.parse(iso ?? "");
  if (isNaN(t)) return null;
  const min = Math.max(0, Math.round((Date.now() - t) / 60000));
  return { min, text: min < 1 ? "just now" : min < 60 ? `${min} min ago` : min < 2880 ? `${Math.round(min / 60)} h ago` : `${Math.round(min / 1440)} d ago` };
}
export const number = (v: number) => Math.floor(v).toLocaleString("en-US");
