import type { ReactNode } from "react";
import { DISCORD_URL, INSTALL_GUIDE_URL, ISSUES_URL, LICENSE_URL, ONLINE_GUIDE_URL, RELEASES_URL, REPO_URL } from "@/lib/config";
import type { MarkName } from "@/lib/marks";
import { AccountChip } from "./AccountChip";
import { DiscordLogo, Emblem, GitHubLogo, Logo, Mark } from "./Mark";
import { MenuNav } from "./MenuNav";

export type Page = "home" | "mastery" | "competitive" | "changelog" | "account" | "other";
export type Colour = "orange" | "red" | "blue" | "pink" | "teal" | "violet" | "yellow";

/* Plain links, not next/link: a page here is one small file, and next/link would ask the host for more than one. */
const NAV: { href: string; name: string; mark: MarkName; page?: Page; c: Colour }[] = [
  { href: "/#online", name: "Online", mark: "online", c: "pink" },
  { href: "/#install", name: "Download", mark: "get", c: "blue" },
  { href: "/gmpleaderboard/", name: "Mastery", mark: "medal", page: "mastery", c: "pink" },
  { href: "/competitive/", name: "Competitive", mark: "arena", page: "competitive", c: "red" },
];
const FOOT: [string, string][] = [
  [REPO_URL, "GitHub"], [INSTALL_GUIDE_URL, "Install guide"], [ONLINE_GUIDE_URL, "Online guide"], ["/changelog/", "Changelog"],
  [RELEASES_URL, "Releases"], [ISSUES_URL, "Issues"], [DISCORD_URL, "Discord"], ["/privacy/", "Privacy"], ["/terms/", "Terms"],
];

export function Shell({ page, children }: { page: Page; children: ReactNode }) {
  const links = NAV.map((n) => (
    <a key={n.name} href={page === "home" ? n.href.replace("/#", "#") : n.href} className={"c-" + n.c} aria-current={n.page === page ? "page" : undefined}><Mark name={n.mark} /><span>{n.name}</span></a>
  ));
  const outside = [
    <a key="d" href={DISCORD_URL} rel="noopener" className="out"><DiscordLogo /><span>Discord</span></a>,
    <a key="g" href={REPO_URL} rel="noopener" className="out"><GitHubLogo /><span>GitHub</span></a>,
  ];
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="top" id="top">
        <a className="brand" href={page === "home" ? "#top" : "/"}>
          <Logo /><span className="brand-words"><b>OPENSMASH</b> <i>ULTIMATE</i></span>
        </a>
        <nav className="top-nav" aria-label="Pages">{links}</nav>
        <div className="top-out">{outside}</div>
        <AccountChip current={page === "account"} />
        <MenuNav>{links}{outside}</MenuNav>
      </header>
      <main id="main">{children}</main>
      <footer className="foot">
        <div className="wrap foot-in">
          <p className="foot-brand"><Emblem /><span><b>OpenSmash Ultimate</b>Recompiled, not emulated. Free software under the <a href={LICENSE_URL} rel="noopener">GNU GPL v3.0 or later</a>.</span></p>
          <nav aria-label="Footer">{FOOT.map(([href, name]) => <a key={name} href={href} rel={href.startsWith("/") ? undefined : "noopener"}>{name}</a>)}</nav>
          <p className="legal">OpenSmash-Ultimate is not affiliated with, endorsed or sponsored by Nintendo, Bandai Namco, Sora Ltd. or Discord. <em>Super Smash Bros.</em> and <em>Nintendo Switch</em> are trademarks of their owners and are named only to say what the software works with. This project contains no copyrighted game data, no console keys and no firmware, and does not help anyone obtain them. You must own the game and dump it yourself.</p>
        </div>
      </footer>
    </>
  );
}

/** a page's mark and name in the black corner, as on the launcher's Mods and Profile */
export function Corner({ mark, title, as: H = "h1" }: { mark: MarkName; title: string; as?: "h1" | "h2" }) {
  return <H className="corner"><Mark name={mark} /><span>{title}</span></H>;
}
/** the one ground of a whole page: its colour changes slowly on the way down, the launcher's facets lie over it and stay behind */
export function Ground({ className = "" }: { className?: string }) {
  return <><div className={"ground " + className} aria-hidden="true" /><div className="facets" aria-hidden="true" /></>;
}
/** a part's name (and a line about it) in one bar, as wide as the hero's tiles */
export function Head({ id, mark, title, children }: { id: string; mark: MarkName; title: string; children?: ReactNode }) {
  return <header className="head wrap"><div data-in=""><h2 id={id}><i><Mark name={mark} /></i><span>{title}</span></h2>{children && <p className="says">{children}</p>}</div></header>;
}
