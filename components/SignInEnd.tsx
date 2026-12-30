"use client";
import { useEffect, useState } from "react";
import { fetchProfile, finishSignIn } from "@/lib/account";

const WHY = { cancelled: "The sign-in was cancelled.", "not-yours": "This sign-in link is no longer valid. Please sign in again.", failed: "The sign-in did not work. Please try again." };
let begun = false;   // (the code works once: never asked for twice)

export function SignInEnd() {
  const [why, setWhy] = useState("");
  useEffect(() => {
    if (begun) return;
    begun = true;
    const search = location.search;
    history.replaceState(null, "", location.pathname);   // (the one-time code leaves the address first)
    finishSignIn(search).then(async (r) => {
      if (!r.ok) { setWhy(WHY[r.reason]); return; }
      await fetchProfile().catch(() => null);   // (so that the name is there on the next page)
      location.replace("/" + r.next);
    });
  }, []);
  return why ? <>
      <p role="alert">{why}</p>
      <p className="answers"><a className="ok" href="/account/?signin=1">Try again</a><a className="ok second" href="/">Back to the site</a></p>
    </> : <p role="status"><span className="ring" aria-hidden="true" />Signing in…</p>;
}
