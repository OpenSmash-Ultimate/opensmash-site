"use client";
import { useCallback, useEffect, useState } from "react";
import { loadGsp, number, type Gsp, type GspRow } from "@/lib/live";
import { FighterPick, Say } from "./Board";

/* The Discord picture of the players who chose to show their name; anything else is the first letter. */
const PICTURE = /^https:\/\/cdn\.discordapp\.com\/(avatars\/[0-9]+\/(a_)?[0-9a-f]{32}\.png\?size=64|embed\/avatars\/[0-5]\.png)$/;
function Picture({ p }: { p: GspRow }) {
  const [gone, setGone] = useState(false);
  if (gone || !p.avatar || !PICTURE.test(p.avatar)) return <span className="ficon letter" aria-hidden="true">{(p.name || "A")[0].toUpperCase()}</span>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="ficon round" src={p.avatar} alt="" width={28} height={28} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setGone(true)} />;
}

export function GspArchive() {
  const [data, setData] = useState<Gsp | null | undefined>(), [fighter, pick] = useState("");
  const read = useCallback(() => { setData(undefined); loadGsp().then(setData, () => setData(null)); }, []);
  useEffect(() => { loadGsp().then(setData, () => setData(null)); }, []);
  const nameOf = (k: unknown) => data?.fighters[String(k)]?.name ?? `Fighter ${k}`;
  const rows = !data ? [] : fighter ? data.fighters[fighter]?.top ?? [] : data.players;
  const day = data && new Date(data.frozen ?? data.updated ?? "");
  return (
    <section className="sheet full" aria-label="GSP archive">
      <div className="sheet-head">
        <p className="count">{day && !isNaN(+day) ? `${data!.frozen ? "Frozen on" : "Last update"} ${day.toLocaleDateString("en-GB", { dateStyle: "long" })}` : " "}</p>
        {data && data.players.length > 0 && <FighterPick id="fighter" value={fighter} onChange={pick} first="Overall" options={Object.entries(data.fighters).map(([value, f]) => ({ value, name: f.name })).sort((a, b) => a.name.localeCompare(b.name))} />}
      </div>
      {data === undefined ? <Say>Loading…</Say> : data === null ? <Say retry={read}>The GSP archive is not available right now. Try again in a few minutes.</Say>
        : !data.players.length ? <Say>The GSP archive is empty.</Say>
        : <table className="board">
            <thead><tr><th scope="col"><span className="sr">Place</span></th><th scope="col"><span className="sr">Picture</span></th><th scope="col">Player</th>{!fighter && <th scope="col">Best fighter</th>}<th scope="col" className="num">GSP</th></tr></thead>
            <tbody>{rows.map((p) => (
              <tr key={p.id}><td className="place" data-place={p.rank <= 3 ? p.rank : undefined}><span>{p.rank}</span></td><td className="who"><Picture p={p} /></td><td className="name">{p.name || "Anonymous"}</td>
                {!fighter && <td className="thin">{p.fighter != null ? nameOf(p.fighter) : "–"}</td>}<td className="num">{number(p.gsp)}</td></tr>))}</tbody>
          </table>}
    </section>
  );
}
