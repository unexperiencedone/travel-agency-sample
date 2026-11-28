"use client";
import { ArrowRight, CaretDown, X } from "@phosphor-icons/react/dist/ssr";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { rupees } from "@/lib/format";
import { toPlace, type Place } from "@/lib/places";
import { MOODS, TRAVELLER_TYPES } from "@/lib/site";
import { registerStage, setStageActive } from "@/lib/stage";
import type { Destination } from "@/lib/types";
import { fromPrice } from "./DestinationCard";
import { ExploreMap } from "./ExploreMap";
import { FoldItem, FoldList, FoldPass } from "./FoldPass";
import { PickButton } from "./Picker";
import { PipNote } from "./Pip";

/** What the URL can carry. Region only picks which map opens first; "who" arrives from the home page's photo cards. */
export interface Filters { mood: string; budget: string; who: string; region: string; view: string }
const BLANK: Filters = { mood: "", budget: "", who: "", region: "", view: "" };
/** The slider moves in ₹500 steps, so a typed budget lands where it was typed. */
const STEP = 500;

const fits = (d: Destination, price: number, f: Filters) =>
  (!f.mood || (d.moods as string[]).includes(f.mood)) &&
  (!f.who || (d.goodFor as string[]).includes(f.who)) &&
  (!f.budget || price <= Number(f.budget));

export function ExploreClient({ destinations, initial }: { destinations: Destination[]; initial: Partial<Filters> }) {
  const [f, setF] = useState<Filters>({ ...BLANK, ...initial });
  const priced = useMemo(() => destinations.map((d) => ({ d, place: toPlace(d, fromPrice(d)) })), [destinations]);
  const top = Math.ceil(Math.max(...priced.map((x) => x.place.price)) / 5000) * 5000;
  const floor = Math.floor(Math.min(...priced.map((x) => x.place.price)) / STEP) * STEP;

  const set = (patch: Partial<Filters>) => {
    const next = { ...f, ...patch };
    setF(next);
    const qs = new URLSearchParams(Object.entries(next).filter(([, v]) => v)).toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  };

  // Cheapest first, everywhere: on the map's strip and in the passes.
  const list: Place[] = priced.filter((x) => fits(x.d, x.place.price, f)).map((x) => x.place).sort((a, b) => a.price - b.price);

  // The picker can ask this page to show a trip. If the filters hide it, they are cleared first.
  const [target, setTarget] = useState<{ slug: string; n: number } | null>(null);
  const live = useRef({ f, priced, set });
  live.current = { f, priced, set };
  useEffect(() => registerStage((slug) => {
    const { f: now, priced: all, set: change } = live.current;
    const hit = all.find((x) => x.d.slug === slug);
    if (hit && !fits(hit.d, hit.place.price, now)) change({ mood: "", budget: "", who: "" });
    setTarget((t) => ({ slug, n: (t?.n ?? 0) + 1 }));
  }), []);

  const budget = Number(f.budget) || top;
  // How many places each mood would show with the current budget, for the mood menu.
  const counts: Record<string, number> = {};
  for (const m of ["", ...MOODS.map((x) => x.id)]) counts[m] = priced.filter((x) => fits(x.d, x.place.price, { ...f, mood: m })).length;
  const who = TRAVELLER_TYPES.find((t) => t.id === f.who);
  const passes = f.view === "passes";

  return (
    <div className="grid gap-2.5 md:gap-3">
      <FilterBar mood={f.mood} budget={budget} lo={floor} hi={top} counts={counts}
        onMood={(mood) => set({ mood })} onBudget={(v) => set({ budget: v >= top ? "" : String(v) })} />

      <div className="flex min-h-10 flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <p role="status" className="font-semibold">{list.length} {list.length === 1 ? "place" : "places"}<span className="font-normal text-slate">, cheapest first</span></p>
          {who && <button type="button" onClick={() => set({ who: "" })} className="chip !min-h-9 !text-sm" aria-label={`Remove filter: ${who.label}`}>{who.label} <X size={14} weight="bold" /></button>}
        </div>
        <div role="group" aria-label="View" className="flex gap-1.5">
          <button type="button" aria-pressed={!passes} onClick={() => set({ view: "" })} className="chip !min-h-9 !text-sm">Map</button>
          <button type="button" aria-pressed={passes} onClick={() => set({ view: "passes" })} className="chip !min-h-9 !text-sm">Passes</button>
        </div>
      </div>

      {list.length === 0 ? (
        <PipNote title="Nothing matches yet">
          <p>Try a wider budget or another mood.</p>
          <button type="button" onClick={() => set({ mood: "", budget: "", who: "" })} className="btn btn-primary">Show everything</button>
        </PipNote>
      ) : passes ? (
        <Passes places={list} target={target} />
      ) : (
        // A new region from a link, or a filter that leaves nothing abroad, opens the map that has the places.
        <ExploreMap key={f.region} places={list} target={target}
          start={f.region === "india" || (f.region !== "world" && !list.some((p) => p.region === "world")) ? "india" : "world"} />
      )}
    </div>
  );
}

