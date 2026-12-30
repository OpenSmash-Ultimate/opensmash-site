import { Corner, Shell } from "@/components/Shell";
import { GspArchive } from "@/components/GspArchive";
import { ARENA_URL } from "@/lib/config";
import { meta } from "@/lib/meta";

export const metadata = meta("leaderboard/gsp/", "GSP archive | OpenSmash Ultimate", "The old GSP leaderboard of OpenSmash, frozen and read only. OpenSmash now has mastery points; ranked lives in SSBU Arena.", true);

export default function Page() {
  return (
    <Shell page="other">
      <div className="scene c-violet">
        <Corner mark="page" title="GSP archive" />
        <div className="wrap stack">
          <div className="words">
            <p>The old GSP leaderboard as it was when GSP was frozen. It is no longer updated.</p>
            <p>OpenSmash now has <a href="/gmpleaderboard/">mastery points</a> for each fighter. Ranked play lives in <a href={ARENA_URL + "/leaderboard"} rel="noopener">SSBU Arena</a>. Players who did not choose to show their Discord name appear as Anonymous.</p>
          </div>
          <GspArchive />
        </div>
      </div>
    </Shell>
  );
}
