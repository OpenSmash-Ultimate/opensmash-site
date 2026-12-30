import { Ground, Head, Shell } from "@/components/Shell";
import { Slam } from "@/components/Emblem";
import { DiscordLogo, GitHubLogo, Mark } from "@/components/Mark";
import { Motion } from "@/components/Motion";
import { OnlineBoard } from "@/components/OnlineBoard";
import { OnlineLine } from "@/components/OnlineNow";
import { DISCORD_URL, INSTALL_GUIDE_URL, LINUX_GUIDE_URL, MACOS_GUIDE_URL, RELEASES_URL, REPO_URL, SITE_URL, SYSTEMS, type System } from "@/lib/config";
import { meta } from "@/lib/meta";
import type { MarkName } from "@/lib/marks";

export const metadata = meta("", "OpenSmash Ultimate | Recompiled, not emulated", "Open-source native port of Super Smash Bros. Ultimate for Windows, macOS (Apple silicon) and Linux by static recompilation, with rollback online play and mod support. Build it from your own game.");

const ready = SYSTEMS.filter((s) => s.ready);
const FACTS = ["No emulator", "No JIT", "Windows · macOS · Linux", "Online", "Open source", "Your game, your PC"];
/* What the page says of macOS and Linux follows the same switch as their downloads (`ready`, lib/config.ts). */
const mac = ready.some((s) => s.id === "macos"), names = (l: System[]) => l.map((s) => s.name).join(" and ");
const others = ready.filter((s) => s.id !== "windows"), soon = SYSTEMS.filter((s) => !s.ready);
const CHIPS = ["Vulkan · Direct3D 11" + (mac ? " · Metal" : ""), "Rollback netplay", "ARCropolis mods", "No game files included"];
const FEATURES: [MarkName, string, React.ReactNode][] = [
  ["chip", "Native, not emulated", "The game's code translated to C once and compiled natively for Windows, macOS (Apple silicon) and Linux. No interpreter, no JIT."],
  ["cube", "Vulkan by default", `Vulkan renderer, Direct3D 11 as a choice on Windows, ${mac ? "Metal on Macs, " : ""}all known shaders prepared at setup.`],
  ["online", "Online with rollback", "Cross-platform rollback netplay across Windows, Linux and macOS, room codes, LAN rooms, lobbies in Europe, North America East and South America."],
  ["room", "Battle Arenas", "Find or create an arena by its code, right from the game's online menu."],
  ["medal", "Mastery points", <>Points per fighter from your online matches, and they only go up. Ranked play: <a href="/competitive/">Competitive</a> (SSBU Arena 0.2.95), same account, installable from the Ranked card on Windows, macOS and Linux.</>],
  ["person", "Discord", "Sign in, Rich Presence with Join, an optional name on the board."],
  ["mods", "Mods and ARCropolis", "Launcher and mod manager, ARCropolis mods, Skyline plugins, a switch for each mod. HDR is Windows only."],
  ["pad", "Controllers", <>Visual button mapping, per-stick dead zones and calibration, GameCube adapters, keyboard keys, in-game settings (<kbd>F1</kbd>).</>],
  ["aspect", "Ultrawide", "Ultrawide display support (Windows and Linux) and a low-latency display mode. 120 and 240 fps on Windows."],
  ["screen", "Linux and macOS", [others.length ? `An OpenSmash launcher for ${names(others)}${others.some((s) => s.id === "linux") ? ", Steam Deck friendly" : ""}. Cross-platform online rollback with Windows.` : "", soon.length ? `${names(soon)}: not yet.` : ""].filter(Boolean).join(" ")],
  ["spark", "New fighters", "Fighters with files of their own, up to 16, even written as C++ source."],
  ["wrench", "One-click installer", "Finds your 13.0.5 game files, keys and firmware and builds with OpenSmash's fast compiler; resumes if it stops."],
];
const STEPS: [MarkName, string, React.ReactNode][] = [
  ["get", "1. Download", <>Get <b>OpenSmash</b> for Windows, macOS or Linux below. Keep your game files where they are; setup uses about 8 GB (more for .nsz).</>],
  ["build", "2. Set up", <>Point it at your own copy of the game (13.0.5), keys and firmware, then press <b>Set up and build</b>. First setup takes about 9–12 minutes on our test machines.</>],
  ["play", "3. Play", <>Press <b>Play</b> in the launcher, or open the <b>Ranked</b> card for SSBU Arena 0.2.95. Online is in <b>Settings → Online</b>.</>],
];
const PROGRAM = {
  "@context": "https://schema.org", "@type": "SoftwareApplication", name: "OpenSmash-Ultimate", url: SITE_URL, applicationCategory: "GameApplication",
  operatingSystem: ready.map((s) => s.needs).join(", "), license: "https://www.gnu.org/licenses/gpl-3.0.html",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  description: "Open-source native port of Super Smash Bros. Ultimate for Windows, macOS (Apple silicon) and Linux by static recompilation. Build it from your own game. Not affiliated with Nintendo.",
};

