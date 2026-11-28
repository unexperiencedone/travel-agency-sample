"use client";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { rupees } from "@/lib/format";
import { photo } from "@/lib/site";
import { Sheet } from "../Sheet";
import { quickFilters, type Place } from "./data";
import { BoardingPass, Frame, FrameHead, nightsDays } from "./Parts";

/** 3. Horizontal boarding passes: the same ticket turned on its side, so three or four fit on a screen. */
export function Passes({ places }: { places: Place[] }) {
  return (
    <Frame>
      <FrameHead title="All destinations">{places.length} places, every detail visible.</FrameHead>
      <ul className="grid gap-3 px-3 pb-6">
        {places.map((p) => <li key={p.slug}><BoardingPass p={p} /></li>)}
      </ul>
    </Frame>
  );
}

/** 4. Travel binder: sticky index tabs over a two-column postcard grid; tapping a postcard opens a quick peek. */
export function Binder({ places, budget }: { places: Place[]; budget: number }) {
  const filters = quickFilters(budget);
  const [tab, setTab] = useState("all");
  const [peek, setPeek] = useState<Place | null>(null);
  const test = filters.find((f) => f.id === tab)?.test;
  const list = test ? places.filter(test) : places;
  // Two columns, the right one dropped a little, so the grid reads as a pinned-up wall rather than a table.
  const columns = [list.filter((_, i) => i % 2 === 0), list.filter((_, i) => i % 2 === 1)];
  return (
    <>
      <Frame key={tab}>
        <div className="sticky top-0 z-10 border-b border-line bg-sky/95 backdrop-blur">
          <div role="tablist" aria-label="Binder tabs" className="no-bar flex gap-1.5 overflow-x-auto px-3 pt-3">
            {[{ id: "all", label: "All" }, ...filters].map((f) => (
              <button key={f.id} role="tab" type="button" aria-selected={tab === f.id} onClick={() => setTab(f.id)}
                className="shrink-0 rounded-t-[12px] bg-paper px-3 pb-2 pt-1.5 text-xs font-bold shadow-[inset_0_0_0_1.5px_var(--line)] aria-selected:bg-marigold aria-selected:text-[#10213f] aria-selected:shadow-none">
                {f.label}
              </button>
            ))}
          </div>
        </div>
        <p className="px-4 pb-1 pt-3 text-sm font-semibold">{list.length} places</p>
        <div className="grid grid-cols-2 gap-2.5 px-3 pb-8">
          {columns.map((col, c) => (
            <ul key={c} className={`grid content-start gap-2.5 ${c ? "pt-10" : ""}`}>
              {col.map((p, i) => (
                <li key={p.slug}>
                  <button type="button" data-card onClick={() => setPeek(p)}
                    className={`relative block w-full overflow-hidden rounded-[16px] bg-line text-left ${(i + c) % 3 === 0 ? "aspect-[3/4]" : "aspect-[4/5]"}`}>
                    <Image src={photo(p.slug)} alt="" fill sizes="180px" className="photo object-cover" />
                    <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                    <span className="absolute inset-x-0 bottom-0 grid p-2.5 text-white">
                      <strong className="font-display text-base leading-tight">{p.name}</strong>
                      <span className="text-[11px] opacity-90">{rupees(p.price)} · {p.nights}N</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </Frame>
      <Sheet open={!!peek} onClose={() => setPeek(null)} title={peek?.name ?? ""}>
        {peek && (
          <div className="grid gap-4">
            <span className="relative block aspect-[16/10] overflow-hidden rounded-[16px] bg-line">
              <Image src={photo(peek.slug)} alt={`${peek.name}, ${peek.area}`} fill sizes="(min-width: 768px) 32rem, 100vw" className="photo object-cover" />
            </span>
            <p className="text-slate">{peek.area}. {peek.blurb}</p>
            <ul className="flex flex-wrap gap-2">{peek.highlights.map((h) => <li key={h} className="rounded-full bg-sky px-3 py-1 text-sm">{h}</li>)}</ul>
            <p className="tear flex items-baseline justify-between pt-3">
              <span className="text-slate">{nightsDays(peek.nights)}</span>
              <span><strong className="text-xl">{rupees(peek.price)}</strong> <span className="text-slate">per person</span></span>
            </p>
            <Link href={`/destinations/${peek.slug}`} className="btn btn-primary">View the trip <ArrowRight size={18} weight="bold" /></Link>
          </div>
        )}
      </Sheet>
    </>
  );
}
