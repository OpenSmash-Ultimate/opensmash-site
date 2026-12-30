"use client";
import type { MouseEvent, ReactNode } from "react";
import { number } from "@/lib/live";

/** The pages of a list: first, previous, five numbers, next, last. Real links, so that a page can be opened apart, copied and
    gone back to; `go` turns the page in place. In a narrow box (site.css) the words and the two `far` numbers are left out. */
export function Pager({ page, last, href, go, label }: { page: number; last: number; href: (page: number) => string; go: (page: number) => void; label: string }) {
  if (last < 2) return null;
  const around = (n: number) => { const from = Math.max(1, Math.min(page - (n >> 1), last - n + 1)); return Array.from({ length: Math.min(n, last) }, (_, i) => from + i); };
  const near = around(3);
  const turn = (to: number) => (e: MouseEvent) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); if (to !== page) go(to); };
  const step = (to: number, name: string, face: ReactNode, dead: boolean) =>
    dead ? <span className="step" aria-hidden="true">{face}</span> : <a className="step" href={href(to)} aria-label={name} onClick={turn(to)}>{face}</a>;
  return (
    <nav className="pager" aria-label={label}>
      {step(1, "First page", <><i>«</i><span>First</span></>, page <= 1)}
      {step(page - 1, "Previous page", <><i>‹</i><span>Previous</span></>, page <= 1)}
      {around(5).map((n) => <a key={n} className={near.includes(n) ? undefined : "far"} href={href(n)} aria-label={`Page ${number(n)}`} aria-current={n === page ? "page" : undefined} onClick={turn(n)}>{number(n)}</a>)}
      {step(page + 1, "Next page", <><span>Next</span><i>›</i></>, page >= last)}
      {step(last, `Last page, ${number(last)}`, <><span>Last</span><i>»</i></>, page >= last)}
    </nav>
  );
}
