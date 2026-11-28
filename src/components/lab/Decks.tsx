"use client";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { AnimatePresence, motion, type PanInfo } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { rupees } from "@/lib/format";
import { photo } from "@/lib/site";
import type { Deck, Place } from "./data";
import { Frame, FrameHead, Modes, nightsDays, WideTicket } from "./Parts";

/** Each shelf shows this many, then a "see all" tile. */
export const PER_DECK = 8;

type Mode = "row" | "fan";

/** 2. Curated decks: the long list becomes six themed shelves, each swiped sideways. */
export function Decks({ decks }: { decks: Deck[] }) {
  const [mode, setMode] = useState<Mode>("row");
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <Modes label="Deck style" value={mode} onChange={setMode} options={[["row", "Sideways row"], ["fan", "Postcard fan"]]} />
      <Frame key={mode} note="(plus sideways swipes)">
        <FrameHead title="Find your kind of trip">Six shelves instead of one long list.</FrameHead>
        <div className="grid gap-7 pb-8">
          {decks.map((d) => mode === "row" ? <DeckRow key={d.id} deck={d} /> : <DeckFan key={d.id} deck={d} />)}
        </div>
      </Frame>
    </div>
  );
}

function DeckTitle({ deck, at }: { deck: Deck; at: number }) {
  const total = Math.min(deck.items.length, PER_DECK);
  return (
    <div className="flex items-end justify-between gap-3 px-4">
      <div className="min-w-0">
        <h4 className="font-display text-lg font-bold leading-tight">{deck.title}</h4>
        <p className="text-xs text-slate">{deck.note} · {deck.items.length} places</p>
      </div>
      <span className="shrink-0 rounded-full bg-paper px-2.5 py-1 text-xs font-bold tabular-nums shadow-[inset_0_0_0_1.5px_var(--line)]" aria-label={`Card ${at} of ${total}`}>{at} / {total}</span>
    </div>
  );
}

/** A sideways, snapping row of compact 16:10 tickets. Exported for the combined layout. */
export function DeckRow({ deck, onSeeAll }: { deck: Deck; onSeeAll?: () => void }) {
  const row = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(1);
  const shown = deck.items.slice(0, PER_DECK);
  const track = () => {
    const el = row.current;
    const first = el?.firstElementChild as HTMLElement | null;
    if (!el || !first) return;
    setAt(Math.min(shown.length, Math.round(el.scrollLeft / (first.offsetWidth + 12)) + 1));
  };
  return (
    <section className="grid gap-3" aria-label={deck.title}>
      <DeckTitle deck={deck} at={at} />
      <ul ref={row} onScroll={track} className="no-bar flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-1">
        {shown.map((p) => <li key={p.slug} className="grid w-[74%] shrink-0 snap-start"><WideTicket p={p} /></li>)}
        {deck.items.length > PER_DECK && (
          <li className="grid w-[40%] shrink-0 snap-start">
            <button type="button" onClick={onSeeAll} className="surface grid place-content-center gap-1 !rounded-[18px] p-4 text-center font-semibold">
              See all {deck.items.length}<ArrowRight size={20} weight="bold" className="mx-auto text-blue" />
            </button>
          </li>
        )}
      </ul>
    </section>
  );
}

/** A stack of postcards: swipe the top one away, or use the arrows. */
function DeckFan({ deck }: { deck: Deck }) {
  const shown = deck.items.slice(0, PER_DECK);
  const [at, setAt] = useState(0);
  const [dir, setDir] = useState(1);
  // A drag that ends on the card must not also open it.
  const dragged = useRef(false);
  const go = (step: number) => {
    setDir(step);
    setAt((i) => (i + step + shown.length) % shown.length);
  };
  const end = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60 || info.velocity.x < -400) go(1);
    else if (info.offset.x > 60 || info.velocity.x > 400) go(-1);
  };
  const behind = [1, 2].map((k) => shown[(at + k) % shown.length]).filter((p): p is Place => !!p);
  const top = shown[at];
  if (!top) return null;
  return (
    <section className="grid gap-3" aria-label={deck.title}>
      <DeckTitle deck={deck} at={at + 1} />
      <div className="relative mx-auto aspect-[4/3.35] w-[80%]">
        {behind.reverse().map((p, k) => (
          <div key={p.slug} aria-hidden="true" className="absolute inset-0 transition-transform duration-300"
            style={{ transform: k === 0 ? "translate(14px, 12px) rotate(5deg)" : "translate(-10px, 8px) rotate(-3.5deg)" }}>
            <Postcard p={p} />
          </div>
        ))}
        <AnimatePresence initial={false} custom={dir}>
          <motion.div key={top.slug} custom={dir} className="absolute inset-0 touch-pan-y" drag="x" dragSnapToOrigin
            onPointerDown={() => { dragged.current = false; }} onDragStart={() => { dragged.current = true; }} onDragEnd={end}
            onClickCapture={(e) => { if (dragged.current) { e.preventDefault(); e.stopPropagation(); } }}
            variants={{ out: (d: number) => ({ x: d > 0 ? -320 : 320, rotate: d > 0 ? -14 : 14, opacity: 0, transition: { duration: 0.32 } }) }}
            initial={{ opacity: 0, scale: 0.94, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0, x: 0, rotate: 0 }} exit="out"
            transition={{ type: "spring", stiffness: 300, damping: 28 }}>
            <Postcard p={top} live />
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="flex justify-center gap-3">
        <button type="button" onClick={() => go(-1)} aria-label={`Previous in ${deck.title}`} className="chip !size-10 !min-h-10 justify-center !p-0"><ArrowLeft size={18} weight="bold" /></button>
        <button type="button" onClick={() => go(1)} aria-label={`Next in ${deck.title}`} className="chip !size-10 !min-h-10 justify-center !p-0"><ArrowRight size={18} weight="bold" /></button>
      </div>
    </section>
  );
}

function Postcard({ p, live = false }: { p: Place; live?: boolean }) {
  const body = (
    <>
      <span className="relative block flex-1 overflow-hidden rounded-[6px] bg-line">
        <Image src={photo(p.slug)} alt={live ? `${p.name}, ${p.area}` : ""} fill sizes="320px" draggable={false} className="photo object-cover" />
      </span>
      <span className="flex items-baseline justify-between gap-2 px-1 pt-2">
        <span className="font-note text-2xl leading-none">{p.name}</span>
        <span className="text-xs"><strong className="text-sm">{rupees(p.price)}</strong> · {nightsDays(p.nights)}</span>
      </span>
    </>
  );
  const card = "on-paper flex h-full flex-col rounded-[10px] bg-[#fffdf8] p-2.5 shadow-[0_10px_24px_-14px_rgb(16_33_63/.55),0_0_0_1px_rgb(16_33_63/.06)]";
  return live
    ? <Link href={`/destinations/${p.slug}`} data-card draggable={false} className={card}>{body}</Link>
    : <span className={card}>{body}</span>;
}
