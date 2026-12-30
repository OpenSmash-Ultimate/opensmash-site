"use client";
import { useEffect, useState } from "react";
import type { BoardRow } from "@/lib/account";
import { fighterName } from "@/lib/fighters";
import { masteryBlock } from "@/lib/mastery";
import { FighterPick, MasteryTable, Say } from "./Board";
import { IconCredit } from "./Fighter";
import { Mark } from "./Mark";
import { OnlineNow } from "./OnlineNow";

const TOP = 10;

/** the home's Online part: the live counts, and the ten players with the most mastery */
export function OnlineBoard() {
  const [fighter, pick] = useState(""), [turn, setTurn] = useState(0);
  const [list, setList] = useState<{ of: string; rows: BoardRow[] | null }>({ of: "?", rows: null });
  const [players, setPlayers] = useState<number | null | undefined>();
  useEffect(() => {
    let here = true;
    const show = (rows: BoardRow[] | null, count: number | null) => { if (!here) return; setList({ of: fighter, rows }); if (!fighter) setPlayers(count); };
    masteryBlock(fighter, 0).then((b) => show(b.rows.slice(0, TOP), b.count ?? b.rows.length), () => show(null, null));
    return () => { here = false; };
  }, [fighter, turn]);
  const waiting = list.of !== fighter;
  return (
    <div className="profile wrap">
      <OnlineNow players={players} />
      <div className="sheet" data-in="">
        <nav className="tabs" aria-label="Boards and account">
          <span className="tab on"><Mark name="medal" />Mastery</span>
          <a className="tab" href="/competitive/"><Mark name="arena" />Competitive</a>
          <a className="tab" href="/account/"><Mark name="person" />Account</a>
        </nav>
        <div className="sheet-head"><h3>Top 10</h3><FighterPick id="top-fighter" value={fighter} onChange={pick} /></div>
        <div className="ten" aria-busy={waiting}>
          {waiting ? <MasteryTable rows={[]} fighter="" wait={TOP} />
            : !list.rows ? <Say retry={() => { setList({ of: "?", rows: null }); setTurn(turn + 1); }}>Mastery points are not available right now.</Say>
            : !list.rows.length ? <Say>{fighter ? `No points with ${fighterName(fighter)} yet.` : "No mastery points yet. Play online to be the first."}</Say>
            : <MasteryTable rows={list.rows} fighter={fighter} />}
        </div>
        <div className="sheet-foot"><a className="tile small" href={"/gmpleaderboard/" + (fighter ? "?fighter=" + fighter : "")}><Mark name="board" />Full leaderboard</a><IconCredit /></div>
      </div>
    </div>
  );
}
