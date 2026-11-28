"use client";
import { Minus, Plus } from "@phosphor-icons/react/dist/ssr";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { api } from "@/lib/api";
import { rupees } from "@/lib/format";
import { ACTIVITIES, quoteTrip, STAY_TIERS } from "@/lib/pricing";
import { TRAVELLER_TYPES } from "@/lib/site";
import { play } from "@/lib/sound";
import type { Destination, StayTier, TravellerType, TripView } from "@/lib/types";
import { savePlan } from "./FixedPlans";
import { PriceBreakdown } from "./PriceBreakdown";
import { Sheet } from "./Sheet";

interface Draft {
  destinationSlug: string; travellerType: TravellerType; names: string[];
  month: string; nights: number; stay: StayTier; includeTransport: boolean; activities: string[];
}
const KEY = "foldaway:draft";
const STEPS = ["Who is going", "Where and when", "Your style"];

export function PlanForm({ destinations, initialSlug }: { destinations: Destination[]; initialSlug?: string }) {
  const router = useRouter();
  const first = destinations.find((d) => d.slug === initialSlug) ?? destinations[0]!;
  const [step, setStep] = useState(0);
  const [months, setMonths] = useState<{ id: string; label: string }[]>([]);
  const [draft, setDraft] = useState<Draft>({
    destinationSlug: first.slug, travellerType: "couple", names: ["", ""], month: "",
    nights: first.nights, stay: "comfort", includeTransport: true, activities: [],
  });
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [breakdown, setBreakdown] = useState(false);
  const set = (p: Partial<Draft>) => setDraft((d) => ({ ...d, ...p }));

  useEffect(() => {
    const list = Array.from({ length: 12 }, (_, i) => {
      const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + i + 1);
      return { id: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`, label: d.toLocaleDateString("en-IN", { month: "long", year: "numeric" }) };
    });
    setMonths(list);
    let saved: Partial<Draft> = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) ?? "{}") ?? {}; } catch { /* ignore */ }
    setDraft((d) => {
      const next = { ...d, ...saved };
      if (initialSlug) { next.destinationSlug = first.slug; next.nights = first.nights; }
      if (!destinations.some((x) => x.slug === next.destinationSlug)) next.destinationSlug = first.slug;
      if (!list.some((m) => m.id === next.month)) next.month = list[1]!.id;
      return next;
    });
    setReady(true);
    // Restore once on mount only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (ready) try { localStorage.setItem(KEY, JSON.stringify(draft)); } catch { /* ignore */ }
  }, [draft, ready]);

  const dest = destinations.find((d) => d.slug === draft.destinationSlug) ?? first;
  const people = draft.names.length;
  const options = { nights: draft.nights, stay: draft.stay, includeTransport: draft.includeTransport, activities: draft.activities };
  const quote = quoteTrip(dest, { options, travellers: draft.names.map((n, i) => ({ id: String(i), name: n, vote: null, documents: {} })) });

  const resize = (n: number) => set({ names: Array.from({ length: Math.min(12, Math.max(1, n)) }, (_, i) => draft.names[i] ?? "") });

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (step < 2) { setStep(step + 1); return; }
    setBusy(true);
    try {
      const trip = await api<TripView>("/trips", "POST", {
        destinationSlug: dest.slug, month: draft.month, travellerType: draft.travellerType,
        travellers: draft.names.map((n, i) => n.trim() || `Traveller ${i + 1}`), options,
      });
      try { localStorage.removeItem(KEY); } catch { /* ignore */ }
      savePlan(trip, dest);
      play("success");
      router.push(`/trip/${trip.id}`);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  const counter = (label: string, value: number, change: (n: number) => void, min: number, max: number) => (
    <div className="field">{label}
      <div className="flex items-center gap-4">
        <button type="button" className="chip !px-3" aria-label={`Fewer: ${label}`} disabled={value <= min} onClick={() => change(value - 1)}><Minus size={20} /></button>
        <output className="min-w-8 text-center text-2xl font-bold tabular-nums">{value}</output>
        <button type="button" className="chip !px-3" aria-label={`More: ${label}`} disabled={value >= max} onClick={() => change(value + 1)}><Plus size={20} /></button>
      </div>
    </div>
  );

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1.3fr_1fr]">
      <form onSubmit={submit} className="surface grid gap-6 p-5 md:p-8">
        <ol className="grid grid-cols-3 gap-2">
          {STEPS.map((s, i) => (
            <li key={s}>
              <button type="button" disabled={i > step} aria-current={i === step ? "step" : undefined} onClick={() => setStep(i)}
                className={`min-h-11 w-full border-t-4 pt-2 text-left text-sm font-semibold ${i <= step ? "border-marigold" : "border-line text-slate"}`}>{s}</button>
            </li>
          ))}
        </ol>

        {step === 0 && (
          <div className="grid gap-5">
            <fieldset><legend className="mb-2 font-semibold">Travelling as</legend>
              <div className="flex flex-wrap gap-2">
                {TRAVELLER_TYPES.map((t) => (
                  <button key={t.id} type="button" className="chip" aria-pressed={draft.travellerType === t.id}
                    onClick={() => { set({ travellerType: t.id }); if (t.id === "solo") resize(1); if (t.id === "couple") resize(2); }}>{t.label}</button>
                ))}
              </div>
            </fieldset>
            {counter("Travellers", people, resize, 1, 12)}
            <div className="grid gap-3 sm:grid-cols-2">
              {draft.names.map((n, i) => (
                <label key={i} className="field text-sm">{i === 0 ? "Your name" : `Traveller ${i + 1} (optional)`}
                  <input required={i === 0} maxLength={60} value={n} className="input" autoComplete={i === 0 ? "name" : "off"}
                    onChange={(e) => set({ names: draft.names.map((x, j) => (j === i ? e.target.value : x)) })} />
                </label>
              ))}
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="grid gap-5">
            <label className="field">Destination
              <select className="input" value={dest.slug} onChange={(e) => { const d = destinations.find((x) => x.slug === e.target.value)!; set({ destinationSlug: d.slug, nights: d.nights }); }}>
                {(["india", "world"] as const).map((r) => (
                  <optgroup key={r} label={r === "india" ? "Within India" : "International"}>
                    {destinations.filter((d) => d.region === r).map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
                  </optgroup>
                ))}
              </select>
            </label>
            <label className="field">Month
              <select required className="input" value={draft.month} onChange={(e) => set({ month: e.target.value })}>
                {months.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
              </select>
            </label>
            {counter("Nights", draft.nights, (nights) => set({ nights }), 2, 21)}
          </div>
        )}

        {step === 2 && (
          <div className="grid gap-5">
            <fieldset className="grid gap-2"><legend className="mb-2 font-semibold">Stay</legend>
              {(Object.keys(STAY_TIERS) as StayTier[]).map((t) => (
                <label key={t} className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border-[1.5px] border-line px-4 py-2 has-checked:border-marigold has-checked:bg-marigold/15">
                  <input type="radio" name="stay" checked={draft.stay === t} onChange={() => set({ stay: t })} className="size-5 accent-[var(--pick)]" />
                  <span><strong>{STAY_TIERS[t].label}</strong><span className="block text-sm text-slate">{STAY_TIERS[t].note}</span></span>
                </label>
              ))}
            </fieldset>
            <fieldset><legend className="mb-2 font-semibold">Add to the trip</legend>
              <div className="flex flex-wrap gap-2">
                <label className="chip cursor-pointer"><input type="checkbox" className="sr-only" checked={draft.includeTransport} onChange={(e) => set({ includeTransport: e.target.checked })} />Flights or rail</label>
                {Object.entries(ACTIVITIES).map(([id, a]) => (
                  <label key={id} className="chip cursor-pointer">
                    <input type="checkbox" className="sr-only" checked={draft.activities.includes(id)}
                      onChange={(e) => set({ activities: e.target.checked ? [...draft.activities, id] : draft.activities.filter((x) => x !== id) })} />
                    {a.label}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        )}

        {error && <p role="alert" className="font-semibold text-[#b42318] dark:text-[#ff9d90]">{error}</p>}
        <div className="flex justify-between gap-3">
          {step > 0 ? <button type="button" className="btn btn-quiet" onClick={() => setStep(step - 1)}>Back</button> : <span />}
          <button className="btn btn-primary" disabled={busy || !ready}>{busy ? "Folding your trip..." : step < 2 ? "Continue" : "Create my Foldlink"}</button>
        </div>
      </form>

      <aside className="surface hidden gap-4 p-6 lg:sticky lg:top-24 lg:grid">
        <p className="font-display text-xl font-bold">{dest.name}, {draft.nights} nights</p>
        <PriceBreakdown quote={quote} people={people} />
        <p className="text-sm text-slate">Sample estimate. Not a fare or an offer.</p>
      </aside>

      <div className="fixed inset-x-0 bottom-[calc(3.6rem+env(safe-area-inset-bottom))] z-20 flex items-center justify-between gap-3 border-t border-line bg-paper px-4 py-3 lg:hidden">
        <p><strong className="font-display text-2xl">{rupees(quote.total)}</strong><span className="block text-xs text-slate">Sample total for {people}</span></p>
        <button type="button" className="chip mr-0" onClick={() => setBreakdown(true)}>See breakdown</button>
      </div>
      <Sheet open={breakdown} onClose={() => setBreakdown(false)} title={`${dest.name}, ${draft.nights} nights`}>
        <PriceBreakdown quote={quote} people={people} />
      </Sheet>
    </div>
  );
}
