"use client";
import { displayName } from "@/lib/account";
import { Mark } from "./Mark";
import { useProfileOnce, useSession } from "./useSession";

export function AccountChip({ current }: { current: boolean }) {
  const s = useSession();
  useProfileOnce(s);
  const name = s ? displayName(s.profile) || "Signed in" : "Sign in";
  return (
    <a className="chip c-pink" href="/account/" aria-current={current ? "page" : undefined} title={s ? "Your account" : "Register or sign in"}>
      <span className="avatar"><Mark name="person" /></span><span className="chip-name">{name}</span>
    </a>
  );
}
