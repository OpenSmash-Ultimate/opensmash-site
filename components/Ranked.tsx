"use client";
import { useEffect, useState, type CSSProperties } from "react";
import { fighterName } from "@/lib/fighters";
import { number } from "@/lib/live";
import { rankedTop, ranks, type Rank, type RankedRow } from "@/lib/ranked";
import { Place, PlayerName, Say } from "./Board";
import { FighterIcon, IconCredit } from "./Fighter";

const TOP = 10, RANKS = 7;
const rating = (v: number) => v.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const Tier = ({ name, colour }: { name: string; colour: string }) => <span className="tier" style={{ "--tier": colour } as CSSProperties}><i />{name}</span>;

/** SSBU Arena's first ten. In a narrow box the fighter, the record and the rank stand under the name and the rating,
    on a phone all of them under the name, which so has room for itself */
export function RankedTop() {
  const [got, setGot] = useState<{ rows: RankedRow[]; players: number | null } | null | undefined>(), [turn, setTurn] = useState(0);
  useEffect(() => { let here = true; rankedTop(TOP).then((v) => { if (here) setGot(v); }, () => { if (here) setGot(null); }); return () => { here = false; }; }, [turn]);
  return (
    <div className="sheet ranked" data-in="">
      <div className="sheet-head"><h2>Top {TOP}</h2><p className="count">{got?.players ? `${number(got.players)} players, each with their best fighter` : "\u00a0"}</p></div>
      <div className="ten" aria-busy={got === undefined}>
        {got === null || got?.rows.length === 0 ? <Say retry={() => { setGot(undefined); setTurn(turn + 1); }}>The ranked leaderboard is not available right now. You can still see it on SSBU Arena.</Say>
          : <table className="board">
              <thead><tr><th scope="col"><span className="sr">Place</span></th><th scope="col"><span className="sr">Fighter</span></th><th scope="col">Player</th><th scope="col" className="wide">Fighter</th><th scope="col" className="wide num">Won–lost</th><th scope="col" className="wide">Rank</th><th scope="col" className="num">Rating</th></tr></thead>
              <tbody>
                {got?.rows.map((p) => (
                  <tr key={p.pos}>
                    <td className="place" data-place={p.pos <= 3 ? p.pos : undefined}><Place n={p.pos} /></td>
                    <td className="who"><FighterIcon fighter={p.fighter} /></td>
                    <td className="name"><PlayerName name={p.name} tag={p.tag} /><span className="under">{fighterName(p.fighter)} <b>{number(p.wins)}–{number(p.losses)}</b></span><span className="under least"><Tier name={p.tier} colour={p.colour} /></span></td>
                    <td className="wide thin">{fighterName(p.fighter)}</td>
                    <td className="wide num thin">{number(p.wins)}–{number(p.losses)}</td>
                    <td className="wide"><Tier name={p.tier} colour={p.colour} /></td>
                    <td className="num">{rating(p.rating)}<span className="under most"><Tier name={p.tier} colour={p.colour} /></span></td>
                  </tr>
                ))}
                {!got && Array.from({ length: TOP }, (_, i) => <tr key={i} className="wait" aria-hidden="true"><td className="place"><span /></td><td colSpan={6} /></tr>)}
              </tbody>
            </table>}
      </div>
      <div className="sheet-foot"><IconCredit /></div>
    </div>
  );
}

/** the ranks and where each begins; nothing at all if they cannot be read */
export function Ranks() {
  const [got, setGot] = useState<Rank[] | null | undefined>();
  useEffect(() => { ranks().then((v) => setGot(v.length ? v : null), () => setGot(null)); }, []);
  if (got === null) return null;
  return (
    <section className="sheet ranks" aria-labelledby="ranks-title" data-in="">
      <div className="ranks-words"><h2 id="ranks-title">The ranks</h2><p>Every fighter you play has its own rating and its own rank, which appears after the placement games. Grandmaster is the top 20 of a fighter in a region.</p></div>
      <ol>
        {(got ?? Array<undefined>(RANKS).fill(undefined)).map((r, i) => (
          <li key={i} className={r ? undefined : "wait"} style={{ "--tier": r?.colour } as CSSProperties}>
            {r && <><i /><h3>{r.name}</h3><p>{r.top ? `Top ${number(r.top)}` : r.from === null ? "Start" : `${number(Math.ceil(r.from))}+`}</p></>}
          </li>
        ))}
      </ol>
    </section>
  );
}
