"use client";
import { X } from "@phosphor-icons/react/dist/ssr";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "motion/react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ANCHOR, NOSE_ANGLE, planeSize } from "@/lib/paper";
import { buildRoute, lengthAt } from "@/lib/route";
import { play } from "@/lib/sound";
import { useNoseFlip } from "./Flight";
import { Pip } from "./Pip";
import { usePrefs, useStill } from "./Prefs";

interface Geometry {
  d: string; width: number; height: number; size: number; offsetTop: number; heroEnd: number;
  keys: { y: number; length: number }[]; stops: { y: number; say: string }[];
}

/** Wraps the home page. After the hero, Pip flies a curly zig-zag past every section marked data-tour. */
export function Tour({ children }: { children: ReactNode }) {
  const still = useStill();
  const { pipHidden } = usePrefs();
  const flat = still || pipHidden;
  const root = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState<Geometry | null>(null);

  const measure = useCallback(() => {
    const el = root.current;
    const hero = el?.querySelector<HTMLElement>("[data-hero]");
    if (!el || !hero) return;
    const width = el.clientWidth;
    const viewport = window.innerHeight;
    const origin = el.getBoundingClientRect().top;
    const offsetTop = origin + window.scrollY;
    const heroBox = hero.getBoundingClientRect();
    // Page position where the hero releases the screen, measured like useScroll "end end".
    const heroEnd = heroBox.bottom + window.scrollY - viewport;
    const pad = el.querySelector<HTMLElement>("[data-landing]")?.getBoundingClientRect();
    const sections = [...el.querySelectorAll<HTMLElement>("[data-tour]")].map((s) => {
      const r = s.getBoundingClientRect();
      return { top: r.top - origin, bottom: r.bottom - origin, say: s.dataset.tour ?? "" };
    });
    const start = { x: width / 2, y: heroEnd + viewport * ANCHOR - offsetTop };
    // The last section is where Pip lands, so the route does not weave past it.
    const landing = pad && {
      x: width / 2,
      y: pad.top - origin,
      limit: document.documentElement.scrollHeight - viewport * (1 - ANCHOR) - offsetTop - 8,
    };
    const segments = buildRoute({ width, start, stops: landing ? sections.slice(0, -1) : sections, viewport, landing });
    const probe = document.createElementNS("http://www.w3.org/2000/svg", "path");
    let d = "";
    const keys = segments.map((s) => {
      d += `${s.cmd} `;
      probe.setAttribute("d", d);
      return { y: s.y, length: probe.getTotalLength() };
    });
    setGeo({ d, width, height: el.scrollHeight, size: planeSize(width), offsetTop, heroEnd, keys, stops: sections.map((s) => ({ y: s.top, say: s.say })) });
  }, []);

  // Sections arrive from the side opposite Pip as the reader reaches them.
  useEffect(() => {
    const el = root.current;
    if (flat || !el) return;
    const observer = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting && e.boundingClientRect.top > 0) continue;
        (e.target as HTMLElement).dataset.revealed = "";
        observer.unobserve(e.target);
      }
    }, { rootMargin: "0px 0px -25% 0px" });
    el.querySelectorAll<HTMLElement>("[data-tour]").forEach((s, i) => {
      s.dataset.from = i % 2 === 0 ? "right" : "left";
      if (s.getBoundingClientRect().top < window.innerHeight * 0.75) s.dataset.revealed = "";
      else observer.observe(s);
    });
    el.dataset.touring = "";
    return () => { observer.disconnect(); delete el.dataset.touring; delete el.dataset.landed; };
  }, [flat]);

  useEffect(() => {
    if (flat || !root.current) { setGeo(null); return; }
    let frame = 0;
    const later = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(measure); };
    later();
    const observer = new ResizeObserver(later);
    observer.observe(root.current);
    window.addEventListener("resize", later);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener("resize", later); };
  }, [flat, measure]);

  const land = useCallback((landed: boolean) => {
    if (!root.current) return;
    if (landed) root.current.dataset.landed = "";
    else delete root.current.dataset.landed;
  }, []);

  return (
    <div ref={root} className="relative overflow-x-clip">
      {children}
      {geo && !flat && <Flight geo={geo} onLand={land} />}
    </div>
  );
}

