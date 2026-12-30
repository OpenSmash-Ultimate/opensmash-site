import type { Metadata } from "next";
import { Box } from "@/components/Box";
import { SITE_URL } from "@/lib/config";

/* The leaderboard's old address: on to the new one, with whatever follows it (?fighter=fox, the older #fighter=fox). */
export const metadata: Metadata = { title: "The leaderboard has moved | OpenSmash Ultimate", alternates: { canonical: SITE_URL + "gmpleaderboard/" } };
const GO = 'location.replace("/gmpleaderboard/"+location.search+location.hash)';

export default function Page() {
  return (
    <main id="main" className="alone scene c-pink">
      <script dangerouslySetInnerHTML={{ __html: GO }} />
      <Box title="Mastery"><p>The mastery leaderboard has a new address.</p><p className="answers"><a className="ok" href="/gmpleaderboard/">Open it</a></p></Box>
    </main>
  );
}
