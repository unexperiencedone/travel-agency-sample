"use client";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { useState } from "react";
import { quickFilters, type Deck, type Place } from "./data";
import { DeckRow } from "./Decks";
import { BoardingPass, Frame, FrameHead } from "./Parts";

/**
 * 6. The suggested mix: quick filter pills pinned at the top, themed shelves of 16:10 tickets by default, and a
 * compact boarding-pass list whenever a filter is on or a shelf's "see all" is opened.
 */
export function Combo({ places, decks, budget }: { places: Place[]; decks: Deck[]; budget: number }) {
  const filters = quickFilters(budget);
  const [pill, setPill] = useState<string | null>(null);
  const [deck, setDeck] = useState<string | null>(null);
  const filter = filters.find((f) => f.id === pill);
  const shelf = decks.find((d) => d.id === deck);
  const list = filter ? places.filter(filter.test) : shelf?.items;
  return (
    <Frame key={`${pill}-${deck}`} note={list ? "" : "(plus sideways swipes)"}>
      <div className="sticky top-0 z-10 border-b border-line bg-sky/95 backdrop-blur">
        <div role="group" aria-label="Quick filters" className="no-bar flex gap-2 overflow-x-auto px-3 py-2.5">
          {filters.map((f) => (
            <button key={f.id} type="button" aria-pressed={pill === f.id} onClick={() => { setPill(pill === f.id ? null : f.id); setDeck(null); }} className="chip shrink-0">{f.label}</button>
          ))}
        </div>
      </div>
      {list ? (
        <>
          <div className="flex items-center gap-2 px-3 pb-2 pt-3">
            <button type="button" onClick={() => { setPill(null); setDeck(null); }} aria-label="Back to all shelves" className="chip !size-10 !min-h-10 justify-center !p-0"><ArrowLeft size={18} weight="bold" /></button>
            <div>
              <h3 className="font-display text-lg font-bold leading-tight">{filter?.label ?? shelf?.title}</h3>
              <p className="text-xs text-slate">{list.length} places</p>
            </div>
          </div>
          <ul className="grid gap-3 px-3 pb-6">{list.map((p) => <li key={p.slug}><BoardingPass p={p} /></li>)}</ul>
        </>
      ) : (
        <>
          <FrameHead title="Find your place">{places.length} places on six shelves. Tap a filter to narrow it down.</FrameHead>
          <div className="grid gap-7 pb-8">{decks.map((d) => <DeckRow key={d.id} deck={d} onSeeAll={() => setDeck(d.id)} />)}</div>
        </>
      )}
    </Frame>
  );
}
