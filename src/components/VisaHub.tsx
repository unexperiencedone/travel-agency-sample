"use client";
import { Check } from "@phosphor-icons/react/dist/ssr";
import { useState } from "react";
import { documentChecklist } from "@/lib/documents";
import type { Destination } from "@/lib/types";
import { LeadForm } from "./LeadForm";

export function VisaHub({ countries }: { countries: Destination[] }) {
  const [slug, setSlug] = useState(countries[0]!.slug);
  const c = countries.find((x) => x.slug === slug)!;
  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <div className="surface grid gap-5 p-5 md:p-6">
        <label className="field">Where are you going?
          <select className="input" value={slug} onChange={(e) => setSlug(e.target.value)}>
            {countries.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}
          </select>
        </label>
        <h2 className="!text-2xl">Documents usually asked for</h2>
        <ul className="grid gap-3">{documentChecklist("world").map((d) => <li key={d.id} className="flex items-center gap-3"><Check size={20} weight="bold" className="text-blue" />{d.label}</li>)}</ul>
        <p className="tear pt-4 text-slate">This is a general list, not the rule for {c.name}. Whether you need a visa, and what it costs, must be confirmed on the official embassy or immigration website. Approval is never guaranteed.</p>
      </div>
      <LeadForm key={slug} topic="visa" context={`Destination: ${c.name}`} prompt="Travel dates and number of travellers" cta="Ask for visa help" />
    </div>
  );
}
