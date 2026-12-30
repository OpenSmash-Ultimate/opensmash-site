"use client";
import type { CSSProperties, ReactNode } from "react";
import type { BoardRow } from "@/lib/account";
import { FIGHTER_KEYS, fighterName } from "@/lib/fighters";
import { number } from "@/lib/live";
import { FighterIcon } from "./Fighter";

export function FighterPick({ value, onChange, id, first = "All fighters", options }: { value: string; onChange: (v: string) => void; id: string; first?: string; options?: { value: string; name: string }[] }) {
  return (
    <span className="pick">
      <label className="sr" htmlFor={id}>Fighter</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{first}</option>
        {(options ?? FIGHTER_KEYS.map((k) => ({ value: k, name: fighterName(k) }))).map((o) => <option key={o.value} value={o.value}>{o.name}</option>)}
      </select>
    </span>
  );
}

export function PlayerName({ name, tag }: { name: string | null; tag?: number | null }) {
  return <>{name ?? "Anonymous"} {name && tag != null ? <small>#{String(tag).padStart(4, "0")}</small> : null}</>;
}

/** a place on its plate, sized by how many figures it has (--n) */
export const Place = ({ n }: { n: number }) => <span style={{ "--n": String(n).length } as CSSProperties}>{n}</span>;

/** the launcher's list of players: a plate with the place, the fighter, the name, the points */
export function MasteryTable({ rows, fighter, mine, wait = 0 }: { rows: BoardRow[]; fighter: string; mine?: string | null; wait?: number }) {
  return (
    <table className="board">
      <thead><tr><th scope="col"><span className="sr">Place</span></th><th scope="col"><span className="sr">Fighter</span></th><th scope="col">Player</th><th scope="col" className="num">GMP</th></tr></thead>
      <tbody>
        {rows.map((p) => (
          <tr key={p.id} className={mine && p.id === mine ? "me" : undefined}>
            <td className="place" data-place={p.pos <= 3 ? p.pos : undefined}><Place n={p.pos} /></td>
            <td className="who"><FighterIcon fighter={fighter || p.main} /></td>
            <td className="name"><PlayerName name={p.name} tag={p.tag} /></td>
            <td className="num">{number(p.total)}</td>
          </tr>
        ))}
        {Array.from({ length: wait }, (_, i) => <tr key={"w" + i} className="wait" aria-hidden="true"><td className="place"><span /></td><td colSpan={3} /></tr>)}
      </tbody>
    </table>
  );
}

/** something to say in place of a list; with a way to try again */
export function Say({ children, retry }: { children: ReactNode; retry?: () => void }) {
  return <div className="say" role="status"><p>{children}</p>{retry && <button type="button" className="tile small" onClick={retry}>Try again</button>}</div>;
}
