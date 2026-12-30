import { Ground, Shell } from "@/components/Shell";
import { Mark } from "@/components/Mark";
import { Motion } from "@/components/Motion";
import { RankedTop, Ranks } from "@/components/Ranked";
import { ARENA_URL } from "@/lib/config";
import { meta } from "@/lib/meta";

export const metadata = meta("competitive/", "Competitive | OpenSmash Ultimate", "Ranked 1v1 with tournament rules, played in SSBU Arena 0.2.95 on Windows, macOS (Apple silicon) and Linux with the same OpenSmash account: the top ten, the rules and the ranks.");

const RULES: [string, string][] = [["Players", "1 vs 1"], ["Stocks", "3"], ["Time", "7:00"], ["Items", "Off"]];

export default function Page() {
  return (
    <Shell page="competitive">
      <Ground className="red" />
      <div className="duel wrap c-red">
        <h1 className="big">Competitive</h1>
        <p className="slab says">Ranked 1 vs 1 with tournament rules, played in SSBU Arena 0.2.95 with your OpenSmash account. Installable straight from the Ranked card on Windows, macOS (Apple silicon) and Linux.</p>
        <div className="calls">
          <a className="play" href={ARENA_URL + "/download"} rel="noopener"><Mark name="arena" /><span>Play Competitive</span></a>
          <a className="slab dark" href={ARENA_URL + "/leaderboard"} rel="noopener"><Mark name="board" /><span>Full leaderboard</span></a>
        </div>
        <section className="rules" aria-labelledby="rules-title" data-in="">
          <h2 id="rules-title">The rules</h2>
          <dl>{RULES.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </section>
        <RankedTop />
        <Ranks />
        <div className="calls" data-in=""><a className="slab dark" href={ARENA_URL + "/ranked"} rel="noopener"><Mark name="about" /><span>All about ranked, on SSBU Arena</span></a></div>
      </div>
      <Motion />
    </Shell>
  );
}