/** The origami view: every place as a folded pass, cheapest first. */
function Passes({ places, target }: { places: Place[]; target: { slug: string; n: number } | null }) {
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => { if (target) setOpen(target.slug); }, [target]);
  useEffect(() => { setStageActive(open); }, [open]);
  return (
    // Room on the right for the picker tab, which is always on this page.
    <FoldList className="max-w-2xl max-md:pr-7">
      {places.map((p) => (
        <FoldItem key={p.slug}>
          <FoldPass slug={p.slug} alt={`${p.name}, ${p.area}`} open={open === p.slug} onToggle={() => setOpen(open === p.slug ? null : p.slug)}
            title={p.name} sub={`${p.area} · ${p.nights}N / ${p.nights + 1}D`}
            stub={<><strong className="text-sm tabular-nums">{rupees(p.price)}</strong><span className="text-[11px] text-slate">per person</span></>}>
            <p className="text-sm text-slate">{p.blurb}</p>
            <ul className="flex flex-wrap gap-1.5">{p.highlights.slice(0, 3).map((h) => <li key={h} className="rounded-full bg-sky px-2.5 py-1 text-xs">{h}</li>)}</ul>
            <div className="flex flex-wrap items-center gap-2">
              <Link href={`/destinations/${p.slug}`} className="btn btn-primary !min-h-11 flex-1">View the trip <ArrowRight size={18} weight="bold" /></Link>
              <PickButton place={p} long className="!min-h-11" />
            </div>
          </FoldPass>
        </FoldItem>
      ))}
    </FoldList>
  );
}

const inr = (n: number) => n.toLocaleString("en-IN");

/**
 * One bar: a mood menu on the left, and on the right the budget per person as a slider with an editable amount.
 * Typing does not filter on every keystroke (1, 15, 150 would make the map jump); the amount applies when the box
 * loses focus or the keyboard's Done is pressed, clamped to the cheapest and dearest trips.
 */
