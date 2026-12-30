"use client";
import { useEffect, useSyncExternalStore } from "react";
import { fighterName, iconPosition } from "@/lib/fighters";
import sheet1x from "@/images/fighters-64.webp";
import sheet2x from "@/images/fighters-128.webp";

/* The sheet is asked for once, by the first icon on a page; until it is there the places are empty, and if it does not come
   every icon is the first letter of the fighter's name. */
let sheet: "" | "loading" | "failed" | (string & {}) = "";
const tell = new Set<() => void>();
function load() {
  if (sheet) return;
  sheet = "loading";
  const url = (matchMedia("(min-resolution: 1.5dppx)").matches ? sheet2x : sheet1x).src, img = new Image();
  const done = (v: string) => { sheet = v; tell.forEach((t) => t()); };
  img.onload = () => done(url);
  img.onerror = () => done("failed");
  img.src = url;
}
const watch = (t: () => void) => { tell.add(t); return () => { tell.delete(t); }; };

export function FighterIcon({ fighter, big = false }: { fighter: string | null; big?: boolean }) {
  const url = useSyncExternalStore(watch, () => sheet, () => "");
  useEffect(load, []);
  const name = fighter ? fighterName(fighter) : "", at = fighter ? iconPosition(fighter) : null;
  const cls = "ficon" + (big ? " big" : "");
  if (!at || url === "failed") return <span className={cls + " letter"} role={name ? "img" : undefined} aria-label={name || undefined} aria-hidden={name ? undefined : true} title={name || undefined}>{(name || "?")[0].toUpperCase()}</span>;
  return <span className={cls} role="img" aria-label={name} title={name} style={url && url !== "loading" ? { backgroundImage: `url(${url})`, backgroundPosition: at } : undefined} />;
}

export function IconCredit() {
  return <p className="credit">Stock icons by <a href="https://www.reddit.com/r/smashbros/comments/1g8u7ug/i_made_200x200_pixel_versions_of_every_stock_icon/" target="_blank" rel="noopener noreferrer">Max_Hamm</a></p>;
}
