"use client";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { MOODS } from "@/lib/site";
import type { Destination } from "@/lib/types";
import { DestinationCard } from "./DestinationCard";
import { useMood } from "./Mood";
import { SideScroller } from "./SideScroller";

export function MoodPicker({ destinations, tour }: { destinations: Destination[]; tour: string }) {
  const { mood, setMood } = useMood();
  const matches = destinations.filter((d) => d.moods.includes(mood)).slice(0, 8);
  return (
    <section data-tour={tour} className="section" aria-labelledby="mood-title">
      <div className="wrap grid min-w-0 gap-5">
        <h2 id="mood-title">Start with a mood</h2>
        <div role="group" aria-label="Choose a mood" className="rail no-bar !-my-1 !mx-0 !gap-2 !px-0 !py-1 sm:flex-wrap">
          {MOODS.map((m) => (
            <button key={m.id} type="button" aria-pressed={mood === m.id} onClick={() => setMood(m.id)} className="chip">{m.label}</button>
          ))}
        </div>
        <div className="min-w-0">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={mood} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }}>
              <SideScroller label="Matching destinations">
                {matches.map((d) => (
                  <li key={d.slug} className="grid w-[72vw] max-w-[19rem]"><DestinationCard d={d} sizes="19rem" morph={false} /></li>
                ))}
              </SideScroller>
            </motion.div>
          </AnimatePresence>
        </div>
        <Link href={`/explore?mood=${mood}`} className="inline-flex min-h-11 items-center justify-self-start font-semibold text-blue underline underline-offset-4">All {MOODS.find((m) => m.id === mood)!.label.toLowerCase()} destinations</Link>
      </div>
    </section>
  );
}
