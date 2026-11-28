"use client";
import { ArrowUp, X } from "@phosphor-icons/react/dist/ssr";
import { motion, type PanInfo } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { rupees } from "@/lib/format";
import { photo } from "@/lib/site";
import { play } from "@/lib/sound";
import { Sheet } from "../Sheet";
import type { Place } from "./data";
import { Frame, Modes, nightsDays } from "./Parts";

type Order = "budget" | "region";
const BANDS: [number, string][] = [[15000, "Under 15k"], [25000, "15–25k"], [40000, "25–40k"], [Infinity, "40k+"]];
const MAX_PICKS = 4;
/** Cards behind the front one whose top edges peek out. */
const DEPTH = 4;
const SPRING = { type: "spring", stiffness: 340, damping: 30, mass: 0.8 } as const;

/**
 * 8. Rolodex: one card in front with the next few peeking behind it, flipped through by sliding a thumb along a
 * tick-mark dial just above the bottom bar. Swipe a card up to fold it into a shortlist, then compare side by side.
 */
export function Rolodex({ places }: { places: Place[] }) {
  const [order, setOrder] = useState<Order>("budget");
  const [at, setAt] = useState(0);
  const [picks, setPicks] = useState<string[]>([]);
  const [tucking, setTucking] = useState<string | null>(null);
  const [compare, setCompare] = useState(false);

  const { cards, groups } = useMemo(() => {
    const byPrice = [...places].sort((a, b) => a.price - b.price);
    const cards = order === "budget" ? byPrice : [...byPrice.filter((p) => p.region === "india"), ...byPrice.filter((p) => p.region === "world")];
    const label = (p: Place) => (order === "budget" ? BANDS.find(([max]) => p.price < max)![1] : p.region === "india" ? "India" : "Abroad");
    const groups: { label: string; start: number }[] = [];
    cards.forEach((p, i) => { if (groups.at(-1)?.label !== label(p)) groups.push({ label: label(p), start: i }); });
    return { cards, groups };
  }, [places, order]);

  const go = (i: number) => {
    const next = Math.max(0, Math.min(cards.length - 1, i));
    if (next !== at) { setAt(next); play("tap"); }
  };
  const tuck = (p: Place) => {
    if (picks.includes(p.slug) || picks.length >= MAX_PICKS) return;
    setTucking(p.slug);
    play("swish");
  };
  const tucked = () => {
    if (tucking) setPicks((s) => [...s, tucking]);
    setTucking(null);
    go(at + 1);
  };
  const front = cards[at]!;
  const chosen = picks.map((s) => places.find((p) => p.slug === s)).filter((p): p is Place => !!p);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <Frame scrolls={false}>
        <div className="grid h-full grid-rows-[auto_minmax(0,1fr)_auto]">
          <div className="flex items-center justify-between gap-3 px-4 pb-1 pt-3">
            <p className="text-sm"><strong className="tabular-nums">{at + 1}</strong> <span className="text-slate">of {cards.length}</span></p>
            <button type="button" disabled={!chosen.length} onClick={() => setCompare(true)}
              className="chip !min-h-9 !text-sm disabled:opacity-50" aria-label={`Shortlist, ${chosen.length} of ${MAX_PICKS}. Compare`}>
              Shortlist <span className="grid size-6 place-items-center rounded-full bg-marigold text-xs font-bold text-[#10213f]">{chosen.length}</span>
            </button>
          </div>

          <div className="relative min-h-0" style={{ perspective: 1100 }}>
            {cards.map((p, i) => {
              const k = i - at;
              if (k < -1 || k > DEPTH) return null;
              return <Card key={p.slug} p={p} k={k} picked={picks.includes(p.slug)} full={picks.length >= MAX_PICKS}
                tucking={tucking === p.slug} onTuck={() => tuck(p)} onTucked={tucked} />;
            })}
          </div>

          {/* Everything you touch sits in the bottom third, in easy reach of a thumb. */}
          <div className="grid gap-2 border-t border-line bg-paper px-3 pb-3 pt-2">
            <div className="flex items-center justify-between gap-2">
              <Modes label="Dial order" value={order} onChange={(v) => { setOrder(v); setAt(0); }} options={[["budget", "By budget"], ["region", "By region"]]} />
            </div>
            <Dial count={cards.length} at={at} groups={groups} onChange={go} name={front.name} />
          </div>
        </div>
      </Frame>

      <Sheet open={compare} onClose={() => setCompare(false)} title="Your shortlist">
        {chosen.length ? (
          <div className="grid gap-4">
            <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${chosen.length}, minmax(0, 1fr))` }}>
              {chosen.map((p) => (
                <div key={p.slug} className="grid content-start gap-2 text-sm">
                  <span className="relative block aspect-square overflow-hidden rounded-[10px] bg-line"><Image src={photo(p.slug)} alt="" fill sizes="120px" className="photo object-cover" /></span>
                  <strong className="font-display leading-tight">{p.name}</strong>
                  <span className="text-slate">{nightsDays(p.nights)}</span>
                  <strong>{rupees(p.price)}</strong>
                  <span className="text-xs text-slate">{rupees(Math.round(p.price / p.nights))} a night</span>
                  <button type="button" onClick={() => setPicks((s) => s.filter((x) => x !== p.slug))} className="flex items-center gap-1 text-xs font-semibold text-blue"><X size={12} weight="bold" /> Remove</button>
                </div>
              ))}
            </div>
            <p className="text-sm text-slate">On the real site this shortlist would become a Foldlink the group can vote on.</p>
          </div>
        ) : <p className="text-slate">Nothing here yet. Swipe a card up to add it.</p>}
      </Sheet>
    </div>
  );
}

function Card({ p, k, picked, full, tucking, onTuck, onTucked }: { p: Place; k: number; picked: boolean; full: boolean; tucking: boolean; onTuck: () => void; onTucked: () => void }) {
  const dragged = useRef(false);
  // In front: flat. Behind: smaller, higher and dimmer, so only a top edge shows. Already passed: flipped over the top.
  const pose = tucking
    ? { y: -420, scale: 0.18, rotateX: 55, rotate: -8, opacity: 0, filter: "brightness(1)" }
    : k < 0
      ? { y: -60, scale: 1, rotateX: 82, rotate: 0, opacity: 0, filter: "brightness(1)" }
      : { y: -k * 13, scale: 1 - k * 0.045, rotateX: 0, rotate: 0, opacity: k === DEPTH ? 0 : 1, filter: `brightness(${1 - k * 0.07})` };
  const end = (_: unknown, info: PanInfo) => { if (info.offset.y < -80 || info.velocity.y < -500) onTuck(); };
  const live = k === 0 && !tucking;
  return (
    <motion.div className="absolute inset-x-4 bottom-3 top-12 will-change-transform" style={{ zIndex: 20 - k, transformOrigin: "50% 0%", pointerEvents: live ? "auto" : "none" }}
      initial={false} animate={pose} transition={tucking ? { duration: 0.45, ease: [0.4, 0, 0.2, 1] } : SPRING}
      onAnimationComplete={() => { if (tucking) onTucked(); }}
      drag={live ? "y" : false} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0.6, bottom: 0.08 }}
      onPointerDown={() => { dragged.current = false; }} onDragStart={() => { dragged.current = true; }} onDragEnd={end}
      onClickCapture={(e) => { if (dragged.current) { e.preventDefault(); e.stopPropagation(); } }}
      aria-hidden={k !== 0}>
      <div data-card={k === 0 ? "" : undefined} className="surface flex h-full flex-col overflow-hidden !rounded-[20px] shadow-[0_-6px_16px_-10px_rgb(16_33_63/.5)]">
        <Link href={`/destinations/${p.slug}`} draggable={false} tabIndex={k === 0 ? 0 : -1} className="relative block min-h-0 flex-1 bg-line">
          <Image src={photo(p.slug)} alt={`${p.name}, ${p.area}`} fill sizes="360px" draggable={false} className="photo object-cover" />
          {picked && <span className="absolute left-3 top-3 rounded-full bg-marigold px-2.5 py-1 text-xs font-bold text-[#10213f]">In your shortlist</span>}
        </Link>
        <div className="grid gap-1.5 p-4">
          <div className="flex items-baseline justify-between gap-3">
            <strong className="truncate font-display text-xl">{p.name}</strong>
            <strong className="shrink-0">{rupees(p.price)}</strong>
          </div>
          <p className="line-clamp-1 text-sm text-slate">{p.blurb}</p>
          <div className="tear flex items-center justify-between pt-2 text-xs text-slate">
            <span>{p.area} · {nightsDays(p.nights)}</span>
            <button type="button" tabIndex={k === 0 ? 0 : -1} onClick={onTuck} disabled={picked || full} className="flex items-center gap-1 font-semibold text-blue disabled:text-slate">
              <ArrowUp size={14} weight="bold" /> {picked ? "Shortlisted" : full ? "Shortlist full" : "Swipe up to shortlist"}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/** A ruler of tick marks, one per trip. Drag anywhere along it; taller ticks start each group. */
function Dial({ count, at, groups, onChange, name }: { count: number; at: number; groups: { label: string; start: number }[]; onChange: (i: number) => void; name: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [held, setHeld] = useState(false);
  const pick = (x: number) => {
    const r = ref.current!.getBoundingClientRect();
    onChange(Math.round(((x - r.left) / r.width) * (count - 1)));
  };
  const down = (e: PointerEvent<HTMLDivElement>) => { e.currentTarget.setPointerCapture(e.pointerId); setHeld(true); pick(e.clientX); };
  const move = (e: PointerEvent<HTMLDivElement>) => { if (held) pick(e.clientX); };
  const key = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 }[e.key];
    if (step) { e.preventDefault(); onChange(at + step); }
    if (e.key === "Home") onChange(0);
    if (e.key === "End") onChange(count - 1);
  };
  const pos = (i: number) => `${(i / (count - 1)) * 100}%`;
  return (
    <div className="grid gap-1 px-2">
      <div className="relative h-7 text-[10px] font-semibold leading-none text-slate">
        {/* A label that would collide with the one before it drops to a second line. */}
        {groups.map((g, n) => {
          const low = n > 0 && (g.start - groups[n - 1]!.start) / count < 0.16 && n % 2 === 1;
          return <span key={g.label} className={`absolute whitespace-nowrap border-l border-slate/50 pl-1 ${low ? "top-3.5" : "top-0"}`} style={{ left: pos(g.start) }}>{g.label}</span>;
        })}
      </div>
      <div ref={ref} role="slider" tabIndex={0} aria-label="Flip through trips" aria-valuemin={1} aria-valuemax={count} aria-valuenow={at + 1} aria-valuetext={`${at + 1} of ${count}, ${name}`}
        onPointerDown={down} onPointerMove={move} onPointerUp={() => setHeld(false)} onPointerCancel={() => setHeld(false)} onKeyDown={key}
        className="relative h-12 cursor-ew-resize touch-none rounded-[10px] bg-sky outline-offset-2">
        {Array.from({ length: count }, (_, i) => {
          const major = groups.some((g) => g.start === i);
          const d = Math.abs(i - at);
          return <span key={i} aria-hidden="true" className={`absolute bottom-2 w-[2px] -translate-x-1/2 rounded-full transition-[height,background-color] duration-150 ${i === at ? "bg-marigold" : major ? "bg-ink/60" : "bg-slate/45"}`}
            style={{ left: pos(i), height: i === at ? 30 : d === 1 ? 20 : major ? 18 : 12 }} />;
        })}
        <motion.span aria-hidden="true" className="absolute top-0 size-2 -translate-x-1/2 rounded-full bg-marigold" animate={{ left: pos(at), scale: held ? 1.6 : 1 }} transition={SPRING} />
      </div>
    </div>
  );
}
