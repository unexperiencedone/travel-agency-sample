"use client";
import { useState } from "react";
import { MOODS, TRAVELLER_TYPES } from "@/lib/site";
import type { Destination } from "@/lib/types";
import { DestinationCard, fromPrice } from "./DestinationCard";
import { PipNote } from "./Pip";

export interface Filters { q: string; region: string; mood: string; who: string; budget: string }
const BLANK: Filters = { q: "", region: "", mood: "", who: "", budget: "" };

export function ExploreClient({ destinations, initial }: { destinations: Destination[]; initial: Partial<Filters> }) {
  const [f, setF] = useState<Filters>({ ...BLANK, ...initial });
  const set = (patch: Partial<Filters>) => {
    const next = { ...f, ...patch };
    setF(next);
    const qs = new URLSearchParams(Object.entries(next).filter(([, v]) => v)).toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  };
  const q = f.q.trim().toLowerCase();
  const list = destinations.filter((d) =>
    (!q || [d.name, d.area, ...d.highlights].join(" ").toLowerCase().includes(q)) &&
    (!f.region || d.region === f.region) &&
    (!f.mood || (d.moods as string[]).includes(f.mood)) &&
    (!f.who || (d.goodFor as string[]).includes(f.who)) &&
    (!f.budget || fromPrice(d) <= Number(f.budget)));

  const select = (label: string, key: keyof Filters, options: readonly { id: string; label: string }[]) => (
    <label className="field text-sm">{label}
      <select value={f[key]} onChange={(e) => set({ [key]: e.target.value })} className="input">
        <option value="">Any</option>
        {options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
      </select>
    </label>
  );

  return (
    <div className="grid gap-6">
      <div className="surface grid grid-cols-2 gap-3 p-4 lg:grid-cols-5">
        <label className="field col-span-2 text-sm lg:col-span-1">Search
          <input type="search" value={f.q} onChange={(e) => set({ q: e.target.value })} placeholder="Place or experience" className="input" />
        </label>
        {select("Region", "region", [{ id: "india", label: "Within India" }, { id: "world", label: "International" }])}
        {select("Mood", "mood", MOODS)}
        {select("Who is going", "who", TRAVELLER_TYPES)}
        {select("Budget per person", "budget", [{ id: "30000", label: "Up to ₹30,000" }, { id: "60000", label: "Up to ₹60,000" }, { id: "120000", label: "Up to ₹1,20,000" }])}
      </div>
      <div className="flex min-h-11 items-center justify-between gap-4">
        <p role="status" className="font-semibold">{list.length} destination{list.length === 1 ? "" : "s"}</p>
        {Object.values(f).some(Boolean) && <button type="button" onClick={() => set(BLANK)} className="chip">Clear filters</button>}
      </div>
      {list.length === 0 ? (
        <PipNote title="Nothing matches yet">
          <p>Try a wider budget or fewer filters.</p>
          <button type="button" onClick={() => set(BLANK)} className="btn btn-primary">Show everything</button>
        </PipNote>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((d) => <li key={d.slug} className="grid"><DestinationCard d={d} /></li>)}
        </ul>
      )}
    </div>
  );
}
