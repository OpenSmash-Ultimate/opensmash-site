/* SSBU Arena's ranked play, read only and by everybody: the first of the leaderboard, and the ranks. */
import { publicRows, wholeOrNull } from "./account";

export type RankedRow = { pos: number; name: string | null; tag: number | null; fighter: string; rating: number; wins: number; losses: number; tier: string; colour: string };
export type Rank = { name: string; colour: string; from: number | null; top: number | null };
const real = (v: unknown) => (typeof v === "number" && isFinite(v) ? v : null);
const text = (v: unknown, most = 40) => (typeof v === "string" && v.trim() ? v.trim().slice(0, most) : null);
const colour = (v: unknown) => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v : "#8C9AAD");

/** the first `limit` players, each once, with their best fighter; and how many players there are */
export async function rankedTop(limit: number): Promise<{ rows: RankedRow[]; players: number | null }> {
  const ask = () => publicRows("rpc/ranked_board", { p_region: null, p_search: null, p_fighter: null, p_limit: limit, p_offset: 0, p_all_rows: false });
  // (the database works on this list for a few seconds when it has no fresh copy, and then may refuse: once more, a little later)
  const got = await ask().catch(async () => { await new Promise((go) => setTimeout(go, 2000)); return ask(); });
  return {
    players: got.length ? wholeOrNull(got[0].total) : null,
    rows: got.filter((x) => real(x.rank) && real(x.rating) !== null && text(x.fighter_key)).map((x) => ({
      pos: x.rank as number, name: text(x.username), tag: wholeOrNull(x.tag), fighter: x.fighter_key as string, rating: x.rating as number,
      wins: wholeOrNull(x.wins) ?? 0, losses: wholeOrNull(x.losses) ?? 0, tier: text(x.tier) ?? "–", colour: colour(x.tier_color),
    })),
  };
}
/** the ranks from the lowest, their divisions as one, with the rating each begins at (or `top`: only that many hold it) */
export async function ranks(): Promise<Rank[]> {
  const out = new Map<string, Rank>();
  for (const x of await publicRows("ranked_tiers?select=family,color,min_rating,rule,param&order=position")) {
    const name = text(x.family);
    if (name && x.rule !== "placement" && !out.has(name)) out.set(name, { name, colour: colour(x.color), from: real(x.min_rating), top: x.rule === "top" ? real(x.param) : null });
  }
  return [...out.values()];
}
