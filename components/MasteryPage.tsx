"use client";
import { useEffect, useRef, useState } from "react";
import { displayName, myMastery, myRank, NotThere, type BoardRow, type MyRank, type MyRow } from "@/lib/account";
import { FIGHTER_KEYS, fighterName } from "@/lib/fighters";
import { number } from "@/lib/live";
import { BLOCK, kept, masteryBlock, onTheWay } from "@/lib/mastery";
import { FighterPick, MasteryTable, Say } from "./Board";
import { FighterIcon, IconCredit } from "./Fighter";
import { Pager } from "./Pager";
import { useSession } from "./useSession";

const PAGE = 50, WAIT = 300;   // (rows of a page; ms after the last turn before the database is asked)
type Mine = { rows: MyRow[]; rank: MyRank | null; failed: boolean };

function Me({ onId }: { onId: (id: string | null) => void }) {
  const s = useSession(), sub = s?.sub;
  const [mine, setMine] = useState<Mine | null>(null);
  useEffect(() => {
    if (!sub) return;
    let here = true;
    Promise.allSettled([myMastery(), myRank()]).then(([a, b]) => {
      if (!here) return;
      const rank = b.status === "fulfilled" ? b.value : null;
      setMine({ rows: (a.status === "fulfilled" && a.value) || [], rank, failed: a.status === "rejected" && b.status === "rejected" });
      onId(rank?.id ?? null);
    });
    return () => { here = false; setMine(null); onId(null); };
  }, [sub, onId]);
  if (!s) return null;
  const sum = mine?.rows.reduce((n, r) => n + r.total, 0) ?? 0, main = mine?.rank?.main ?? mine?.rows[0]?.fighter ?? null;
  return (
    <section className="card me-card" aria-label="Your mastery" aria-live="polite">
      <h2 className="card-head"><span>{displayName(s.profile) || "You"}</span></h2>
      <div className="card-body">
        {!mine ? <p>Loading your mastery…</p>
          : !mine.rank && !sum ? <p>{mine.failed ? "Your mastery is not available right now." : "No GMP yet. Finish an online match to earn your first points."}</p>
          : <div className="me-in">
              <p className="me-main"><FighterIcon fighter={main} big />{main && <span>Main: {fighterName(main)}</span>}</p>
              <dl className="numbers"><div><dt>GMP</dt><dd>{number(mine.rank?.total ?? sum)}</dd></div><div><dt>Rank{mine.rank?.of ? ` of ${number(mine.rank.of)}` : ""}</dt><dd>{mine.rank ? "#" + number(mine.rank.pos) : "–"}</dd></div></dl>
              {mine.rows.length > 0 && <ol className="me-top" aria-label="Top fighters">{mine.rows.slice(0, 3).map((r) => <li key={r.fighter}><FighterIcon fighter={r.fighter} /><span>{fighterName(r.fighter)}</span><b>{number(r.total)}</b></li>)}</ol>}
            </div>}
      </div>
    </section>
  );
}

/** what the address says: ?fighter=fox&page=3 */
type At = { fighter: string; page: number };
function readAddress(): At {
  const p = new URLSearchParams(location.search), page = Number(p.get("page"));
  const fighter = p.get("fighter") ?? /^#fighter=(.*)$/.exec(location.hash)?.[1] ?? "";   // (#fighter=fox: the links from before)
  return { fighter: FIGHTER_KEYS.includes(fighter) ? fighter : "", page: Number.isSafeInteger(page) && page > 1 ? Math.min(page, 1e6) : 1 };
}
function address({ fighter, page }: At) {
  const p = new URLSearchParams({ ...(fighter && { fighter }), ...(page > 1 && { page: String(page) }) }).toString();
  return location.pathname + (p && "?" + p);
}

type List = { at: At; rows: BoardRow[]; total: number | null; failed: "" | "later" | "missing" };

export function MasteryPage() {
  const [at, setAt] = useState<At | null>(null);   // (null: the address has not been read yet)
  const [list, setList] = useState<List | null>(null);
  const [turn, setTurn] = useState(0), [mine, setMine] = useState<string | null>(null);
  const box = useRef<HTMLElement>(null), opened = useRef(false);

  useEffect(() => {
    const read = () => { const to = readAddress(); setAt((was) => (was && address(was) === address(to) ? was : to)); };
    read();
    if (/^#fighter=/.test(location.hash)) history.replaceState(null, "", address(readAddress()));
    addEventListener("popstate", read);
    return () => removeEventListener("popstate", read);
  }, []);

  // the page that is shown and no other; of several quick turns only the last one asks
  useEffect(() => {
    if (!at) return;
    let here = true;
    const first = (at.page - 1) * PAGE, block = Math.floor(first / BLOCK), from = first % BLOCK;
    const read = () => masteryBlock(at.fighter, block).then(
      (b) => { if (here) setList({ at, rows: b.rows.slice(from, from + PAGE), total: b.count, failed: "" }); },
      (e) => { if (here) setList({ at, rows: [], total: null, failed: e instanceof NotThere ? "missing" : "later" }); });
    const now = !opened.current || !!kept(at.fighter, block) || onTheWay(at.fighter, block), timer = setTimeout(read, now ? 0 : WAIT);
    opened.current = true;
    return () => { here = false; clearTimeout(timer); };
  }, [at, turn]);

  const go = (to: At) => { history.pushState(null, "", address(to)); setAt(to); };
  // (another page of the same list stays on screen, dimmed, until the new one is here)
  const waiting = !at || !list || list.at !== at, shown = at && list && !list.failed && list.at.fighter === at.fighter ? list : null;
  const page = at?.page ?? 1, total = shown?.total ?? null, first = (page - 1) * PAGE + 1;
  const pages = (end: boolean) => at && <Pager label={end ? "Leaderboard pages, below the list" : "Leaderboard pages"} page={page} last={Math.ceil((total ?? 0) / PAGE)} href={(n) => address({ ...at, page: n })}
    go={(n) => { go({ ...at, page: n }); if (end) { box.current!.focus({ preventScroll: true }); box.current!.scrollIntoView(); } }} />;
  return (
    <>
      <Me onId={setMine} />
      <section className="sheet full" aria-label="Leaderboard" ref={box} tabIndex={-1}>
        <div className="sheet-head">
          <p className="count" aria-live="polite">{total && first <= total ? `${number(first)}–${number(Math.min(total, first + PAGE - 1))} of ${number(total)}` : "\u00a0"}</p>
          <FighterPick id="fighter" value={at?.fighter ?? ""} onChange={(fighter) => go({ fighter, page: 1 })} />
        </div>
        {pages(false)}
        <div className="page" aria-busy={waiting}>
          {!waiting && list.failed ? <Say retry={() => { setList(null); setTurn(turn + 1); }}>{list.failed === "missing" ? "Mastery points are not available yet." : "Mastery points are not available right now. Try again in a few minutes."}</Say>
            : !shown ? <MasteryTable rows={[]} fighter="" wait={14} />
            : shown.rows.length ? <MasteryTable rows={shown.rows} fighter={at!.fighter} mine={at!.fighter ? null : mine} />
            : page > 1 ? <><Say>The list has no page {number(page)}.</Say><p className="answers"><a className="tile small" href={address({ ...at!, page: 1 })}>First page</a></p></>
            : <Say>{at!.fighter ? `No points with ${fighterName(at!.fighter)} yet.` : "No mastery points yet. Finish an online match to be the first."}</Say>}
        </div>
        {!!shown?.rows.length && pages(true)}
        <div className="sheet-foot"><IconCredit /></div>
      </section>
    </>
  );
}
