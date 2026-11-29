"use client";
import { Check, DotsSixVertical, Plus, X } from "@phosphor-icons/react/dist/ssr";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { rupees } from "@/lib/format";
import { localList } from "@/lib/localStore";
import { budgetLine, type Place } from "@/lib/places";
import { photo } from "@/lib/site";
import { showOnStage, useStage } from "@/lib/stage";

/** What the picker keeps about each picked place: enough to compare without loading anything. */
export interface Pick { slug: string; name: string; area: string; nights: number; price: number }

export const MAX_PICKS = 4;
const isPick = (p: unknown): p is Pick => {
  const x = p as Partial<Pick> | null;
  return !!x && typeof x.slug === "string" && typeof x.name === "string" && typeof x.area === "string" && typeof x.price === "number" && typeof x.nights === "number";
};
const store = localList("foldaway:picks", isPick, MAX_PICKS);

/** The current picks, kept on this device and shared by every page. Empty during the server render. */
export const usePicks = store.use;

export function togglePick(p: Pick) {
  const now = store.read();
  if (now.some((x) => x.slug === p.slug)) store.write(now.filter((x) => x.slug !== p.slug));
  else if (now.length < MAX_PICKS) store.write([...now, { slug: p.slug, name: p.name, area: p.area, nights: p.nights, price: p.price }]);
}

/** Adds a place to the picks, or takes it out again. Keep it outside links so it is not a button inside a link. */
export function PickButton({ place, className = "", long = false }: { place: Pick; className?: string; long?: boolean }) {
  const picks = usePicks();
  const on = picks.some((p) => p.slug === place.slug);
  const full = !on && picks.length >= MAX_PICKS;
  return (
    <button type="button" aria-pressed={on} disabled={full} onClick={() => togglePick(place)}
      aria-label={on ? `Remove ${place.name} from your picks` : full ? `Picks are full, ${MAX_PICKS} places` : `Pick ${place.name} to compare`}
      className={`chip !min-h-9 !gap-1 !px-3 !text-sm disabled:opacity-60 ${className}`}>
      {on ? <Check size={14} weight="bold" /> : <Plus size={14} weight="bold" />}
      {on ? "Picked" : full ? "Picks full" : long ? "Pick to compare" : "Pick"}
    </button>
  );
}

type Chip = { id: string; label: string; test: (p: Place) => boolean };

/**
 * The picker, on every page. A tab on the right edge, halfway down, opens a drawer with every destination as a
 * two-column grid of compact cards, a row of quick chips, and your picks to compare. It opens on tap only: a drag
 * from the right edge is the phone's Back gesture.
 *
 * On a page with a stage (the Explore map), the tab is always there, and tapping a card closes the drawer and shows
 * that trip on the stage. Elsewhere the tab appears with the first pick, leaves with the last, and cards open the
 * destination page.
 */
