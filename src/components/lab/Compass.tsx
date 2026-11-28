"use client";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { AnimatePresence, motion, type PanInfo } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { rupees } from "@/lib/format";
import { photo } from "@/lib/site";
import { play } from "@/lib/sound";
import type { Place } from "./data";
import { Frame, nightsDays } from "./Parts";

const SPRING = { type: "spring", stiffness: 320, damping: 28 } as const;
/** How far from the puck, on a 0–1 pad, a trip still counts as a match. */
const REACH = 0.2;
const MOST = 8;
const LENGTHS = [["any", "Any length", () => true], ["short", "2–4N", (n: number) => n <= 4], ["mid", "5–6N", (n: number) => n >= 5 && n <= 6], ["long", "7N+", (n: number) => n >= 7]] as const;
type Length = (typeof LENGTHS)[number][0];

/** Where each trip sits on the pad: x is how its price ranks (cheapest left), y is its pace (slowest at the bottom). */
function plot(places: Place[]) {
  const ranked = [...places].sort((a, b) => a.price - b.price);
  const raw = (p: Place) => {
    const has = (m: string) => (p.moods.includes(m) ? 1 : 0);
    return has("wild") + 0.7 * has("city") - has("slow") - 0.7 * has("soulful") - 0.3 * has("romantic") - 0.3 * has("beach");
  };
  const scores = places.map(raw);
  const lo = Math.min(...scores);
  const hi = Math.max(...scores);
  return places.map((p) => {
    // A small fixed nudge per place so trips with the same score do not sit exactly on top of each other.
    const nudge = ([...p.slug].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 997, 7) / 997 - 0.5) * 0.12;
    return { p, x: ranked.indexOf(p) / (places.length - 1), y: Math.min(1, Math.max(0, (raw(p) - lo) / (hi - lo || 1) + nudge)) };
  });
}

/**
 * 9. Vibe compass: filtering is the interface. Drag one puck across a pad of budget against pace and the deck
 * deals itself down to the handful of trips nearby, which are then easy to swipe through.
 */
export function Compass({ places }: { places: Place[] }) {
  const dots = useMemo(() => plot(places), [places]);
  const [puck, setPuck] = useState({ x: 0.3, y: 0.35 });
  const [length, setLength] = useState<Length>("any");
  const [at, setAt] = useState(0);
  const fits = LENGTHS.find(([id]) => id === length)![2];

  const near = dots
    .filter((d) => fits(d.p.nights))
    .map((d) => ({ ...d, far: Math.hypot(d.x - puck.x, d.y - puck.y) }))
    .sort((a, b) => a.far - b.far);
  const inReach = near.filter((d) => d.far <= REACH);
  // Never a dead end: if nothing is close, show the three nearest and say so.
  const matches = (inReach.length ? inReach : near.slice(0, 3)).slice(0, MOST).map((d) => d.p);
  const key = matches.map((p) => p.slug).join();
  const shown = Math.min(at, Math.max(0, matches.length - 1));

  const move = (x: number, y: number) => {
    setPuck({ x: Math.min(1, Math.max(0, x)), y: Math.min(1, Math.max(0, y)) });
    setAt(0);
  };

  return (
    <Frame scrolls={false}>
      <div className="grid h-full grid-rows-[auto_minmax(0,1fr)_auto]">
        <div className="flex items-baseline justify-between gap-3 px-4 pb-1 pt-3">
          <p className="text-sm"><span className="text-slate">{places.length} trips →</span> <strong className="tabular-nums">{matches.length}</strong> {inReach.length ? (matches.length === 1 ? "match" : "matches") : "closest"}</p>
          {matches.length > 0 && <p className="text-xs font-bold tabular-nums text-slate">{shown + 1} / {matches.length}</p>}
        </div>

        <div className="relative min-h-0 overflow-hidden">
          <AnimatePresence mode="popLayout">
            <motion.div key={key} className="absolute inset-0" exit={{ opacity: 0, y: 30, transition: { duration: 0.15 } }}>
              {matches.map((p, i) => {
                // Only the front card and the two under it are drawn.
                const k = (i - shown + matches.length) % matches.length;
                if (k > 2) return null;
                return <Dealt key={p.slug} p={p} k={k} i={i} live={k === 0} onSwipe={(d) => { setAt((shown + d + matches.length) % matches.length); play("tap"); }} />;
              })}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="grid gap-2 border-t border-line bg-paper px-3 pb-3 pt-2">
          <div className="flex items-center justify-between gap-2">
            <button type="button" onClick={() => setAt((shown - 1 + matches.length) % matches.length)} aria-label="Previous match" className="chip !size-9 !min-h-9 justify-center !p-0"><ArrowLeft size={16} weight="bold" /></button>
            <div role="group" aria-label="Trip length" className="no-bar flex gap-1 overflow-x-auto">
              {LENGTHS.map(([id, label]) => <button key={id} type="button" aria-pressed={length === id} onClick={() => { setLength(id); setAt(0); }} className="chip !min-h-8 shrink-0 !px-2.5 !text-xs">{label}</button>)}
            </div>
            <button type="button" onClick={() => setAt((shown + 1) % matches.length)} aria-label="Next match" className="chip !size-9 !min-h-9 justify-center !p-0"><ArrowRight size={16} weight="bold" /></button>
          </div>
          <Pad dots={dots} puck={puck} lit={new Set(matches.map((p) => p.slug))} onMove={move} />
        </div>
      </div>
    </Frame>
  );
}

