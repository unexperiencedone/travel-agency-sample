"use client";
import { ArrowRight, Check, X } from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { useMemo, useRef, useState } from "react";
import { rupees } from "@/lib/format";
import { budgetLine, decks, type Deck, type Place } from "@/lib/places";
import { photo, themePhoto, TRAVELLER_TYPES } from "@/lib/site";
import { PickButton } from "./Picker";

/** Each shelf shows this many, then a "see all" tile. */
const PER_SHELF = 8;
/** Only two shelves on the home page, each opening Explore on the matching mood for the rest. */
const SHELVES: { id: string; mood: string }[] = [{ id: "hills", mood: "wild" }, { id: "coast", mood: "beach" }];
/** Keeps the shelves from showing the same places: beach places stay on the coast shelf. */
const SKIP: Record<string, (p: Place) => boolean> = { hills: (p) => p.moods.includes("beach") };

/**
 * Two themed shelves of trips that swipe sideways, with "Who is coming along?" just above them: choosing a group
 * narrows both shelves right below it.
 */
export function TripMix({ places, tour }: { places: Place[]; tour?: string }) {
  const [who, setWho] = useState("");
  const shelves = useMemo(() => {
    const all = decks(places, budgetLine(places));
    return SHELVES.flatMap((s) => {
      const deck = all.find((d) => d.id === s.id);
      if (!deck) return [];
      const skip = SKIP[s.id];
      const items = deck.items.filter((p) => !skip?.(p) && (!who || p.goodFor.includes(who)));
      return [{ deck: { ...deck, items }, mood: s.mood }];
    });
  }, [places, who]);
  const label = TRAVELLER_TYPES.find((t) => t.id === who)?.label;

  return (
    <section data-tour={tour} className="section" aria-labelledby="mix-title">
      <div className="wrap flex flex-wrap items-end justify-between gap-3 pb-5">
        <div className="grid gap-1">
          <h2 id="mix-title">Find your kind of trip</h2>
          <p aria-live="polite" className="flex flex-wrap items-center gap-2 text-slate">
            {label ? <>Showing trips that suit: <button type="button" onClick={() => setWho("")} aria-label={`Clear: ${label}`} className="chip !min-h-8 !px-3 !text-sm">{label} <X size={12} weight="bold" /></button></>
              : <>Two shelves to start. Pick a few to compare, or see all {places.length} on the map.</>}
          </p>
        </div>
        <Link href={who ? `/explore?who=${who}` : "/explore"} className="btn btn-quiet">All {places.length} on the map <ArrowRight size={18} weight="bold" /></Link>
      </div>
      <Who chosen={who} onChoose={setWho} />
      <div className="grid gap-8">
        {shelves.map(({ deck, mood }) => <Shelf key={`${deck.id}-${who}`} deck={deck} href={`/explore?mood=${mood}${who ? `&who=${who}` : ""}`} />)}
      </div>

    </section>
  );
}

function Shelf({ deck, href }: { deck: Deck; href: string }) {
  const row = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(1);
  const shown = deck.items.slice(0, PER_SHELF);
  const track = () => {
    const el = row.current;
    const first = el?.firstElementChild as HTMLElement | null;
    if (el && first) setAt(Math.min(shown.length, Math.round(el.scrollLeft / (first.offsetWidth + 12)) + 1));
  };
  return (
    <section className="grid gap-3" aria-label={deck.title}>
      <div className="wrap flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-xl font-bold leading-tight">{deck.title}</h3>
          <p className="text-sm text-slate">{deck.note} · {deck.items.length} places</p>
        </div>
        <span className="shrink-0 rounded-full bg-paper px-2.5 py-1 text-xs font-bold tabular-nums shadow-[inset_0_0_0_1.5px_var(--line)] md:hidden" aria-hidden="true">{at} / {shown.length}</span>
      </div>
      <div className="wrap max-md:!px-0">
        <ul ref={row} onScroll={track} className="no-bar flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 max-md:scroll-px-4 max-md:px-4">
          {!shown.length && <li className="py-6 text-slate">Nothing on this shelf for this group yet. The map has more.</li>}
          {shown.map((p) => <li key={p.slug} className="grid w-[74%] shrink-0 snap-start sm:w-[44%] lg:w-[calc(25%-9px)]"><Ticket p={p} /></li>)}
          <li className="grid w-[40%] shrink-0 snap-start sm:w-[22%] lg:w-[14%]">
            <Link href={href} className="surface grid place-content-center gap-1 !rounded-[18px] p-4 text-center font-semibold">
              See all<span className="text-xs font-normal text-slate">on the map</span><ArrowRight size={20} weight="bold" className="mx-auto text-blue" />
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}

/** A compact ticket: 16:10 photo, name, then a torn edge with length and price. The pick button sits on the photo. */
function Ticket({ p }: { p: Place }) {
  return (
    <div className="relative grid">
      <Link href={`/destinations/${p.slug}`} className="surface grid overflow-hidden !rounded-[18px]">
        <span className="relative aspect-[16/10] bg-line">
          <Image src={photo(p.slug)} alt="" fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 44vw, 74vw" className="photo object-cover" />
        </span>
        <span className="grid gap-1 p-3">
          <strong className="truncate font-display text-lg leading-tight">{p.name}</strong>
          <span className="tear flex flex-wrap items-baseline justify-between gap-x-2 pt-2 text-xs">
            <span className="text-slate">{p.nights}N / {p.nights + 1}D</span>
            <span><strong className="text-sm">{rupees(p.price)}</strong> <span className="text-slate">pp</span></span>
          </span>
        </span>
      </Link>
      <PickButton place={p} className="absolute right-2 top-2 !min-h-8 !px-2.5 !text-xs shadow-md" />
    </div>
  );
}

/** A row of round photos, one per group. All five fit across a phone; the chosen one gets a marigold ring and a tick. */
function Who({ chosen, onChoose }: { chosen: string; onChoose: (id: string) => void }) {
  return (
    <div className="wrap grid gap-3 pb-7">
      <h3 className="font-display text-lg font-bold md:text-xl">Who is coming along?</h3>
      <ul className="grid grid-cols-5 gap-2 md:flex md:gap-6">
        {TRAVELLER_TYPES.map((t) => {
          const on = chosen === t.id;
          return (
            <li key={t.id}>
              <button type="button" aria-pressed={on} onClick={() => onChoose(on ? "" : t.id)} className="group grid w-full justify-items-center gap-1.5">
                <motion.span animate={{ scale: on ? 1.06 : 1 }} transition={{ type: "spring", visualDuration: 0.3, bounce: 0.35 }}
                  className={`relative block size-[3.6rem] rounded-full p-[3px] transition-colors md:size-24 ${on ? "bg-marigold" : "bg-line group-hover:bg-slate/40"}`}>
                  <span className="relative block size-full overflow-hidden rounded-full ring-2 ring-[var(--sky)]">
                    <Image src={themePhoto(t.id)} alt="" fill sizes="96px" className="photo object-cover transition-transform duration-500 group-hover:scale-110" />
                  </span>
                  {on && (
                    <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", visualDuration: 0.25, bounce: 0.5 }}
                      className="absolute -right-0.5 -top-0.5 grid size-5 place-items-center rounded-full bg-marigold text-[#10213f] ring-2 ring-[var(--sky)] md:size-7">
                      <Check size={12} weight="bold" />
                    </motion.span>
                  )}
                </motion.span>
                <span className={`text-xs font-semibold md:text-base ${on ? "text-ink" : "text-slate"}`}>{t.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
