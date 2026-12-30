"use client";
import { useSyncExternalStore } from "react";
import { loadStatus, type Status } from "@/lib/live";

/* One reading of the counts for everything on the page that shows them: every minute, only while the page is looked at. */
type Live = { status: Status | null | undefined; now: number };
const EVERY = 60000;
let live: Live = { status: undefined, now: 0 }, readAt = 0, timer: ReturnType<typeof setInterval> | null = null;
const tell = new Set<() => void>();
const set = (v: Partial<Live>) => { live = { ...live, now: Date.now(), ...v }; tell.forEach((t) => t()); };
async function read() {
  readAt = Date.now();
  try { set({ status: await loadStatus() }); } catch { set({ status: live.status ?? null }); }
}
/* (a look every half a minute: "5 min ago" goes on by itself) */
const look = () => { if (document.hidden) return; if (Date.now() - readAt >= EVERY - 500) void read(); else set({}); };
function watch(t: () => void) {
  if (!tell.size) { document.addEventListener("visibilitychange", look); timer = setInterval(look, EVERY / 2); if (!readAt) void read(); }
  tell.add(t);
  return () => { tell.delete(t); if (!tell.size) { document.removeEventListener("visibilitychange", look); if (timer) clearInterval(timer); } };
}
const first: Live = live;
export const useLive = () => useSyncExternalStore(watch, () => live, () => first);
