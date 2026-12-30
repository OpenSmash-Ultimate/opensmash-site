"use client";
import { useRef, type ReactNode } from "react";

/** the pages on a narrow screen: the browser's own popover (Esc and a tap outside close it) */
export function MenuNav({ children }: { children: ReactNode }) {
  const box = useRef<HTMLElement>(null);
  return (
    <>
      <button type="button" className="menu-button" popoverTarget="menu"><i /><i /><i /><span className="sr">Menu</span></button>
      <nav id="menu" ref={box} popover="auto" className="menu" aria-label="Pages" onClick={(e) => { if ((e.target as Element).closest("a")) box.current?.hidePopover(); }}>{children}</nav>
    </>
  );
}
