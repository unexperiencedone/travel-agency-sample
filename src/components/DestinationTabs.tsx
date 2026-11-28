"use client";
import { Check } from "@phosphor-icons/react/dist/ssr";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useState, ViewTransition, type KeyboardEvent } from "react";
import { rupees } from "@/lib/format";
import { photo } from "@/lib/site";
import type { Destination, Region } from "@/lib/types";
import { fromPrice } from "./DestinationCard";

const SHOWN = 8;

/** Popular places as a chest of drawers: pick a name on the left and that drawer slides out. */
export function DestinationTabs({ destinations, tour }: { destinations: Destination[]; tour: string }) {
  const [region, setRegion] = useState<Region>("india");
  const [picked, setPicked] = useState<Record<Region, number>>({ india: 0, world: 0 });
  const list = destinations.filter((d) => d.region === region);
  const shown = list.slice(0, SHOWN);
  const index = Math.min(picked[region], shown.length - 1);
  const open = shown[index];
  const choose = (i: number) => setPicked((p) => ({ ...p, [region]: i }));

  function keys(e: KeyboardEvent<HTMLDivElement>) {
    const last = shown.length - 1;
    const next = { ArrowDown: index === last ? 0 : index + 1, ArrowUp: index === 0 ? last : index - 1, Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    choose(next);
    e.currentTarget.querySelectorAll<HTMLButtonElement>("[role=tab]")[next]?.focus();
  }

  return (
    <section data-tour={tour} className="section" aria-labelledby="where-title">
      <div className="wrap grid gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="where-title">Popular right now</h2>
          <div role="group" aria-label="Region" className="flex gap-2">
            {(["india", "world"] as const).map((r) => (
              <button key={r} type="button" aria-pressed={region === r} onClick={() => setRegion(r)} className="chip">{r === "india" ? "Within India" : "Around the world"}</button>
            ))}
          </div>
        </div>

        {open && (
          <div className="grid grid-cols-[7.25rem_minmax(0,1fr)] items-stretch sm:grid-cols-[13rem_minmax(0,1fr)] lg:grid-cols-[17rem_minmax(0,1fr)]">
            {/* The cabinet sits above the tray, so the tray appears to come out from inside it. */}
            <div role="tablist" aria-orientation="vertical" aria-label="Popular places" onKeyDown={keys}
              className="relative z-10 grid auto-rows-fr gap-1.5 rounded-[20px] bg-[#10213f] p-1.5 shadow-[6px_0_18px_-8px_rgb(16_33_63/0.55)] sm:gap-2 sm:p-2">
              {shown.map((d, i) => {
                const on = i === index;
                return (
                  <motion.button key={d.slug} type="button" role="tab" id={`drawer-${d.slug}`} aria-selected={on} aria-controls="drawer-tray" tabIndex={on ? 0 : -1}
                    onClick={() => choose(i)} animate={{ x: on ? 10 : 0 }} whileTap={{ x: on ? 10 : 5 }} transition={{ type: "spring", stiffness: 420, damping: 26 }}
                    className={`flex min-h-11 items-center justify-between gap-1 rounded-xl px-2.5 text-left font-display text-[0.8125rem] font-bold leading-tight sm:min-h-14 sm:px-4 sm:text-lg ${
                      on ? "bg-marigold text-[#10213f] shadow-[0_3px_0_#c8920a,8px_6px_16px_-6px_rgb(0_0_0/0.5)]" : "bg-[#f3ead6] text-[#10213f] shadow-[inset_0_-3px_0_rgb(16_33_63/0.14)]"
                    }`}>
                    <span className="min-w-0 break-words">{d.name}</span>
                    {/* Drawer handle */}
                    <span aria-hidden="true" className="h-5 w-1.5 shrink-0 rounded-full bg-[#10213f]/45 sm:h-2 sm:w-8" />
                  </motion.button>
                );
              })}
            </div>

            <div id="drawer-tray" role="tabpanel" aria-labelledby={`drawer-${open.slug}`} className="grid min-w-0 overflow-hidden py-3 pr-1">
              <AnimatePresence mode="wait" initial={false}>
                <motion.article key={open.slug}
                  initial={{ x: "-103%" }} animate={{ x: 0, transition: { type: "spring", stiffness: 260, damping: 28 } }} exit={{ x: "-103%", transition: { duration: 0.16, ease: "easeIn" } }}
                  className="surface grid min-w-0 content-start overflow-hidden !rounded-l-none border-y-4 border-r-4 border-[#f3ead6] md:grid-cols-[1.25fr_1fr] md:content-stretch">
                  <ViewTransition name={`photo-${open.slug}`} share="morph" default="none">
                    <div className="relative h-32 bg-line sm:h-64 md:h-full md:min-h-80">
                      <Image src={photo(open.slug)} alt={`${open.name}, ${open.area}`} fill sizes="(min-width: 768px) 40vw, 65vw" className="photo object-cover" />
                    </div>
                  </ViewTransition>
                  <div className="grid content-center gap-2 p-3 pl-5 sm:gap-3 sm:p-5 sm:pl-7">
                    <div>
                      <h3 className="text-2xl sm:text-3xl">{open.name}</h3>
                      <p className="text-sm leading-snug text-slate sm:text-base">{open.blurb}</p>
                    </div>
                    <ul className="hidden gap-1.5 sm:grid">
                      {open.highlights.map((h) => <li key={h} className="flex items-center gap-2"><Check size={18} weight="bold" className="shrink-0 text-blue" />{h}</li>)}
                    </ul>
                    <p className="tear pt-2 text-sm text-slate sm:pt-3">
                      <strong className="block font-display text-2xl text-ink">{rupees(fromPrice(open))}</strong>
                      per person, {open.nights} nights, sample
                    </p>
                    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                      <Link href={`/plan?destination=${open.slug}`} className="btn btn-primary !px-3 sm:!min-h-11">Plan my trip</Link>
                      <Link href={`/destinations/${open.slug}`} className="btn btn-quiet !px-3 sm:!min-h-11">View details</Link>
                    </div>
                  </div>
                </motion.article>
              </AnimatePresence>
            </div>
          </div>
        )}
        <Link href={`/explore?region=${region}`} className="btn btn-quiet justify-self-start">See all {list.length} destinations</Link>
      </div>
    </section>
  );
}
