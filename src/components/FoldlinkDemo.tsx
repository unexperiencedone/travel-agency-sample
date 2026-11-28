"use client";
import Link from "next/link";
import { useState } from "react";
import { ACTIVITIES, quoteTrip, splitEvenly, STAY_TIERS, type PricedDestination } from "@/lib/pricing";
import { rupees } from "@/lib/format";
import type { StayTier } from "@/lib/types";
import { PriceBreakdown } from "./PriceBreakdown";

/** A working miniature of the Foldlink: same pricing code as the real trip page. */
export function FoldlinkDemo({ destination, name, tour }: { destination: PricedDestination; name: string; tour: string }) {
  const [stay, setStay] = useState<StayTier>("comfort");
  const [people, setPeople] = useState(4);
  const [food, setFood] = useState(true);
  const travellers = Array.from({ length: people }, (_, i) => ({ id: String(i), name: "", vote: null, documents: {} }));
  const quote = quoteTrip(destination, { travellers, options: { nights: 6, stay, includeTransport: true, activities: food ? ["food"] : [] } });
  const share = splitEvenly(quote.total, people)[0]!;
  return (
    <section data-tour={tour} className="section bg-paper" aria-labelledby="foldlink-title">
      <div className="wrap grid items-start gap-10 lg:grid-cols-2">
        <div className="grid gap-6 lg:sticky lg:top-24">
          <h2 id="foldlink-title">One link that unfolds with your trip</h2>
          <p className="max-w-[48ch] text-lg text-slate">Change the plan and watch the price move. Your friends open the same link, vote, and pay their own share.</p>
          <fieldset className="grid gap-2"><legend className="mb-2 font-semibold">Stay</legend>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(STAY_TIERS) as StayTier[]).map((t) => (
                <button key={t} type="button" aria-pressed={stay === t} onClick={() => setStay(t)} className="chip">{STAY_TIERS[t].label}</button>
              ))}
            </div>
          </fieldset>
          <label className="field">Travellers: {people}
            <input type="range" min={1} max={8} value={people} onChange={(e) => setPeople(Number(e.target.value))} className="h-11 w-full max-w-sm accent-[var(--blue)]" />
          </label>
          <label className="flex min-h-11 items-center gap-3 font-semibold">
            <input type="checkbox" checked={food} onChange={(e) => setFood(e.target.checked)} className="size-5 accent-[var(--blue)]" />
            {ACTIVITIES.food!.label}
          </label>
          <div className="flex flex-wrap gap-3">
            <Link href="/trip/demo" className="btn btn-quiet">See a sample Foldlink</Link>
          </div>
        </div>
        <div className="surface grid gap-5 border border-line p-5 md:p-7">
          <p className="font-display text-xl font-bold">{name}, 6 nights</p>
          <PriceBreakdown quote={quote} people={people} />
          <p className="rounded-xl bg-marigold px-4 py-3 font-semibold text-[#10213f]">Each person pays {rupees(share)}</p>
        </div>
      </div>
    </section>
  );
}
