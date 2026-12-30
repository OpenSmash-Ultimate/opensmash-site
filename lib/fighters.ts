/* The fighters: the keys the mastery points are stored under -> names, and their cell in the sheet of icons
   (images/fighters-*.webp: Max_Hamm's stock icons, one file for all of them, so a page of icons is one request).
   Any spelling is understood (the game's keys, names, common short names); an unknown one shows as it came. */
const N: Record<string, string> = {
  mario: "Mario", donkey: "Donkey Kong", link: "Link", samus: "Samus", samusd: "Dark Samus", yoshi: "Yoshi", kirby: "Kirby",
  fox: "Fox", pikachu: "Pikachu", luigi: "Luigi", ness: "Ness", captain: "Captain Falcon", purin: "Jigglypuff", peach: "Peach",
  daisy: "Daisy", koopa: "Bowser", ice_climber: "Ice Climbers", popo: "Ice Climbers", nana: "Ice Climbers", sheik: "Sheik",
  zelda: "Zelda", mariod: "Dr. Mario", pichu: "Pichu", falco: "Falco", marth: "Marth", lucina: "Lucina", younglink: "Young Link",
  ganon: "Ganondorf", mewtwo: "Mewtwo", roy: "Roy", chrom: "Chrom", gamewatch: "Mr. Game & Watch", metaknight: "Meta Knight",
  pit: "Pit", pitb: "Dark Pit", szerosuit: "Zero Suit Samus", wario: "Wario", snake: "Snake", ike: "Ike",
  ptrainer: "Pokémon Trainer", ptrainer_low: "Pokémon Trainer", pzenigame: "Squirtle", pfushigisou: "Ivysaur",
  plizardon: "Charizard", diddy: "Diddy Kong", lucas: "Lucas", sonic: "Sonic", dedede: "King Dedede", pikmin: "Olimar",
  lucario: "Lucario", robot: "R.O.B.", toonlink: "Toon Link", wolf: "Wolf", murabito: "Villager", rockman: "Mega Man",
  wiifit: "Wii Fit Trainer", rosetta: "Rosalina & Luma", littlemac: "Little Mac", gekkouga: "Greninja", palutena: "Palutena",
  pacman: "Pac-Man", reflet: "Robin", shulk: "Shulk", koopajr: "Bowser Jr.", duckhunt: "Duck Hunt", ryu: "Ryu", ken: "Ken",
  cloud: "Cloud", kamui: "Corrin", bayonetta: "Bayonetta", inkling: "Inkling", ridley: "Ridley", simon: "Simon",
  richter: "Richter", krool: "King K. Rool", shizue: "Isabelle", gaogaen: "Incineroar", packun: "Piranha Plant", jack: "Joker",
  brave: "Hero", buddy: "Banjo & Kazooie", dolly: "Terry", master: "Byleth", tantan: "Min Min", pickel: "Steve",
  edge: "Sephiroth", eflame: "Pyra", elight: "Mythra", eflame_first: "Pyra", elight_first: "Mythra", eflame_only: "Pyra",
  elight_only: "Mythra", element: "Pyra / Mythra", demon: "Kazuya", trail: "Sora", miifighter: "Mii Brawler",
  miiswordsman: "Mii Swordfighter", miigunner: "Mii Gunner",
};
const has = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);
const squash = (v: unknown) => String(v ?? "").toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "");

const ALIAS: Record<string, string> = {};
for (const k of Object.keys(N)) ALIAS[squash(k)] = k;
for (const k of Object.keys(N)) if (!has(ALIAS, squash(N[k]))) ALIAS[squash(N[k])] = k;
for (const pair of ("terrybogard:dolly alex:pickel aegis:element pokmontrainer:ptrainer pt:ptrainer trainer:ptrainer iceclimber:ice_climber " +
  "iceclimbers:ice_climber ics:ice_climber icies:ice_climber mii:miifighter miifighters:miifighter brawler:miifighter miisword:miiswordsman " +
  "swordfighter:miiswordsman gunner:miigunner dk:donkey kingkrool:krool falcon:captain cf:captain puff:purin doc:mariod yink:younglink " +
  "tink:toonlink gameandwatch:gamewatch mrgameandwatch:gamewatch gnw:gamewatch gw:gamewatch mk:metaknight zss:szerosuit alph:pikmin " +
  "wft:wiifit rosalina:rosetta luma:rosetta rosalinaluma:rosetta mac:littlemac plant:packun dh:duckhunt belmont:simon banjo:buddy " +
  "banjokazooie:buddy pyramythra:element squirtle:pzenigame ivysaur:pfushigisou charizard:plizardon pyra:eflame mythra:elight").split(" ")) {
  const [a, k] = pair.split(":");
  ALIAS[a] = k;
}

/** the key of a fighter from any spelling, or null */
export function fighterKey(v: unknown): string | null {
  const q = squash(v);
  return q && has(ALIAS, q) ? ALIAS[q] : null;
}
export function fighterName(v: unknown): string {
  const k = fighterKey(v);
  return k ? N[k] : String(v ?? "");
}

/** every fighter once, in name order: the choices of the mastery lists */
export const FIGHTER_KEYS = ("mario donkey link samus samusd yoshi kirby fox pikachu luigi ness captain purin peach daisy koopa ice_climber sheik " +
  "zelda mariod pichu falco marth lucina younglink ganon mewtwo roy chrom gamewatch metaknight pit pitb szerosuit wario snake ike ptrainer " +
  "diddy lucas sonic dedede pikmin lucario robot toonlink wolf murabito rockman wiifit rosetta littlemac gekkouga palutena pacman reflet " +
  "shulk koopajr duckhunt ryu ken cloud kamui bayonetta inkling ridley simon richter krool shizue gaogaen packun jack brave buddy dolly " +
  "master tantan pickel edge element demon trail miifighter miiswordsman miigunner").split(" ").sort((a, b) => N[a].localeCompare(N[b], "en"));

/* The sheet: 10 x 10 cells, in this order (SSBU Arena's public/fighters/sprites.json, its "default" sheet). */
const COLS = 10, ROWS = 10;
export const SHEET = ("bayonetta brave buddy captain chrom cloud daisy dedede demon diddy dolly donkey duckhunt edge eflame elight falco fox gamewatch " +
  "ganon gaogaen gekkouga ice_climber ike inkling jack kamui ken kirby koopa koopajr krool link littlemac lucario lucas lucina luigi mario mariod " +
  "marth master metaknight mewtwo mii miifighter miigunner miiswordsman murabito nana ness packun pacman palutena peach pfushigisou pichu pickel " +
  "pikachu pikmin pit pitb plizardon ptrainer purin pzenigame reflet richter ridley robot rockman rosetta roy ryu samus samusd sheik shizue shulk " +
  "simon snake sonic szerosuit tantan toonlink trail wario wiifit wolf yoshi younglink zelda").split(" ");
const SAME: Record<string, string> = { popo: "ice_climber", nana: "ice_climber", ptrainer_low: "ptrainer", element: "eflame", eflame_first: "eflame", eflame_only: "eflame", elight_first: "elight", elight_only: "elight" };

/** where a fighter's icon lies in the sheet, as a CSS background-position, or null */
export function iconPosition(v: unknown): string | null {
  const k = fighterKey(v);
  const at = k ? SHEET.indexOf(has(SAME, k) ? SAME[k] : k) : -1;
  if (at < 0) return null;
  const pct = (i: number, of: number) => Math.round((i * 1e5) / (of - 1)) / 1e3 + "%";
  return pct(at % COLS, COLS) + " " + pct(Math.floor(at / COLS), ROWS);
}
