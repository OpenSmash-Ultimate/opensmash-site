"use client";
import { useEffect, useState } from "react";
import { apexRedirectUrl, displayName, fetchProfile, MANAGE_URL, myMastery, myRank, NotThere, session, signOut, signUpUrl, startSignIn, type MyRank, type MyRow } from "@/lib/account";
import { fighterName } from "@/lib/fighters";
import { number } from "@/lib/live";
import { FighterIcon, IconCredit } from "./Fighter";
import { Emblem, Mark } from "./Mark";
import { Say } from "./Board";
import { useSession } from "./useSession";

function MyMastery({ sub }: { sub: string }) {
  const [got, setGot] = useState<{ rows: MyRow[]; rank: MyRank | null } | { error: string } | null>(null);
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    let here = true;
    Promise.all([myMastery(), myRank().catch(() => null)]).then(
      ([rows, rank]) => { if (here) setGot({ rows: rows ?? [], rank }); },
      (e: Error) => { if (here) setGot({ error: e instanceof NotThere ? "Mastery points are not available yet." : `Your mastery points could not be read. ${e.message}` }); });
    return () => { here = false; setGot(null); };
  }, [sub, turn]);
  if (!got) return <Say>Loading your mastery…</Say>;
  if ("error" in got) return <Say retry={() => setTurn(turn + 1)}>{got.error}</Say>;
  const { rows, rank } = got, sum = rows.reduce((n, r) => n + r.total, 0);
  if (!rows.length) return <Say>No mastery points yet. Finish an online match (Quickplay or Battle Arena, 1 vs 1) or a match in SSBU Arena to earn your first ones. Points are updated every hour.</Say>;
  return (
    <>
      <p className="my-total"><b>{number(Math.max(rank?.total ?? 0, sum))}</b> GMP{rank && <span>Rank #{number(rank.pos)}{rank.of ? ` of ${number(rank.of)}` : ""}</span>}</p>
      <div className="scroll" tabIndex={0} role="region" aria-label="Points of each fighter">
        <table className="board mine">
          <thead><tr><th scope="col" colSpan={2}>Fighter</th><th scope="col" className="num">GMP</th><th scope="col" className="num">OpenSmash</th><th scope="col" className="num">Arena</th><th scope="col" className="num">Matches</th></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.fighter}>
              <td className="who"><FighterIcon fighter={r.fighter} /></td><td className="name">{fighterName(r.fighter)}{r.veteran > 0 && <small title={`${number(r.points)} from matches + ${number(r.veteran)} veteran bonus`}>incl. {number(r.veteran)} veteran</small>}</td>
              <td className="num">{number(r.total)}</td><td className="num thin">{r.opensmash === null ? "–" : number(r.opensmash)}</td><td className="num thin">{r.arena === null ? "–" : number(r.arena)}</td><td className="num thin">{number(r.games)}</td>
            </tr>))}</tbody>
        </table>
      </div>
    </>
  );
}

export function AccountPage() {
  const s = useSession();
  const [error, setError] = useState(""), [going, setGoing] = useState(false);
  const enter = () => { setError(""); setGoing(true); startSignIn("account/").catch((e: Error) => { setGoing(false); setError(e.message); }); };
  useEffect(() => {
    // Keep sign-in state and the OAuth callback on the apex domain (never www.)
    const apex = apexRedirectUrl();
    if (apex) { location.replace(apex); return; }
    // (account/?signin=1: back from "Create account", the sign-in starts by itself)
    const q = new URLSearchParams(location.search), by = q.get("signin") === "1";
    if (q.has("signin")) history.replaceState(null, "", location.pathname);
    if (session()) fetchProfile().catch((e: Error) => { if (session() && !session()!.profile) setError("Your profile could not be read. " + e.message); });
    else if (by) enter();
    const back = (e: PageTransitionEvent) => { if (e.persisted) setGoing(false); };   // (the browser's Back, out of the sign-in)
    addEventListener("pageshow", back);
    return () => removeEventListener("pageshow", back);
  }, []);
  const name = s ? displayName(s.profile) || "Signed in" : "";
  return (
    <div className="profile wrap">
      <div className="side">
        <div className="card">
          <h2 className="card-head"><span>{s ? name : "Your account"}</span></h2>
          <div className="card-body account">
            <span className="disc"><Emblem /></span>
            {s ? <p aria-live="polite">Signed in as <b>{name}</b></p> : <p>One account for OpenSmash and SSBU Arena. You sign in on account.opensmashultimate.com: this site never sees your password.</p>}
          </div>
        </div>
        {error && <p className="error" role="alert"><Mark name="warn" />{error}</p>}
        {s ? <>
            <a className="tile" href={MANAGE_URL} rel="noopener"><Mark name="gear" />Manage account</a>
            <button type="button" className="tile" onClick={signOut}><Mark name="leave" />Sign out</button>
            <p className="note">Sign out forgets you in this browser only. You stay signed in on account.opensmashultimate.com: Manage account signs you out everywhere.</p>
          </> : <>
            <button type="button" className="tile on" onClick={enter} disabled={going}><Mark name="person" />{going ? "One moment…" : "Sign in"}</button>
            <a className="tile" href={signUpUrl}><Mark name="check" />Create account</a>
          </>}
      </div>
      <section className="sheet" aria-labelledby="mine-title">
        <div className="sheet-head"><h2 id="mine-title">Your mastery</h2></div>
        <p className="lead">Global Mastery Points for each fighter: your online matches in every region and your matches in SSBU Arena.</p>
        {s ? <MyMastery sub={s.sub} /> : <Say>{s === null ? "Sign in to see your mastery and rank." : "Loading…"}</Say>}
        <div className="sheet-foot"><a className="tile small" href="/gmpleaderboard/"><Mark name="board" />Full leaderboard</a>{s && <IconCredit />}</div>
      </section>
    </div>
  );
}