/** One card in the dealt pile. Cards arrive from below with a little spin, as if dealt from the pad. */
function Dealt({ p, k, i, live, onSwipe }: { p: Place; k: number; i: number; live: boolean; onSwipe: (dir: number) => void }) {
  const dragged = useRef(false);
  const tilt = [-4, 3.5, -2.5][k] ?? 0;
  const end = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60 || info.velocity.x < -400) onSwipe(1);
    else if (info.offset.x > 60 || info.velocity.x > 400) onSwipe(-1);
  };
  return (
    <motion.div className="absolute inset-x-7 bottom-3 top-2" style={{ zIndex: 10 - k, pointerEvents: live ? "auto" : "none" }}
      initial={{ y: 380, rotate: i % 2 ? 14 : -14, opacity: 0 }}
      animate={{ y: k * 7, x: k * 6, rotate: k ? tilt : 0, scale: 1 - k * 0.04, opacity: 1, transition: { ...SPRING, delay: i * 0.05 } }}
      drag={live ? "x" : false} dragSnapToOrigin onPointerDown={() => { dragged.current = false; }} onDragStart={() => { dragged.current = true; }} onDragEnd={end}
      onClickCapture={(e) => { if (dragged.current) { e.preventDefault(); e.stopPropagation(); } }} aria-hidden={!live}>
      <Link href={`/destinations/${p.slug}`} data-card={live ? "" : undefined} draggable={false} tabIndex={live ? 0 : -1}
        className="on-paper flex h-full flex-col rounded-[12px] bg-[#fffdf8] p-2.5 shadow-[0_12px_26px_-14px_rgb(16_33_63/.6),0_0_0_1px_rgb(16_33_63/.06)]">
        <span className="relative block min-h-0 flex-1 overflow-hidden rounded-[7px] bg-line">
          <Image src={photo(p.slug)} alt={live ? `${p.name}, ${p.area}` : ""} fill sizes="320px" draggable={false} className="photo object-cover" />
        </span>
        <span className="grid gap-0.5 px-1 pt-2">
          <span className="flex items-baseline justify-between gap-2">
            <span className="truncate font-note text-2xl leading-none">{p.name}</span>
            <strong className="shrink-0 text-sm">{rupees(p.price)}</strong>
          </span>
          <span className="flex justify-between gap-2 text-xs opacity-70"><span className="truncate">{p.blurb}</span><span className="shrink-0">{nightsDays(p.nights)}</span></span>
        </span>
      </Link>
    </motion.div>
  );
}

