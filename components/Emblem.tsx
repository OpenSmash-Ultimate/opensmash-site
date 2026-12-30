"use client";
import { useEffect, useRef, type CSSProperties } from "react";

/* The home's emblem: it slams together (Slam). Each part is a small picture
   of its own on its own layer, so that only `transform` and `opacity` ever change; what moves and when is in site.css ("the
   emblem"). Here is only what a style sheet cannot know: where the pointer is, and whether the emblem can be seen. */

/** the emblem's parts, in its square of 100 by 100: the outline, and the box it is drawn in (with room for its edge) */
type Part = { d: string; box: [x: number, y: number, w: number, h: number] };
const TL: Part = { d: "M28.17 13.08c-4.73 2.3-7.77 6.69-9.11 13.15l-4.3 20.16 14.4-.69Z", box: [12, 10, 20, 39] };
const TR: Part = { d: "M40.74 11.16l-.32 16.58c.72-1.01 1.87-1.51 3.45-1.51h27.01l-3.74 17.63 21.64-1.05 6.68-31.65Z", box: [37, 8, 62, 39] };
const BR: Part = { d: "M63.15 62.65l-1.67 7.87c-.22 1.08-.65 1.9-1.27 2.43-.61.55-1.59.82-2.9.82H39.54l-.28 15.07h24.43c10.27 0 16.46-5.03 18.55-15.07l2.01-9.5Z", box: [36, 59, 52, 33] };
const BL: Part = { d: "M29.61 60.08l-17.48-1.34-6.41 30.1h24.77Z", box: [2, 55, 32, 37] };
/** the cross as two blades: the upright one, and the long one over it (with the bit that hides the upright's edge) */
const UP: Part = { d: "M31.94 5.77h4.9l-.1 5.4-.68 35.42-.19 9.95-.33 17.23-.28 15.07-.1 5.23h-.51l-.16-5.23-.46-15.07-.48-15.35-.27-8.92-1.16-37.78Z", box: [29, 3, 11, 94] };
const LONG: Part = { d: "M96.16 46.46l-.14 14.7-10.94-.84-21.09-1.62-28.12-2.16-2.38-.18-20.51-1.57-7.93-.61.08-3.32 8.77-.42 19.38-.94 2.73-.13 30.27-1.46 21.64-1.05Z", box: [2, 43, 97, 21] };
const JOIN = "M33.2 47.6h2.84l-.2 10.4h-2.3Z";
/** two splinters of the ground, over all of the letter */
const FACETS = ["M104 0L58 34 22 100 60 100Z", "M0 24L46 8 30 100 0 100Z"];
const PIECES = [TL, TR, BR, BL];

const at = ({ box: [x, y, w, h] }: Part) => ({ left: x + "%", top: y + "%", width: w + "%", height: h + "%", "--at": `${50 - x}cqw ${50 - y}cqw` }) as CSSProperties;
const Draw = ({ p, kind }: { p: Part; kind: "edge" | "face" | "blade" }) => (
  <svg className={kind} viewBox={p.box.join(" ")} focusable="false">{kind === "face" ? <><clipPath id={"in" + p.box[0]}><path d={p.d} /></clipPath><path d={p.d} /><g clipPath={`url(#in${p.box[0]})`}>{FACETS.map((d) => <path key={d} className="shade" d={d} />)}</g></> : <path d={p.d} />}{p === LONG && kind === "blade" && <path className="join" d={JOIN} />}</svg>
);
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Nothing moves while the emblem is out of sight */
function useSight(stage: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = stage.current!, see = new IntersectionObserver(([e]) => el.toggleAttribute("data-away", !e.isIntersecting));
    see.observe(el);
    return () => see.disconnect();
  }, [stage]);
}

/** The parts come in edge on and lock with one blow; then each lies at its own depth and leans after the pointer, and
    as the pointer comes onto it the long blade goes through. A tap plays the blow again. */
export function Slam() {
  const stage = useRef<HTMLDivElement>(null), body = useRef<HTMLDivElement>(null);
  useSight(stage);
  useEffect(() => {
    const el = stage.current!, hero = el.closest<HTMLElement>(".hero")!, to = { x: 0, y: 0 }, is = { x: 0, y: 0 };
    let frame = 0, busy = performance.now() + 1500;
    const step = () => {
      is.x += (to.x - is.x) * .11; is.y += (to.y - is.y) * .11;
      const still = Math.abs(to.x - is.x) + Math.abs(to.y - is.y) < .002;
      body.current!.style.transform = `rotateX(${(-is.y * 16).toFixed(2)}deg) rotateY(${(is.x * 22).toFixed(2)}deg)`;
      frame = still ? 0 : requestAnimationFrame(step);
    };
    const lean = (x: number, y: number) => { to.x = x; to.y = y; frame ||= requestAnimationFrame(step); };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || calm()) return;
      const r = el.getBoundingClientRect(), one = (v: number) => Math.max(-1, Math.min(1, v));
      lean(one((e.clientX - r.x - r.width / 2) / (r.width * .75)), one((e.clientY - r.y - r.height / 2) / (r.height * .75)));
    };
    const home = () => lean(0, 0);
    /* (one flash a second at the most: what is running is left to end) */
    const play = (what: string) => {
      if (calm() || performance.now() < busy) return;
      busy = performance.now() + 1500; el.dataset.now = "";
      void el.offsetWidth; el.dataset.now = what;
    };
    const enter = (e: PointerEvent) => { if (e.pointerType === "mouse") play("cut"); };
    const tap = () => play("slam");
    hero.addEventListener("pointermove", move); hero.addEventListener("pointerleave", home); el.addEventListener("pointerenter", enter); el.addEventListener("click", tap);
    return () => { cancelAnimationFrame(frame); hero.removeEventListener("pointermove", move); hero.removeEventListener("pointerleave", home); el.removeEventListener("pointerenter", enter); el.removeEventListener("click", tap); };
  }, []);
  return (
    <div className="stage slam" data-now="slam" aria-hidden="true" ref={stage}>
      <Rays />
      <div className="sway"><div className="body" ref={body}>
        {[...PIECES, UP, LONG].map((p, i) => (
          <div key={i} className={"bit b" + i} style={at(p)}>
            <Draw p={p} kind="edge" /><Draw p={p} kind="edge" /><Draw p={p} kind="edge" /><Draw p={p} kind={i < 4 ? "face" : "blade"} />
          </div>
        ))}
        <i className="gleam" />
      </div></div>
      <i className="blow" />
      {Array.from({ length: 8 }, (_, i) => <i key={i} className="chip-off" style={{ "--a": i * 45 + 14 + (i % 3) * 9 + "deg", "--s": .7 + (i * 5 % 4) * .25 } as CSSProperties} />)}
    </div>
  );
}

/** the splinters of the ground that start from the emblem's cross */
const Rays = () => (
  <svg className="rays" viewBox="-100 -100 200 200" focusable="false">
    {[[8, 5, 96], [38, 9, 74], [71, 4, 90], [104, 8, 70], [139, 6, 98], [172, 10, 78], [203, 5, 94], [236, 8, 72], [268, 5, 92], [299, 9, 76], [331, 4, 97]].map(([a, w, l], i) => (
      <path key={a} className={i % 3 === 1 ? "dim" : undefined} transform={`rotate(${a})`} d={`M0 0L${l} ${-w}L${l * .82} ${w}Z`} />
    ))}
  </svg>
);
