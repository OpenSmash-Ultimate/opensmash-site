"use client";
import { useEffect } from "react";

/** The home's movement: what lies below comes in once, lightly, as it is reached; the header marks the part that is being read.
    Only `transform` and `opacity` change (site.css), and without this script everything is simply there. */
export function Motion() {
  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const come = new IntersectionObserver((seen) => {
      let n = 0;
      for (const e of seen) if (e.isIntersecting) {
        const el = e.target as HTMLElement;
        el.style.transitionDelay = Math.min(n++, 5) * 45 + "ms"; el.classList.remove("later"); come.unobserve(el);
      }
    }, { rootMargin: "0px 0px -6% 0px" });
    const all = [...document.querySelectorAll<HTMLElement>("[data-in]")], show = () => all.forEach((el) => el.classList.remove("later"));
    if (!calm.matches) for (const el of all.filter((el) => el.getBoundingClientRect().top > innerHeight)) { el.classList.add("later"); come.observe(el); }
    calm.addEventListener("change", show);
    addEventListener("beforeprint", show);

    const links = [...document.querySelectorAll<HTMLAnchorElement>('.top a[href^="#"]:not(.brand)')];
    const read = new IntersectionObserver((seen) => {
      for (const e of seen) for (const a of links) if (a.hash === "#" + e.target.id) { if (e.isIntersecting) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); }
    }, { rootMargin: "-45% 0px -55% 0px" });
    document.querySelectorAll("main > section[id]").forEach((s) => read.observe(s));
    return () => { come.disconnect(); read.disconnect(); calm.removeEventListener("change", show); removeEventListener("beforeprint", show); };
  }, []);
  return null;
}
