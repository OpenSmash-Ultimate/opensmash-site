import { Legal } from "@/components/Legal";
import { HOST_NAME, ISSUES_URL } from "@/lib/config";
import { meta } from "@/lib/meta";

export const metadata = meta("privacy/", "Privacy Policy | OpenSmash Ultimate", "What OpenSmash-Ultimate, its online play and this website collect, why, and how to have it deleted.");

export default function Page() {
  return (
    <Legal title="Privacy Policy" date="30 December 2026">
      <p>OpenSmash-Ultimate is a free, open-source, non-commercial fan project. It is not affiliated with, endorsed by or sponsored by Nintendo or Discord. This policy covers the OpenSmash-Ultimate program, its launcher, its online play and this website.</p>
      <h2>What we collect</h2>
      <ul>
      <li><b>Playing offline:</b> no gameplay data is sent. Logs (<code>play.log</code>) and crash reports stay on your computer. On a fresh install, <b>Setup error reports</b> is still on by default if the install, update, game build or launcher fails; you can turn it off in <b>Settings → Privacy</b>.</li>
      <li><b>Playing online:</b> the player name you choose, your game version and mod set (so you are matched with compatible players), and what you post while playing: rooms and arenas you open or join, and your fighters&apos; match results, mastery points and rank.</li>
      <li><b>Automatic reports (Settings → Privacy, all three on by default on a fresh install):</b>
        <ul>
          <li><b>Crash reports</b> (<code>config/crash_reports.txt</code>, only when signed in): game crash, freeze or rollback text reports plus up to 256 KB of <code>play.log</code> (its start and end), sent to Supabase (private bucket <code>crashes</code>). Names, folders, email addresses, IP addresses and tickets are removed first; minidumps (memory contents) are never sent. Turning this off also stops setup error reports.</li>
          <li><b>Setup error reports</b> (<code>config/setup_reports.txt</code>, with or without an account): when the first install, an update, the game build, the launcher itself, or game startup fails, sends an error code, error line, step, versions, OS and GPU when known, and up to 512 KB of cleaned logs (names, folders, emails, IP addresses, tokens and keys masked) to Supabase (<code>logs-send</code>). The server limits senders by a daily hash of the IP address.</li>
          <li><b>Performance stats</b> (<code>config/telemetry.txt</code>, only when signed in, sessions of at least 1 minute): aggregate frame-time percentiles, stutter and shader wait counts, rollback totals, memory use, and hardware kind (CPU, GPU model, driver, OS version, RAM, renderer, resolution, launcher version), sent to Supabase. Never paths, names, addresses or per-frame data.</li>
        </ul>
      </li>
      <li><b>Signing in with Discord (optional):</b> your Discord user ID, username and avatar, used to link your OpenSmash player, show your name and avatar on the public leaderboard (the avatar&apos;s image address on Discord&apos;s servers contains your Discord user ID; turn showing your name off to hide both), and (if you allow it) your Discord status and friends for invites.</li>
      <li><b>An OpenSmash account (optional):</b> your email address and a password that Supabase stores hashed; we never see the password.</li>
      <li><b>Signing in to this website with your OpenSmash account (optional):</b> the sign-in talks to <code>gnufjvqwynxmudpgrded.supabase.co</code> (the account service) and <code>account.opensmashultimate.com</code> (where you type your password; this website never sees it). Your session (access and refresh tokens, player ID, name, tag and rating) is kept in this browser&apos;s localStorage under <code>osu_account</code> until you press Sign out. Nothing is stored on our side by this website.</li>
      </ul>
      <p>We do not collect payment data, contacts, location beyond what an IP address implies, or anything for advertising. We do not sell or rent any data.</p>
      <h2>Why</h2>
      <p>To let you play online: find opponents and rooms, connect you to them, keep your mastery points and rank, show leaderboards, prevent cheating and abuse, and fix bugs and crashes you run into.</p>
      <h2>Who processes it</h2>
      <ul>
      <li><b>Our game servers (EU, NA East, SA):</b> lobbies and relays for matchmaking, rooms, Quickplay and Ranked (<code>eu/na/sa.lobby.opensmashultimate.com</code>).</li>
      <li><b>Supabase</b> (<code>gnufjvqwynxmudpgrded.supabase.co</code>): OpenSmash accounts, leaderboards, and the crash, setup error and performance reports described above.</li>
      <li><b>Discord</b>: sign-in and Rich Presence, only if you link Discord.</li>
      <li><b>{HOST_NAME}</b>: this website. Like any web host it receives your IP address and the pages you ask for.</li>
      <li><b>GitHub</b>: the project&apos;s code, downloads and issue tracker, and the live counts shown on this website.</li>
      </ul>
      <p>Quickplay and Ranked always go through our servers, so other players do not see your IP address. In <b>Local Wireless rooms and Battle Arenas</b>, direct connections can show your IP address to the other player; turning on <b>Always use the relay</b> in <b>Settings → Online</b> (on by default until you switch it off) routes them through our servers and hides your IP address.</p>
      <h2>How long</h2>
      <p>Online data is kept while your player is active. Battle records and rank are kept to show leaderboards. Ask us and we delete your player, its records and any linked account.</p>
      <h2>Your choices and rights</h2>
      <p>You can play offline, turn off any of the three switches in <b>Settings → Privacy</b>, never link Discord and never create an account. You can ask for a copy of your data, its correction or its deletion through the project&apos;s <a href={ISSUES_URL} rel="noopener">GitHub issues</a> (or the project&apos;s Discord server); for a private request, say so and we will give you a private way to send it. Children under 13 must not use the online features.</p>
      <h2>Changes</h2>
      <p>If this policy changes, the new version is published here with a new date.</p>
    </Legal>
  );
}
