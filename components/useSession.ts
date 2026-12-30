"use client";
import { useEffect, useSyncExternalStore } from "react";
import { fetchProfile, onSession, session, type Session } from "@/lib/account";

/** undefined while the page's own text is shown (nobody is known yet), null signed out */
export function useSession(): Session | null | undefined {
  return useSyncExternalStore<Session | null | undefined>(onSession, session, () => undefined);
}

let asked = "";
/** the name of whoever is signed in, asked for once if it is not kept yet */
export function useProfileOnce(s: Session | null | undefined) {
  const need = s && !s.profile ? s.sub : "";
  useEffect(() => {
    if (!need || asked === need) return;
    asked = need;
    fetchProfile().catch(() => { /* "Signed in" stays */ });
  }, [need]);
}
