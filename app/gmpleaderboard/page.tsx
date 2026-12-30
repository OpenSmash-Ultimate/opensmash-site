import { Corner, Shell } from "@/components/Shell";
import { MasteryPage } from "@/components/MasteryPage";
import { meta } from "@/lib/meta";

export const metadata = meta("gmpleaderboard/", "GMP leaderboard: Mastery | OpenSmash Ultimate", "Global Mastery Points (GMP) of every OpenSmash player: points for each fighter, earned by playing online and in SSBU Arena.");

export default function Page() {
  return (
    <Shell page="mastery">
      <div className="scene c-pink">
        <Corner mark="medal" title="Mastery" />
        <div className="wrap stack">
          <p className="lede">Global Mastery Points (GMP): points for each fighter, from online matches in every region and in SSBU Arena.</p>
          <MasteryPage />
        </div>
      </div>
    </Shell>
  );
}