function FilterBar({ mood, budget, lo, hi, counts, onMood, onBudget }: {
  mood: string; budget: number; lo: number; hi: number; counts: Record<string, number>;
  onMood: (mood: string) => void; onBudget: (v: number) => void;
}) {
  const any = budget >= hi;
  const box = useRef<HTMLInputElement>(null);
  const [typing, setTyping] = useState<string | null>(null);
  const shown = typing ?? (any ? "" : inr(budget));
  const commit = () => {
    if (typing === null) return;
    const digits = Number(typing.replace(/[^0-9]/g, ""));
    setTyping(null);
    if (!typing.trim() || !digits) return onBudget(hi);
    onBudget(Math.min(hi, Math.max(lo, digits)));
  };
  return (
    <div className="surface grid grid-cols-[35%_1px_minmax(0,1fr)] items-stretch !rounded-[22px] md:grid-cols-[minmax(0,16rem)_1px_minmax(0,1fr)]">
      <MoodMenu mood={mood} counts={counts} onChange={onMood} />
      <span aria-hidden="true" className="my-3 bg-line" />
      <div className="grid min-w-0 gap-0.5 px-3 py-2">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="budget-box" className="text-xs font-semibold text-slate">Budget <span className="max-sm:hidden">per person</span></label>
          <span className="flex items-center rounded-[10px] bg-sky px-2 ring-1 ring-line focus-within:ring-2 focus-within:ring-[var(--pick)]">
            <span aria-hidden="true" className="text-sm font-bold">₹</span>
            <input ref={box} id="budget-box" type="text" inputMode="numeric" enterKeyHint="done" autoComplete="off"
              value={shown} placeholder="Any" aria-describedby="budget-hint"
              onFocus={(e) => { setTyping(any ? "" : String(budget)); requestAnimationFrame(() => e.target.select()); }}
              onChange={(e) => setTyping(e.target.value.replace(/[^0-9,]/g, "").slice(0, 9))}
              onBlur={commit}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); box.current?.blur(); } if (e.key === "Escape") { setTyping(null); box.current?.blur(); } }}
              className="h-8 w-[5.5rem] bg-transparent pl-0.5 text-right text-sm font-bold tabular-nums outline-none placeholder:font-semibold placeholder:text-slate" />
          </span>
        </div>
        <span id="budget-hint" className="sr-only">Per person. Applies when you leave the box or press Done.</span>
        <input type="range" min={lo} max={hi} step={STEP} value={Math.min(hi, Math.max(lo, budget))}
          onChange={(e) => onBudget(Number(e.target.value))}
          aria-label="Budget per person" aria-valuetext={any ? "Any budget" : `Up to ${rupees(budget)} per person`}
          className="h-7 w-full cursor-pointer accent-[var(--pick)]" />
      </div>
    </div>
  );
}

/** A small menu of moods, each with how many places it would show. Not a native select, to keep the paper look. */
function MoodMenu({ mood, counts, onChange }: { mood: string; counts: Record<string, number>; onChange: (m: string) => void }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const options = [{ id: "", label: "Any mood" }, ...MOODS];
  const current = options.find((o) => o.id === mood) ?? options[0]!;

  useEffect(() => {
    if (!open) return;
    list.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus();
    const away = (e: PointerEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  const keys = (e: React.KeyboardEvent) => {
    const items = [...(list.current?.querySelectorAll<HTMLElement>("[role=option]") ?? [])];
    const at = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); items[(at + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus(); }
    if (e.key === "Escape" || e.key === "Tab") setOpen(false);
  };
  const pick = (id: string) => { onChange(id); setOpen(false); };

  return (
    <div ref={wrap} className="relative">
      <button type="button" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(!open)}
        className="grid h-full w-full content-center gap-0.5 rounded-l-[22px] px-3 py-2 text-left">
        <span className="text-xs font-semibold text-slate">Mood</span>
        <span className="flex items-center justify-between gap-1 font-bold">
          <span className="truncate">{current.label}</span>
          <CaretDown size={14} weight="bold" className={`shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
        </span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div ref={list} role="listbox" aria-label="Mood" onKeyDown={keys}
            initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.97, transition: { duration: 0.12 } }}
            transition={{ type: "spring", visualDuration: 0.25, bounce: 0.2 }} style={{ transformOrigin: "top left" }}
            className="absolute left-1 top-full z-30 mt-2 grid w-56 gap-0.5 rounded-[16px] bg-paper p-1.5 shadow-[0_18px_40px_-16px_rgb(0_0_0/.45)] ring-1 ring-line">
            {options.map((o) => (
              <button key={o.id || "any"} type="button" role="option" aria-selected={o.id === mood} onClick={() => pick(o.id)}
                className="flex min-h-11 items-center justify-between gap-3 rounded-[11px] px-3 text-left font-semibold outline-none hover:bg-sky focus-visible:bg-sky aria-selected:bg-marigold aria-selected:text-[#10213f]">
                {o.label}
                <span className="text-xs font-bold tabular-nums opacity-70">{counts[o.id] ?? 0}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
