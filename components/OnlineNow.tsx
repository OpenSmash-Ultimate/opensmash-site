"use client";
import { useState, type CSSProperties } from "react";
import { REGIONS, type Region } from "@/lib/config";
import { ago, count, number, viewOf } from "@/lib/live";
import { useLive } from "./useLive";

const STALE_MIN = 20;

/** the launcher's line at the end of its help bar */
export function OnlineLine() {
  const { status } = useLive(), v = viewOf(status ?? null, null), a = ago(status?.updated);
  if (!v || v.up === false || count(v.online) === null || (a && a.min > STALE_MIN)) return <span className="online-line" />;
  const rooms = count(v.open_rooms);
  return <span className="online-line"><i />{v.online} {v.online === 1 ? "player" : "players"} online{rooms ? ` · ${rooms} open ${rooms === 1 ? "room" : "rooms"}` : ""}</span>;
}

/** a number in one piece: the style sheet sizes it by the box and by how many characters it has */
const Figure = ({ children: s }: { children: string }) => <dd style={{ "--n": s.length } as CSSProperties}>{s}</dd>;

export function OnlineNow({ players }: { players: number | null | undefined }) {
  const { status } = useLive();
  const [region, pick] = useState<Region | null>(null);
  const v = viewOf(status ?? null, region), a = ago(status?.updated);
  const known = !!v && v.up !== false && count(v.online) !== null, stale = !!a && a.min > STALE_MIN;
  const [state, says] =
    status === undefined ? ["", "Checking…"]
    : status === null ? ["down", "The live counts cannot be read right now"]
    : !v ? ["", "No counts for this region yet"]
    : v.up === false ? ["down", region ? "Server not answering" : "Servers not answering"]
    : !known ? ["", "No counts right now"]
    : stale ? ["old", "These counts may be out of date"]
    : v.partial ? ["old", "One region is not answering"]
    : ["up", region ? "Server online" : "Servers online"];
  const show = (n: unknown) => (known && count(n) !== null ? number(n as number) : "–");
  const played = known && v.matches && v.matches.total >= 1 ? v.matches : null;
  return (
    <div className="card now" data-in="">
      <h3 className="card-head"><span>Online now</span></h3>
      <div className="card-body">
        <div className="pills" role="group" aria-label="Region">
          <button type="button" aria-pressed={!region} onClick={() => pick(null)}>All</button>
          {REGIONS.map((r) => <button key={r.id} type="button" title={r.name} aria-pressed={region === r.id} onClick={() => pick(r.id)}><span aria-hidden="true">{r.short}</span><span className="sr">{r.name}</span></button>)}
        </div>
        <p className="state" data-state={state} role="status"><i />{says}</p>
        <dl className="numbers">
          <div className="most"><dt>Players online</dt><Figure>{show(v?.online)}</Figure></div>
          <div><dt>Rooms</dt><Figure>{show(v?.rooms)}</Figure></div>
          <div><dt>Arenas</dt><Figure>{show(v?.arenas)}</Figure></div>
          <div><dt>Players with mastery{region ? " (all regions)" : ""}</dt><Figure>{players == null ? "–" : number(players)}</Figure></div>
        </dl>
        <p className="played">{played ? <><b>{number(played.total)}</b> online matches played{played.today ? <> · <span>{number(played.today)} today</span></> : ""}</> : <>&nbsp;</>}</p>
        <p className="when"><span>{region ? REGIONS.find((r) => r.id === region)!.name : "All regions"}</span><span>{a ? "Updated " + a.text : ""}</span></p>
      </div>
    </div>
  );
}