export function Picker({ places }: { places: Place[] }) {
  const picks = usePicks();
  const stage = useStage();
  const router = useRouter();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [chip, setChip] = useState("all");
  const [nudge, setNudge] = useState(0);
  const count = useRef(picks.length);
  const tab = useRef<HTMLButtonElement>(null);
  const drawer = useRef<HTMLDivElement>(null);

  const budget = useMemo(() => budgetLine(places), [places]);
  const chips = useMemo<Chip[]>(() => [
    { id: "all", label: `All ${places.length}`, test: () => true },
    { id: "budget", label: `Under ₹${budget / 1000}k`, test: (p) => p.price <= budget },
    { id: "hills", label: "Hills", test: (p) => p.moods.includes("wild") },
    { id: "beach", label: "Beaches", test: (p) => p.moods.includes("beach") },
    { id: "world", label: "International", test: (p) => p.region === "world" },
    { id: "india", label: "India", test: (p) => p.region === "india" },
    { id: "weekend", label: "2–4 nights", test: (p) => p.nights <= 4 },
  ], [places, budget]);

  const visible = stage.present || picks.length > 0;
  const active = stage.active ?? path.match(/^\/destinations\/([^/]+)/)?.[1] ?? null;

  useEffect(() => {
    if (picks.length > count.current) setNudge((n) => n + 1);
    if (!picks.length && chip === "picked") setChip("all");
    count.current = picks.length;
  }, [picks.length, chip]);
  useEffect(() => { if (!visible) setOpen(false); }, [visible]);
  useEffect(() => { setOpen(false); }, [path]);

  useEffect(() => {
    if (!open) return;
    drawer.current?.focus();
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { byKey.current = true; setOpen(false); } };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);
  // Closing with Escape hands focus back to the tab, which only exists again once the drawer is gone.
  const byKey = useRef(false);
  useEffect(() => {
    if (!open && byKey.current) requestAnimationFrame(() => tab.current?.focus({ preventScroll: true }));
    byKey.current = false;
  }, [open]);

  const openDrawer = () => {
    // With anything picked, the drawer opens on the picks; otherwise on everything.
    setChip(picks.length ? "picked" : "all");
    setOpen(true);
  };
  const choose = (slug: string) => {
    setOpen(false);
    if (!showOnStage(slug)) router.push(`/destinations/${slug}`);
  };

  const comparing = chip === "picked";
  const shown: (Place | Pick)[] = comparing
    ? picks
    : [...places.filter(chips.find((c) => c.id === chip)?.test ?? (() => true))].sort((a, b) => a.price - b.price);
  const low = Math.min(...picks.map((p) => p.price));
  const high = Math.max(...picks.map((p) => p.price));

  return (
    <>
      <AnimatePresence>
        {visible && !open && (
          <motion.button ref={tab} key="tab" type="button" onClick={openDrawer} aria-haspopup="dialog"
            aria-label={picks.length ? `Open the picker: ${picks.length} picked` : `Open the picker: all ${places.length} destinations`}
            initial={{ x: "110%" }} animate={{ x: 0 }} exit={{ x: "110%" }} transition={{ type: "spring", visualDuration: 0.35, bounce: 0.2 }}
            className={`fixed right-0 top-1/2 z-40 grid -translate-y-1/2 ${path === "/" ? "max-lg:hidden" : ""} justify-items-center gap-1.5 rounded-l-[16px] bg-deep py-3 pl-1.5 pr-2 text-white shadow-[0_10px_30px_-12px_rgb(0_0_0/.6)]`}>
            <motion.span key={nudge} initial={nudge ? { scale: 1.5 } : false} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 14 }}
              className={`grid size-6 place-items-center rounded-full text-xs font-bold ${picks.length ? "bg-marigold text-[#10213f]" : "bg-white/15"}`}>
              {picks.length || places.length}
            </motion.span>
            <DotsSixVertical size={16} weight="bold" aria-hidden="true" className="opacity-70" />
            <span className="text-xs font-bold tracking-wide [writing-mode:vertical-rl]">{picks.length ? "Picked" : `All ${places.length}`}</span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <>
            <motion.button key="backdrop" type="button" tabIndex={-1} aria-label="Close the picker" onClick={() => setOpen(false)}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[45] cursor-default bg-black/40" />
            <motion.div key="drawer" ref={drawer} role="dialog" aria-modal="true" aria-labelledby="picker-title" tabIndex={-1}
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", visualDuration: 0.42, bounce: 0.1 }}
              className="fixed inset-y-0 right-0 z-50 grid w-[82%] max-w-[26rem] grid-rows-[auto_auto_minmax(0,1fr)_auto] bg-paper shadow-[-20px_0_50px_-20px_rgb(0_0_0/.5)] outline-none">
              <div className="flex items-center justify-between gap-3 px-4 pb-2 pt-[max(1rem,env(safe-area-inset-top))]">
                <h2 id="picker-title" className="!text-xl">{comparing ? "Compare your picks" : "All destinations"}</h2>
                <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="chip !size-10 !min-h-10 justify-center !p-0"><X size={18} weight="bold" /></button>
              </div>

              <div role="group" aria-label="Show" className="no-bar flex gap-1.5 overflow-x-auto border-b border-line px-4 pb-2.5">
                {picks.length > 0 && (
                  <button type="button" aria-pressed={comparing} onClick={() => setChip("picked")} className="chip shrink-0 !min-h-9 !px-3 !text-sm">Picked · {picks.length}</button>
                )}
                {chips.map((c) => (
                  <button key={c.id} type="button" aria-pressed={chip === c.id} onClick={() => setChip(c.id)} className="chip shrink-0 !min-h-9 !px-3 !text-sm">{c.label}</button>
                ))}
              </div>

              <div className="overflow-y-auto overscroll-contain px-3 pb-6 pt-3">
                {comparing && <p className="px-1 pb-2 text-xs text-slate">Up to {MAX_PICKS}. The bar is each price against your dearest pick.</p>}
                <ul className="grid grid-cols-2 gap-2.5">
                  {shown.map((p) => {
                    const on = p.slug === active;
                    const picked = picks.some((x) => x.slug === p.slug);
                    return (
                      <li key={p.slug} className="relative">
                        <button type="button" onClick={() => choose(p.slug)} aria-current={on || undefined}
                          className={`grid w-full gap-1.5 rounded-[14px] bg-sky p-1.5 text-left transition-shadow ${on ? "ring-2 ring-marigold" : "ring-1 ring-line"}`}>
                          <span className="relative block aspect-[4/3] overflow-hidden rounded-[10px] bg-line">
                            <Image src={photo(p.slug)} alt="" fill sizes="(min-width: 640px) 12rem, 40vw" className="photo object-cover" />
                            {on && <span className="absolute bottom-1.5 left-1.5 rounded-full bg-marigold px-2 py-0.5 text-[10px] font-bold text-[#10213f]">{stage.present ? "On the map" : "Viewing"}</span>}
                            {comparing && picks.length > 1 && p.price === low && <span className="absolute left-1.5 top-1.5 rounded-full bg-palm px-2 py-0.5 text-[10px] font-bold text-white">Lowest</span>}
                          </span>
                          <span className="grid px-1 pb-1">
                            <strong className="truncate font-display text-[15px] leading-tight">{p.name}</strong>
                            <span className="flex items-baseline justify-between gap-1 text-xs">
                              <strong className="tabular-nums">{rupees(p.price)}</strong>
                              <span className="text-slate">{p.nights}N</span>
                            </span>
                            {comparing && (
                              <>
                                <span className="text-[11px] text-slate">{rupees(Math.round(p.price / p.nights))} a night</span>
                                <span aria-hidden="true" className="mt-1 h-1 overflow-hidden rounded-full bg-line">
                                  <span className="block h-full rounded-full bg-marigold" style={{ width: `${high ? Math.max(8, (p.price / high) * 100) : 100}%` }} />
                                </span>
                              </>
                            )}
                          </span>
                        </button>
                        <button type="button" aria-pressed={picked} onClick={() => togglePick(p)}
                          disabled={!picked && picks.length >= MAX_PICKS}
                          aria-label={picked ? `Remove ${p.name} from your picks` : `Pick ${p.name} to compare`}
                          className={`absolute right-3 top-3 grid size-8 place-items-center rounded-full shadow-md disabled:opacity-50 ${picked ? "bg-marigold text-[#10213f]" : "bg-paper/95 text-ink"}`}>
                          {picked ? <Check size={14} weight="bold" /> : <Plus size={14} weight="bold" />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {comparing && (
                <div className="flex items-center justify-between gap-3 border-t border-line px-4 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                  <button type="button" onClick={() => store.write([])} className="text-sm font-semibold text-slate underline underline-offset-2">Clear picks</button>
                  <span className="text-xs text-slate">Tap a card to see it</span>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
