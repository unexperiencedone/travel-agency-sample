"use client";
import { ArrowsClockwise } from "@phosphor-icons/react/dist/ssr";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type RefObject } from "react";
import { rupees } from "@/lib/format";
import { photo } from "@/lib/site";
import { useMood } from "./Mood";

export interface Postcard { slug: string; name: string; moods: string[]; nights: number; price: number }

function useDeck(cards: Postcard[]) {
  const { mood } = useMood();
  const [turn, setTurn] = useState(0);
  const matches = cards.filter((c) => c.moods.includes(mood));
  const at = (i: number) => matches[(turn * 3 + i) % Math.max(1, matches.length)];
  return { at, count: matches.length, shuffle: () => setTurn((t) => t + 1) };
}

const SPOTS = [
  { className: "left-0 top-0 w-[min(50%,27vh)]", tilt: -7 },
  { className: "right-0 top-[17%] w-[min(48%,26vh)]", tilt: 6 },
  { className: "bottom-1 left-[8%] w-[min(50%,27vh)]", tilt: -2 },
];

/** Wide screens: photos taped to the sheet that can be picked up and moved around. */
export function PostcardTable({ cards, bounds }: { cards: Postcard[]; bounds: RefObject<HTMLElement | null> }) {
  const { at, shuffle } = useDeck(cards);
  const dragged = useRef(false);
  const [top, setTop] = useState("");
  return (
    <div className="hidden h-full min-h-0 grid-rows-[1fr_auto] gap-2 lg:grid">
      <div className="relative min-h-0">
      <AnimatePresence>
        {SPOTS.map((spot, i) => {
          const c = at(i);
          return c && (
            <motion.div key={`${c.slug}-${i}`} drag dragConstraints={bounds} dragElastic={0.12} dragMomentum={false}
              onPointerDown={() => { dragged.current = false; setTop(c.slug); }} onDragStart={() => { dragged.current = true; }}
              initial={{ opacity: 0, y: -26, rotate: spot.tilt * 2.4 }} animate={{ opacity: 1, y: 0, rotate: spot.tilt }} exit={{ opacity: 0, y: 30, rotate: -spot.tilt }}
              whileHover={{ scale: 1.04 }} whileDrag={{ scale: 1.08, rotate: 0 }} transition={{ type: "spring", stiffness: 220, damping: 22, delay: i * 0.05 }}
              className={`absolute cursor-grab touch-none select-none active:cursor-grabbing ${spot.className} ${top === c.slug ? "z-10" : ""}`}>
              <Link href={`/destinations/${c.slug}`} draggable={false} onClick={(e) => { if (dragged.current) e.preventDefault(); }}
                className="block bg-white p-2 pb-1 shadow-[0_10px_24px_-8px_rgb(16_33_63/0.5)]">
                <span className="relative block aspect-[4/3] bg-line">
                  <Image src={photo(c.slug)} alt="" fill sizes="16rem" draggable={false} className="photo object-cover" />
                </span>
                <span className="flex items-baseline justify-between gap-2 px-1 py-1">
                  <span className="font-note text-2xl font-bold leading-none">{c.name}</span>
                  <span className="text-xs font-semibold text-slate">{rupees(c.price)}</span>
                </span>
              </Link>
            </motion.div>
          );
        })}
      </AnimatePresence>
      </div>
      <div className="flex items-center justify-between gap-3">
        <p className="font-note text-xl text-slate">Drag them around</p>
        <button type="button" onClick={shuffle} className="btn btn-primary"><ArrowsClockwise size={20} weight="bold" />Shuffle</button>
      </div>
    </div>
  );
}

/** Rows that a short phone screen has no room for are left out. */
const ROWS = [
  { className: "", tilt: -1.2 },
  { className: "[@media(max-height:567px)]:hidden", tilt: 1 },
  { className: "[@media(max-height:649px)]:hidden", tilt: -0.6 },
];

/** Phones: up to three postcards. Swipe them or press the button for other places. */
export function PostcardStrip({ cards }: { cards: Postcard[] }) {
  const { at, shuffle, count } = useDeck(cards);
  const dragged = useRef(false);
  const shown = ROWS.slice(0, count).map((row, i) => ({ ...row, card: at(i)! }));
  if (!shown.length) return null;
  return (
    <div className="flex w-full items-center gap-2 lg:hidden">
      <motion.ul key={shown.map((s) => s.card.slug).join()} aria-label="Places for this mood" drag="x" dragSnapToOrigin dragElastic={0.5} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }}
        onPointerDown={() => { dragged.current = false; }} onDragStart={() => { dragged.current = true; }}
        onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 60 && count > 1) shuffle(); }} className="grid min-w-0 flex-1 touch-pan-y gap-2">
        {shown.map(({ card: c, className, tilt }) => (
          <li key={c.slug} className={className} style={{ rotate: `${tilt}deg` }}>
            <Link href={`/destinations/${c.slug}`} draggable={false} onClick={(e) => { if (dragged.current) e.preventDefault(); }}
              className="flex items-center gap-3 bg-white p-1.5 shadow-[0_10px_22px_-10px_rgb(16_33_63/0.55)]">
              <span className="relative size-14 shrink-0 bg-line [@media(max-width:359px)]:size-11"><Image src={photo(c.slug)} alt="" fill sizes="56px" draggable={false} className="photo object-cover" /></span>
              <span className="min-w-0">
                <span className="block truncate font-note text-2xl font-bold leading-none">{c.name}</span>
                <span className="block whitespace-nowrap text-xs font-semibold text-slate [@media(max-width:359px)]:text-[0.625rem]">{c.nights} nights from {rupees(c.price)}</span>
              </span>
            </Link>
          </li>
        ))}
      </motion.ul>
      <button type="button" onClick={shuffle} aria-label="Show other places" className="grid size-12 shrink-0 place-items-center rounded-full bg-marigold text-[#10213f] active:scale-95"><ArrowsClockwise size={22} weight="bold" /></button>
    </div>
  );
}
