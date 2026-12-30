/* Every address and switch of the site. The only file to edit for links, downloads and sign-in. */

/** Where the site lives, with the last slash. The sign-in comes back to SITE_URL + "auth/callback/": that address must be
    registered with the accounts service, and the two change together. */
export const SITE_URL = "https://opensmashultimate.com/";
export const CURRENT_VERSION = "0.6.4";
/** Build target: "vercel" (default) or "pages" (GitHub Pages: adds CSP meta tag and names GitHub Pages in Privacy). */
export const DEPLOY_TARGET: "vercel" | "pages" = process.env.NEXT_PUBLIC_DEPLOY_TARGET === "pages" ? "pages" : "vercel";
export const HOST_NAME = DEPLOY_TARGET === "pages" ? "GitHub Pages" : "Vercel";
/** Content-Security-Policy for static <meta> fallback on hosts without custom HTTP headers (frame-ancestors is HTTP-only). */
export const CSP_META = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: https://cdn.discordapp.com; connect-src 'self' https://raw.githubusercontent.com https://gnufjvqwynxmudpgrded.supabase.co; base-uri 'self'; form-action 'self'; object-src 'none'";

export const REPO_URL = "https://github.com/OpenSmash-Ultimate/OpenSmash-Ultimate";
export const DISCORD_URL = "https://discord.gg/pkgyYGf3YB";
export const ARENA_URL = "https://www.ssbuarena.com";
export const RELEASES_URL = REPO_URL + "/releases";
export const INSTALL_GUIDE_URL = REPO_URL + "/blob/main/docs/INSTALL.md";
export const MACOS_GUIDE_URL = REPO_URL + "/blob/v0.6.4/docs/MACOS.md";
export const LINUX_GUIDE_URL = REPO_URL + "/blob/v0.6.4/docs/LINUX.md";
export const ONLINE_GUIDE_URL = REPO_URL + "/blob/main/docs/MULTIPLAYER.md";
export const LICENSE_URL = REPO_URL + "/blob/main/LICENSE";
export const ISSUES_URL = REPO_URL + "/issues";

/* The downloads. GitHub's "latest" is always the last STABLE release: a pre-release never answers there, so no version is
   written here. A system goes live by turning its `ready` to true, and nothing else: its row, the page's texts and the data
   for search engines follow. */
const latest = (file: string) => `${RELEASES_URL}/latest/download/${file}`;
export type System = { id: "windows" | "macos" | "linux"; name: string; ready: boolean; needs: string; files: { label: string; url: string }[] };
export const SYSTEMS: System[] = [
  { id: "windows", name: "Windows", ready: true, needs: "Windows 10 or 11, 64-bit · 9.7 min setup · 5.9 GB disk · 5.9 GB peak RAM", files: [{ label: "Download", url: latest("OpenSmash.exe") }] },
  {
    id: "macos", name: "macOS", ready: true, needs: "macOS 14.5+ · Apple silicon (M1 or newer, no Intel) · 9.3 min setup · 5.5 GB disk · 4.8 GB peak RAM",
    files: [{ label: "Apple silicon", url: latest("OpenSmash-macos-arm64.tar.gz") }],
  },
  { id: "linux", name: "Linux", ready: true, needs: "64-bit Linux (x86-64), Steam Deck too · 11.6 min setup · 8.2 GB disk · 4.8 GB peak RAM", files: [{ label: "Download", url: latest("OpenSmash-linux-x64.tar.gz") }] },
];

/* The live numbers. The lobbies speak plain HTTP, which an HTTPS page may not read, so a job copies their counts to a file
   that is read from here (status.json). Our own job is .github/workflows/live-data.yml, still off. */
export const DATA_BASE = "https://raw.githubusercontent.com/Denkishi/opensmash-site/data/";
/* The frozen GSP list. It holds players' names, so it is read from where it is and never kept in this repository. */
export const GSP_ARCHIVE_URL = DATA_BASE + "gsp_archive.json";
/* The lobbies themselves, once each has an HTTPS address ({ eu: "https://...", "na-east": "https://...", sa: "https://..." }):
   their status.json is then read first, live. */
export const LOBBY_HTTPS: Partial<Record<Region, string>> = {};

export type Region = "eu" | "na-east" | "sa";
export const REGIONS: { id: Region; short: string; name: string }[] = [
  { id: "eu", short: "EU", name: "Europe" },
  { id: "na-east", short: "NA", name: "North America East" },
  { id: "sa", short: "SA", name: "South America" },
];

/* The shared OpenSmash / SSBU Arena account. All of it is public: the site is a public OAuth client (PKCE), without a secret. */
export const ACCOUNT = {
  clientId: "4579e1c5-2c06-4247-bbde-ed266f13088b",
  project: "https://gnufjvqwynxmudpgrded.supabase.co",
  publishableKey: "sb_publishable_v5DkzLiVBpTnDMy6BdpI7A_rqZSSQWz",
  central: "https://account.opensmashultimate.com",
};