/** The pad: every trip is a dot; the puck's circle lights up the ones it reaches. Tap, drag or use the arrow keys. */
function Pad({ dots, puck, lit, onMove }: { dots: { p: Place; x: number; y: number }[]; puck: { x: number; y: number }; lit: Set<string>; onMove: (x: number, y: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const held = useRef(false);
  const last = useRef("");
  const at = (e: PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    onMove((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height);
  };
  const key = (e: KeyboardEvent) => {
    const step = { ArrowRight: [0.05, 0], ArrowLeft: [-0.05, 0], ArrowUp: [0, 0.05], ArrowDown: [0, -0.05] }[e.key];
    if (step) { e.preventDefault(); onMove(puck.x + step[0]!, puck.y + step[1]!); }
  };
  // A soft tick whenever the set of matches changes under the thumb.
  const now = [...lit].join();
  useEffect(() => {
    if (last.current && held.current && now !== last.current) play("tap");
    last.current = now;
  }, [now]);
  const budget = puck.x < 0.34 ? "lower budget" : puck.x < 0.67 ? "middle budget" : "higher budget";
  const pace = puck.y < 0.34 ? "slow pace" : puck.y < 0.67 ? "easy pace" : "lively pace";
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-1.5 gap-y-1">
      <span className="row-span-1 self-stretch text-[10px] font-semibold text-slate [writing-mode:vertical-rl] rotate-180 text-center">Slow ← Pace → Lively</span>
      <div ref={ref} role="slider" tabIndex={0} aria-label="Budget and pace" aria-valuetext={`${budget}, ${pace}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(puck.x * 100)}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); held.current = true; at(e); }}
        onPointerMove={(e) => { if (held.current) at(e); }} onPointerUp={() => { held.current = false; }} onPointerCancel={() => { held.current = false; }} onKeyDown={key}
        className="relative h-[9.5rem] cursor-crosshair touch-none overflow-hidden rounded-[14px] bg-sky shadow-[inset_0_0_0_1.5px_var(--line)] outline-offset-2">
        <span aria-hidden="true" className="absolute inset-y-0 left-1/3 border-l border-dashed border-line" />
        <span aria-hidden="true" className="absolute inset-y-0 left-2/3 border-l border-dashed border-line" />
        <span aria-hidden="true" className="absolute inset-x-0 top-1/2 border-t border-dashed border-line" />
        {dots.map((d) => (
          <span key={d.p.slug} aria-hidden="true" className={`absolute size-2 -translate-x-1/2 translate-y-1/2 rounded-full transition-[background-color,transform] duration-200 ${lit.has(d.p.slug) ? "scale-125 bg-marigold" : "bg-slate/40"}`}
            style={{ left: `${d.x * 100}%`, bottom: `${d.y * 100}%` }} />
        ))}
        <motion.span aria-hidden="true" className="pointer-events-none absolute -translate-x-1/2 translate-y-1/2 rounded-[50%] border-2 border-marigold bg-marigold/15"
          style={{ width: `${REACH * 200}%`, height: `${REACH * 200}%` }}
          initial={false} animate={{ left: `${puck.x * 100}%`, bottom: `${puck.y * 100}%` }} transition={SPRING} />
        <motion.span aria-hidden="true" className="pointer-events-none absolute size-6 -translate-x-1/2 translate-y-1/2 rounded-full border-[3px] border-white bg-marigold shadow-md"
          initial={false} animate={{ left: `${puck.x * 100}%`, bottom: `${puck.y * 100}%` }} transition={SPRING} />
      </div>
      <span />
      <span className="flex justify-between text-[10px] font-semibold text-slate"><span>Lower budget</span><span>Budget</span><span>Higher</span></span>
    </div>
  );
}
