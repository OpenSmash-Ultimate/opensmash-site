/* Public releases of OpenSmash-Ultimate (no pre-releases or RCs). Add each new stable release at the top and update
   CURRENT_VERSION in lib/config.ts to match (tests/site.test.mjs checks both). Zero network requests. */
export type StatRow = { label: string; before: string; now: string };
export type PlatformRow = { metric: string; before: string; windows: string; macos: string; linux: string };
export type ChangeGroup = { title: string; items: string[] };
export type ChangeEntry = {
  version: string;
  tag: string;
  date: string;
  summary: string;
  highlights: string[];
  platformStats?: PlatformRow[];
  frameStats?: StatRow[];
  groups?: ChangeGroup[];
};

export const CHANGELOG: ChangeEntry[] = [
  {
    version: "0.6.4",
    tag: "v0.6.4",
    date: "30 December 2026",
    summary: "Windows, Linux and macOS (Apple silicon) together in one release: fast setup, much smaller disk footprint, a new launcher, and cross-platform rollback online.",
    highlights: [
      "Everybody needs 0.6.4 to play online; Windows, Linux and macOS players can match with each other.",
      "Built by OpenSmash's own fast compiler on all three systems, with Save disk space on by default.",
      "All known shaders are prepared at setup and loaded before the menu to avoid in-fight stutter.",
      "Ranked (SSBU Arena 0.2.95) can now be installed from the Ranked card on Windows, macOS and Linux.",
    ],
    platformStats: [
      { metric: "First setup", before: "~1 hour", windows: "9.7 min", macos: "9.3 min", linux: "11.6 min" },
      { metric: "Disk after setup", before: "39 GB", windows: "5.9 GB", macos: "5.5 GB", linux: "8.2 GB" },
      { metric: "Peak online RAM", before: "–", windows: "5.9 GB", macos: "4.8 GB", linux: "4.8 GB" },
    ],
    frameStats: [
      { label: "2 fighters, short rollbacks (2 frames)", before: "5.25 ms", now: "4.29 ms" },
      { label: "2 fighters, long rollbacks (6 frames)", before: "5.95 ms", now: "5.03 ms" },
      { label: "4 fighters, long rollbacks (6 frames)", before: "10.79 ms", now: "9.08 ms" },
    ],
    groups: [
      {
        title: "New launcher",
        items: [
          "One launcher for Windows, Linux and macOS, usable with mouse, keyboard or controller.",
          "Visual button mapping in Settings → Controls, with per-stick dead zone, range and calibration.",
          "Fresh installs start with Volume at 25; menu sounds follow it.",
          "The setup page checks your game files and reports the game, update (13.0.5) and DLC it found.",
          "Updates show step, progress and elapsed time, and resume automatically if interrupted.",
          "Theme page removed in favor of the new look; Ranked shows your rank beside Play.",
        ],
      },
      {
        title: "Direct rooms and online",
        items: [
          "Rollback is on by default on Linux (kernel 6.7+) and macOS as well as Windows.",
          "Local Wireless rooms and Battle Arenas can connect players directly for lower delay; the other player can see your IP address. Choose Always use the relay in Settings → Online to keep it hidden.",
          "Quickplay and Ranked always go through our servers.",
          "Windows online frame time is lower because the game tracks which parts of memory change during play.",
          "After a Battle Arena rollback match, players stay in the arena instead of leaving it.",
        ],
      },
      {
        title: "Fixes",
        items: [
          "Fixed Ice Climbers desyncs and several other rollback desyncs.",
          "Fixed crashes while loading a match, at the title screen, and with Control Flow Guard forced on.",
          "Fixed white loser card and missing names on the results screen after rollback.",
          "Fixed Linux shader preparation appearing stuck at the same percentage.",
          "Damaged ARCropolis settings files are backed up (.damaged) and recreated instead of blocking startup.",
          "Early close on Windows no longer forces Direct3D 11; Replay \"convert to video\" shows a message instead of crashing.",
          "HDR game modes can be toggled offline; HDR and mods keep working after moving the OpenSmash folder.",
        ],
      },
      {
        title: "Known issues",
        items: [
          "Rare unsolved online crash on Windows and rare unexplained desyncs (including at the start of sudden death).",
          "Slow hard drives take much longer to set up (one tester needed 41 minutes).",
          "120/240 fps are Windows only; ultrawide (21:9, 32:9) is not on macOS; HDR is Windows only.",
          "On macOS and Linux, some Final Smash movies stay black (e.g. Sephiroth, Joker) while the fight continues.",
          "On macOS, run Prepare Shaders once after a macOS system update; mods with Windows DLLs cannot run.",
          "Game can close at the start of a fight in Spirits and World of Light.",
          "Linux Browse mods needs GTK 3, WebKitGTK 4.1 and libsoup 3.",
        ],
      },
    ],
  },
  {
    version: "0.6.3",
    tag: "v0.6.3",
    date: "18 December 2026",
    summary: "Bug-fix release covering Quickplay errors, Vulkan/D3D11 crashes and installer reliability.",
    highlights: [
      "Quickplay: fixed false \"Connection error\" (-989) after a normal rollback match.",
      "Stopped false freeze reports during the first online name-tag setup.",
      "Vulkan: pipelines that crash the driver compiler (such as Kirby's flaming hammer on some NVIDIA cards) are skipped automatically on the next start.",
      "Direct3D 11: fixed a load crash where a view was freed while still in use.",
      "Menus stay at 60 fps when offline fights use 120 or 240 fps.",
      "Improved installer handling for spaces/backslashes, incomplete packages and briefly locked files.",
    ],
  },
  {
    version: "0.6.2",
    tag: "v0.6.2",
    date: "15 December 2026",
    summary: "Bug-fix release for Battle Arenas, HDR plugin separation and macOS fixes.",
    highlights: [
      "Battle Arenas: fixed false \"Opponent disconnected\" ending 1v1 rollback arenas after every match.",
      "Quickplay (no rollback): leaving the results screen no longer flags a false disconnect.",
      "PLAY HDR updates HDR plugins first, keeps HDR separate from regular mods, and fixes Smashline 1.6.8 overwriting 2.0.",
      "macOS fixes for entering online, fighter mods, and skipping the unnecessary shader step at 99%.",
      "Windows installer explains Smart App Control blocks clearly instead of showing an unknown error.",
    ],
  },
  {
    version: "0.6.1",
    tag: "v0.6.1",
    date: "14 December 2026",
    summary: "Hotfix for Linux builds on newer compilers and stuck update folders.",
    highlights: [
      "Linux builds work again with recent clang and GCC versions (including SteamOS and CachyOS).",
      "Rollback was temporarily turned off on Linux after the 0.6.0 first-rollback crash (restored in 0.6.4).",
      "Stuck update folders blocked by antivirus no longer stop updates.",
    ],
  },
  {
    version: "0.6.0",
    tag: "v0.6.0",
    date: "14 December 2026",
    summary: "New Play page, in-game news, automatic updates and updated Auto input delay.",
    highlights: [
      "New Play page with Vanilla, Modded and HDR cards, Ranked panel, launch presets and live player count.",
      "Added launcher News page, in-game news pop-up and main menu News tab.",
      "Launcher checks and applies updates automatically at startup without downgrading.",
      "Mastery points shown directly on the Online character select and results screens.",
      "Switched to Auto input delay only (rule v5) for fewer rollbacks across online rooms.",
    ],
  },
  {
    version: "0.5.9",
    tag: "v0.5.9",
    date: "11 December 2026",
    summary: "Mastery tracking fixes and update reliability improvements.",
    highlights: [
      "Fixed Pyra / Mythra matches not granting mastery points.",
      "Matches using the game's normal netcode (3–4 players or rollback off) now report results.",
      "Added clearer \"Opponent disconnected\" handling after a 1v1 match ends.",
      "Fixed updates failing on older 0.5.7 copies with long paths or unusual characters in file names.",
    ],
  },
  {
    version: "0.5.8",
    tag: "v0.5.8",
    date: "9 December 2026",
    summary: "Setup folder detection and build diagnostics improvements.",
    highlights: [
      "Fixed downloads failing in Windows folders containing square brackets ([ ]).",
      "Setup detects Ryujinx and yuzu game folders accurately instead of picking empty folders.",
      "Clearer messages for empty folders, DLC-only folders or updates without the base game.",
      "Damaged compiled objects are cleared and rebuilt automatically after link failures.",
    ],
  },
  {
    version: "0.5.7",
    tag: "v0.5.7",
    date: "4 December 2026",
    summary: "Added Play page modes and SSBU Arena Ranked integration.",
    highlights: [
      "Play page split into Play Vanilla, Play Modded and Host / Join private rooms.",
      "Added Ranked 1v1 card to install, update and launch SSBU Arena using OpenSmash's game files.",
      "Explains SSBU Arena error codes with built-in repair and verify actions.",
      "Fixed launcher closing on right-click in settings dropdowns and transient GDI+ paint errors.",
    ],
  },
  {
    version: "0.5.6",
    tag: "v0.5.6",
    date: "1 December 2026",
    summary: "Offline frame-rate fix and moved/copied folder handling.",
    highlights: [
      "Offline matches no longer lose frames due to rollback memory tracking running from startup.",
      "Updates work again after moving or copying the OpenSmash folder from another PC.",
      "Fixed Prepare Shaders conflicting with game launch and stale background game processes.",
      "Completed updates automatically after the launcher replaces itself.",
    ],
  },
  {
    version: "0.5.5",
    tag: "v0.5.5",
    date: "1 December 2026",
    summary: "Online match stability, Final Smash movies and setup error reporting.",
    highlights: [
      "Fixed false disconnect when the other player finishes an online match first.",
      "Kept freed memory committed before and outside rollback fights to prevent stray-access crashes.",
      "Fixed DLC Final Smash movies freezing or desyncing online rollback matches.",
      "Added \"Waiting for the other player...\" indicator when input stalls over 1 second.",
    ],
  },
  {
    version: "0.5.4",
    tag: "v0.5.4",
    date: "27 November 2026",
    summary: "Earlier input sending, ping overlay and Battle Arena search fix.",
    highlights: [
      "Sent local inputs one frame earlier during rollback fights for shallower rollbacks.",
      "Updated Auto input delay to rule v2 and added on-screen ping and delay overlay.",
      "Kept freed memory committed during online rollback fights.",
      "Fixed Enter Arena ID search and a graphics-driver crash after online matches ended.",
    ],
  },
  {
    version: "0.5.3",
    tag: "v0.5.3",
    date: "26 November 2026",
    summary: "Reduced launcher polling against live boards.",
    highlights: [
      "Launcher refreshes mastery, online counts and ranked boards every 5 minutes instead of every minute.",
      "Pauses background refreshes while the launcher window is hidden or inactive.",
    ],
  },
  {
    version: "0.5.2",
    tag: "v0.5.2",
    date: "26 November 2026",
    summary: "Fixed the most common Vulkan crash and early-exit online freezes.",
    highlights: [
      "Fixed a Vulkan GPU thread crash caused by copying past freed guest memory.",
      "Fixed hanging at match start when an opponent leaves before sending their first input.",
      "Extended CSK Collection crash guard to renamed mod copies.",
      "Linux Prepare Shaders pauses automatically while a game is running.",
    ],
  },
  {
    version: "0.5.1",
    tag: "v0.5.1",
    date: "25 November 2026",
    summary: "Installer link fix, crash-safe saves and low-latency display fixes.",
    highlights: [
      "Fixed v0.5.0 game library link failure with standard plugins (rt_inline_hook).",
      "Prevented CSK Collection crashes from stale UI picture loads.",
      "Made save commits crash-safe via a persistent save journal.",
      "Fixed low_latency visual flashbacks and kept Linux NVIDIA shader cache inside the game folder.",
    ],
  },
  {
    version: "0.5.0",
    tag: "v0.5.0",
    date: "25 November 2026",
    summary: "Unified OpenSmash / SSBU Arena account, our own regional lobbies and Mastery Points.",
    highlights: [
      "Removed Epic Online Services; online play now runs on our EU, NA East and South America lobbies.",
      "Introduced one account shared with SSBU Arena and replaced GSP with Mastery Points (GMP).",
      "Fixed multiple rollback desyncs, P2 pad input bugs and Quickplay false bans.",
      "Improved low_latency input lag (72 ms → 32 ms on a light D3D11 fight), added 240 fps and AMD Vulkan fixes.",
    ],
  },
  {
    version: "0.4.1",
    tag: "v0.4.1",
    date: "18 November 2026",
    summary: "Hotfix for v0.4.0 online connection and sudden-death issues.",
    highlights: [
      "Fixed startup network race causing error 2124-0300 and stuck connecting state.",
      "Fixed sudden-death ties splitting or freezing on the results screen online.",
      "Restored Linux builds on recent clang versions and fixed WindowSmash folder updates.",
    ],
  },
  {
    version: "0.4.0",
    tag: "v0.4.0",
    date: "17 November 2026",
    summary: "First versioned release after merging into OpenSmash-Ultimate.",
    highlights: [
      "Adopted versioned releases by default (~180 changes since v0.3.0-alpha.3).",
      "Added Battle Arenas with rollback, ping indicator and Discord sign-in / Rich Presence with Join.",
      "Added lobby status endpoints for the live player counts on the website.",
    ],
  },
];