function Flight({ geo, onLand }: { geo: Geometry; onLand: (landed: boolean) => void }) {
  const path = useRef<SVGPathElement>(null);
  const { scrollY } = useScroll();
  const target = useTransform(scrollY, (s) => lengthAt(geo.keys, s + window.innerHeight * ANCHOR - geo.offsetTop));
  const length = useSpring(target, { stiffness: 140, damping: 28, restDelta: 0.5 });
  const point = (l: number) => path.current?.getPointAtLength(Math.max(0, l));
  const x = useTransform(length, (l) => (point(l)?.x ?? geo.width / 2) - geo.size / 2);
  const y = useTransform(length, (l) => (point(l)?.y ?? geo.keys[0]!.y) - geo.size / 2);
  const total = geo.keys[geo.keys.length - 1]!.length;
  const heading = (l: number) => {
    const a = point(l - 3);
    const b = point(l + 3);
    return a && b && l >= 1 ? (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI : 90;
  };
  const turn = (from: number, to: number) => ((((to - from) % 360) + 540) % 360) - 180;
  const flip = useNoseFlip();
  // The nose follows the path in the direction of scrolling, and levels out before touchdown.
  const rotate = useTransform(() => {
    const l = length.get();
    const h = heading(l) + flip.get();
    const t = Math.min(1, Math.max(0, (l - (total - 180)) / 180));
    return h + turn(h, 0) * t + NOSE_ANGLE;
  });
  // Bank: the wings narrow in tight turns.
  const bank = useTransform(length, (l) => (l > total - 60 ? 1 : 1 - Math.min(0.4, Math.abs(turn(heading(l - 14), heading(l + 14))) / 160)));
  useMotionValueEvent(length, "change", (l) => onLand(l >= total - 60));
  const trail = useTransform(y, (v) => v + geo.size / 2);

  const [flying, setFlying] = useState(false);
  const [stop, setStop] = useState(-1);
  const [quiet, setQuiet] = useState(false);
  const sync = useCallback((s: number) => {
    setFlying(s >= geo.heroEnd - 1);
    const line = s + window.innerHeight * ANCHOR - geo.offsetTop;
    setStop(s < geo.heroEnd ? -1 : geo.stops.reduce((found, st, i) => (st.y <= line ? i : found), -1));
  }, [geo]);
  useEffect(() => {
    // Start from where the reader already is, without flying there from the top.
    sync(window.scrollY);
    const here = lengthAt(geo.keys, window.scrollY + window.innerHeight * ANCHOR - geo.offsetTop);
    length.jump(here);
    onLand(here >= geo.keys[geo.keys.length - 1]!.length - 60);
  }, [geo, sync, length, onLand]);
  useMotionValueEvent(scrollY, "change", sync);

  // A whoosh each time the plane sets off for the next section.
  useEffect(() => { if (stop >= 0) play("whoosh"); }, [stop]);
  const say = geo.stops[stop]?.say;
  // Each note leaves after a few seconds so it does not sit over buttons.
  const [read, setRead] = useState("");
  useEffect(() => {
    if (!say) return;
    const timer = setTimeout(() => setRead(say), 5000);
    return () => clearTimeout(timer);
  }, [say]);
  return (
    <>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        <svg width={geo.width} height={geo.height} style={{ visibility: flying ? "visible" : "hidden" }}>
          <defs><clipPath id="trail"><motion.rect x={0} y={0} width={geo.width} height={trail} /></clipPath></defs>
          <path d={geo.d} fill="none" stroke="#000" strokeOpacity={0.16} strokeWidth={3.5} strokeDasharray="5 9" strokeLinecap="round" transform="translate(1 4)" clipPath="url(#trail)" />
          <path ref={path} d={geo.d} fill="none" stroke="#e5a400" strokeOpacity={0.9} strokeWidth={2.5} strokeDasharray="5 9" strokeLinecap="round" clipPath="url(#trail)" />
        </svg>
        <motion.div data-route-plane className="absolute left-0 top-0 drop-shadow-lg" style={{ x, y, rotate, width: geo.size, height: geo.size, visibility: flying ? "visible" : "hidden" }}>
          <motion.div className="size-full" style={{ scaleY: bank, rotate: 0 }}><Pip className="size-full" /></motion.div>
        </motion.div>
      </div>
      <AnimatePresence>
        {say && !quiet && read !== say && (
          <motion.aside aria-label="Pip's tour" key="bubble" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }}
            className="fixed inset-x-3 bottom-[calc(5.4rem+env(safe-area-inset-bottom))] z-30 mx-auto flex max-w-md items-center gap-3 rounded-[20px] bg-deep py-2 pl-4 pr-2 text-white shadow-xl ring-1 ring-white/15 lg:inset-x-auto lg:bottom-6 lg:right-6 lg:max-w-sm">
            <motion.p key={say} initial={{ opacity: 0, rotateX: -60 }} animate={{ opacity: 1, rotateX: 0 }} className="flex-1 font-note text-xl leading-snug">{say}</motion.p>
            <button type="button" onClick={() => setQuiet(true)} aria-label="Close Pip's tour notes" className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-white/15"><X size={20} /></button>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
