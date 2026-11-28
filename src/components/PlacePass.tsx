"use client";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { LayoutGroup, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { rupees } from "@/lib/format";
import type { Place } from "@/lib/places";
import { FoldPass, PAPER } from "./FoldPass";
import { PickButton } from "./Picker";

/** A destination as an origami pass: price on the stub; opened, the blurb, three highlights, the trip and a pick. */
export function PlacePass({ p, open, onToggle, tucked }: { p: Place; open: boolean; onToggle: () => void; tucked?: boolean }) {
  return (
    <FoldPass slug={p.slug} alt={`${p.name}, ${p.area}`} open={open} onToggle={onToggle} tucked={tucked}
      title={p.name} sub={`${p.area} · ${p.nights}N / ${p.nights + 1}D`}
      stub={<><strong className="text-sm tabular-nums">{rupees(p.price)}</strong><span className="text-[11px] text-slate">per person</span></>}>
      <p className="text-sm text-slate">{p.blurb}</p>
      <ul className="flex flex-wrap gap-1.5">{p.highlights.slice(0, 3).map((h) => <li key={h} className="rounded-full bg-sky px-2.5 py-1 text-xs">{h}</li>)}</ul>
      <div className="flex flex-wrap items-center gap-2">
        <Link href={`/destinations/${p.slug}`} className="btn btn-primary !min-h-11 flex-1">View the trip <ArrowRight size={18} weight="bold" /></Link>
        <PickButton place={p} long className="!min-h-11" />
      </div>
    </FoldPass>
  );
}

/** How far each folded pass tucks under the next, leaving the title and price of every pass in view. */
const TUCK = 16;

/**
 * A ticket wallet of origami passes: folded, they tuck into each other so a short list takes little room. Opening
 * one unfolds it in place and the passes below slide down to make space; one is open at a time.
 */
export function PassWallet({ places, className = "" }: { places: Place[]; className?: string }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <LayoutGroup>
      <ul className={className}>
        {places.map((p, i) => {
          // Below an open pass, leave a gap instead of tucking, so nothing covers its buttons.
          const gap = i === 0 ? 0 : open === places[i - 1]!.slug ? 10 : -TUCK;
          return (
            <motion.li key={p.slug} layout="position" transition={PAPER} className="relative" style={{ zIndex: i + 1, marginTop: gap }}>
              <PlacePass p={p} tucked={i > 0} open={open === p.slug} onToggle={() => setOpen(open === p.slug ? null : p.slug)} />
            </motion.li>
          );
        })}
      </ul>
    </LayoutGroup>
  );
}