function SystemRow({ s }: { s: System }) {
  return (
    <li className={"row" + (s.ready ? "" : " off")} data-in="">
      <h4 className="row-name"><Mark name="screen" />{s.name}</h4>
      <div className="row-body"><p>{s.needs}</p>
        <span className="row-end">{s.ready ? s.files.map((f) => <a key={f.url} className="pill" href={f.url} rel="noopener" aria-label={`Download for ${s.name}${s.files.length > 1 ? ", " + f.label : ""}`}><Mark name="get" />{f.label}</a>) : <span className="pill not">Not yet</span>}</span>
      </div>
    </li>
  );
}

export default function Home() {
  return (
    <Shell page="home">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(PROGRAM) }} />
      <Ground />
      <section className="hero c-orange" aria-labelledby="hero-title">
        <div className="slope">
          <div className="block">
            <h1 id="hero-title" className="big"><span className="sr">OpenSmash Ultimate: </span>Recompiled, <span>not emulated.</span></h1>
            <p className="slab says">Smash Ultimate as a native program for Windows, macOS and Linux, with rollback online play and mod support.</p>
            <a className="play t-get" href="#install"><Mark name="get" /><span>Download</span></a>
            <a className="slab dark half t-talk" href={DISCORD_URL} rel="noopener"><DiscordLogo /><span>Discord</span></a>
            <a className="slab dark half t-code" href={REPO_URL} rel="noopener"><GitHubLogo /><span>GitHub</span></a>
            <div className="slab help">
              <p><span className="h-idle">Static recompilation · GPL-3.0 · {ready.map((s) => (s.id === "windows" ? "Windows x64" : s.name)).join(", ")}</span><span className="h-get" aria-hidden="true">Get OpenSmash and set it up with your own game.</span><span className="h-talk" aria-hidden="true">Talk with the players and the developers.</span><span className="h-code" aria-hidden="true">Read the source code.</span></p>
              <OnlineLine />
            </div>
          </div>
          <Slam />
        </div>
        <ul className="ribbon seam">{CHIPS.map((c) => <li key={c}>{c}</li>)}</ul>
      </section>

      <section id="online" className="part first c-pink" aria-labelledby="online-title">
        <Head id="online-title" mark="online" title="Play online">Rollback netplay on three regions: Europe, North America East and South America. Mastery points per fighter, Discord Rich Presence with Join.</Head>
        <OnlineBoard />
      </section>

      <section id="features" className="part c-teal" aria-labelledby="features-title">
        <Head id="features-title" mark="spark" title="What's in the box" />
        <ul className="grid wrap">{FEATURES.map(([m, name, text]) => <li key={name} data-in=""><Mark name={m} /><h3>{name}</h3><p>{text}</p></li>)}</ul>
        <ul className="ribbon">{FACTS.map((f) => <li key={f}>{f}</li>)}</ul>
      </section>

      <section id="install" className="part c-blue" aria-labelledby="install-title">
        <Head id="install-title" mark="get" title="Three steps" />
        <div className="wrap">
          <ol className="rows">{STEPS.map(([m, name, text]) => <li key={name} className="row" data-in=""><h3 className="row-name"><Mark name={m} />{name}</h3><div className="row-body"><p>{text}</p></div></li>)}</ol>
          <h3 className="rows-title slab" data-in="">Download</h3>
          <ul className="rows">{SYSTEMS.map((s) => <SystemRow key={s.id} s={s} />)}</ul>
          <p className="fine slab" data-in="">Requires your own 13.0.5 game dump (kept in place, ~17 GB), keys and firmware. Measured on our test machines (1 GB = 1,000,000,000 B): Windows (6-core) 9.7 min · 5.9 GB disk · 5.9 GB RAM; macOS (M4 Air, 16 GB) 9.3 min · 5.5 GB · 4.8 GB; Linux (4-core) 11.6 min · 8.2 GB · 4.8 GB. On macOS, click Open Anyway once in Privacy &amp; Security. HDR is Windows only. Guides: <a href={MACOS_GUIDE_URL} rel="noopener">macOS</a> · <a href={LINUX_GUIDE_URL} rel="noopener">Linux</a>.</p>
        </div>
        <div className="block last">
          <a className="play go" href={ready[0].files[0].url} rel="noopener"><Mark name="get" /><span>Download for {ready[0].name}</span></a>
          <a className="slab dark half" href={INSTALL_GUIDE_URL} rel="noopener"><Mark name="page" /><span>Install guide</span></a>
          <a className="slab dark half" href={RELEASES_URL} rel="noopener"><Mark name="news" /><span>All releases</span></a>
        </div>
      </section>
      <Motion />
    </Shell>
  );
}
