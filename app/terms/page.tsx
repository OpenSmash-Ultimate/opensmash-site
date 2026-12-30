import { Legal } from "@/components/Legal";
import { ISSUES_URL } from "@/lib/config";
import { meta } from "@/lib/meta";

export const metadata = meta("terms/", "Terms of Service | OpenSmash Ultimate", "The rules of OpenSmash-Ultimate: your own game, fair online play, no warranty.");

export default function Page() {
  return (
    <Legal title="Terms of Service" date="30 December 2026">
      <p>OpenSmash-Ultimate is a free, open-source, non-commercial fan project, licensed under the GPL-3.0. It is not affiliated with, endorsed by or sponsored by Nintendo or Discord. Super Smash Bros. is a trademark of Nintendo.</p>
      <h2>Your game</h2>
      <p>OpenSmash-Ultimate contains no game content. To use it you must own Super Smash Bros. Ultimate and use your own legally made dump of it, with your own console's keys and firmware. Do not share game files, keys or firmware.</p>
      <h2>Online play</h2>
      <ul>
      <li>Be respectful. No harassment, hate speech, cheating, exploiting bugs to ruin matches, impersonation, or attacks on other players or the services.</li>
      <li>Player names and room or arena names must not be offensive.</li>
      <li>Do not modify the game to gain an unfair advantage in online or ranked play, or tamper with reported results or rank.</li>
      <li>We may remove names, close rooms, reset ranks, or suspend or ban players who break these rules, without notice.</li>
      </ul>
      <h2>Accounts</h2>
      <p>Signing in with Discord or creating an OpenSmash account is optional. Keep your sign-in safe; you are responsible for what is done with it. You can ask us to delete your account at any time.</p>
      <h2>Third-party services</h2>
      <p>Online accounts are provided via Supabase, and sign-in can use Discord; their own terms apply to your use of them.</p>
      <h2>No warranty</h2>
      <p>The software and online services are provided "as is", without warranty of any kind, and may change, break or stop at any time. To the extent the law allows, the project's contributors are not liable for any damage or loss from using them, including lost progress, ranks or saves.</p>
      <h2>Contact</h2>
      <p>Questions and reports: the project's <a href={ISSUES_URL} rel="noopener">GitHub issues</a> or Discord server.</p>
      <h2>Changes</h2>
      <p>If these terms change, the new version is published here with a new date. Playing online after a change means you accept it.</p>
    </Legal>
  );
}
