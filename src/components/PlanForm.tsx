"use client";
import { Check, Compass, MagnifyingGlass, Minus, Plus } from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { api } from "@/lib/api";
import { rupees } from "@/lib/format";
import { ACTIVITIES, quoteTrip, STAY_TIERS } from "@/lib/pricing";
import { photo, TRAVELLER_TYPES } from "@/lib/site";
import { play } from "@/lib/sound";
import type { Destination, StayTier, TravellerType, TripView } from "@/lib/types";
import { fromPrice } from "./DestinationCard";
import { savePlan } from "./FixedPlans";
import { usePicks } from "./Picker";
import { PriceBreakdown } from "./PriceBreakdown";
import { Sheet } from "./Sheet";

interface Draft {
  destinationSlug: string; travellerType: TravellerType; names: string[];
  month: string; nights: number; stay: StayTier; includeTransport: boolean; activities: string[];
}
const KEY = "foldaway:draft";
/** The place comes first: everything after it (length, price, what to add) depends on where you are going. */
const STEPS = ["Where to", "Who is going", "When", "Your style"];
const LAST = STEPS.length - 1;

export function PlanForm({ destinations, initialSlug }: { destinations: Destination[]; initialSlug?: string }) {
  const router = useRouter();
  const first = destinations.find((d) => d.slug === initialSlug);
  // Arriving from a trip page, the place is already chosen, so start on the next step.
  const [step, setStep] = useState(first ? 1 : 0);
  const form = useRef<HTMLFormElement>(null);
  const [months, setMonths] = useState<{ id: string; label: string }[]>([]);
  const [draft, setDraft] = useState<Draft>({
    destinationSlug: first?.slug ?? "", travellerType: "couple", names: ["", ""], month: "",
    nights: first?.nights ?? 5, stay: "comfort", includeTransport: true, activities: [],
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
      if (first) { next.destinationSlug = first.slug; next.nights = first.nights; }
      if (!destinations.some((x) => x.slug === next.destinationSlug)) next.destinationSlug = "";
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

  const dest = destinations.find((d) => d.slug === draft.destinationSlug);
  const people = draft.names.length;
  const options = { nights: draft.nights, stay: draft.stay, includeTransport: draft.includeTransport, activities: draft.activities };
  const quote = dest && quoteTrip(dest, { options, travellers: draft.names.map((n, i) => ({ id: String(i), name: n, vote: null, documents: {} })) });

  const choose = (d: Destination) => {
    set({ destinationSlug: d.slug, nights: d.nights });
    setError("");
    setStep(1);
  };
  // Each new step starts at its top, even when the button that led to it was further down the page.
  const shown = useRef(step);
  useEffect(() => {
    if (shown.current === step) return;
    shown.current = step;
    const el = form.current;
    if (el && el.getBoundingClientRect().top < 64) el.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [step]);

  const resize = (n: number) => set({ names: Array.from({ length: Math.min(12, Math.max(1, n)) }, (_, i) => draft.names[i] ?? "") });

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!dest) { setStep(0); setError("Choose a place first."); return; }
    if (step < LAST) { setStep(step + 1); return; }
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
      <form ref={form} onSubmit={submit} className="surface grid scroll-mt-16 gap-6 p-5 md:p-8">
        <ol className="grid grid-cols-4 gap-2">
          {STEPS.map((s, i) => (
            <li key={s}>
              <button type="button" disabled={i > step || (i > 0 && !dest)} aria-current={i === step ? "step" : undefined} onClick={() => setStep(i)}
                className={`min-h-11 w-full border-t-4 pt-2 text-left text-sm font-semibold ${i <= step ? "border-marigold" : "border-line text-slate"}`}>{s}</button>
            </li>
          ))}
        </ol>

        {step === 0 && <Chooser destinations={destinations} chosen={draft.destinationSlug} onChoose={choose} />}

        {step > 0 && dest && (
          <div className="flex items-center gap-3 rounded-[14px] bg-sky p-2 pr-2.5">
            <span className="relative size-12 shrink-0 overflow-hidden rounded-[10px] bg-line"><Image src={photo(dest.slug)} alt="" fill sizes="48px" className="photo object-cover" /></span>
            <span className="min-w-0 flex-1"><strong className="block truncate font-display text-lg leading-tight">{dest.name}</strong><span className="block truncate text-xs text-slate">{dest.area}</span></span>
            <button type="button" className="chip !min-h-9 !px-3 !text-sm" onClick={() => setStep(0)}>Change</button>
          </div>
        )}

        {step === 1 && (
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

        {step === 2 && (
          <div className="grid gap-5">
            <label className="field">Month
              <select required className="input" value={draft.month} onChange={(e) => set({ month: e.target.value })}>
                {months.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
              </select>
            </label>
            {counter("Nights", draft.nights, (nights) => set({ nights }), 2, 21)}
            {dest && <p className="-mt-2 text-sm text-slate">{dest.nights} nights is a comfortable first visit to {dest.name}.</p>}
          </div>
        )}

        {step === 3 && (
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
          <button className="btn btn-primary" disabled={busy || !ready || !dest}>{busy ? "Folding your trip..." : step < LAST ? "Continue" : "Create my Foldlink"}</button>
        </div>
      </form>

      <aside className="surface hidden gap-4 p-6 lg:sticky lg:top-24 lg:grid">
        {dest && quote ? <>
          <p className="font-display text-xl font-bold">{dest.name}, {draft.nights} nights</p>
          <PriceBreakdown quote={quote} people={people} />
          <p className="text-sm text-slate">Sample estimate. Not a fare or an offer.</p>
        </> : <p className="text-slate">Choose a place and its price, item by item, shows here.</p>}
      </aside>

      {/* The price bar only appears once there is a place to price. */}
      {dest && quote && <>
        <div className="fixed inset-x-0 bottom-[calc(3.6rem+env(safe-area-inset-bottom))] z-20 flex items-center justify-between gap-3 border-t border-line bg-paper px-4 py-3 lg:hidden">
          <p><strong className="font-display text-2xl">{rupees(quote.total)}</strong><span className="block text-xs text-slate">Sample total for {people}</span></p>
          <button type="button" className="chip mr-0" onClick={() => setBreakdown(true)}>See breakdown</button>
        </div>
        <Sheet open={breakdown} onClose={() => setBreakdown(false)} title={`${dest.name}, ${draft.nights} nights`}>
          <PriceBreakdown quote={quote} people={people} />
        </Sheet>
      </>}
    </div>
  );
}

const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const REGIONS = [["", "All"], ["india", "Within India"], ["world", "International"]] as const;

/**
 * Step one: a searchable list of every place instead of a dropdown, so a long list can be narrowed by typing and
 * each place shows its photo and price. Your picks come first. One tap chooses and moves on.
 */
function Chooser({ destinations, chosen, onChoose }: { destinations: Destination[]; chosen: string; onChoose: (d: Destination) => void }) {
  const picks = usePicks();
  const [q, setQ] = useState("");
  const [region, setRegion] = useState<"" | "india" | "world">("");
  const priced = useMemo(() => destinations.map((d) => ({ d, price: fromPrice(d) })).sort((a, b) => a.d.name.localeCompare(b.d.name)), [destinations]);
  const term = plain(q.trim());
  const hits = priced.filter(({ d }) => (!region || d.region === region) && (!term || plain(`${d.name} ${d.area}`).includes(term)));
  const picked = picks.map((p) => p.slug);
  const groups = [
    { id: "picks", label: "Your picks", items: hits.filter(({ d }) => picked.includes(d.slug)) },
    { id: "india", label: "Within India", items: hits.filter(({ d }) => d.region === "india" && !picked.includes(d.slug)) },
    { id: "world", label: "International", items: hits.filter(({ d }) => d.region === "world" && !picked.includes(d.slug)) },
  ].filter((g) => g.items.length);
  const best = groups[0]?.items[0]?.d;

  return (
    <div className="grid gap-3">
      {/* For anyone without a place in mind yet: browse the map, pick a few, then come back. */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="field" htmlFor="place-search">Where do you want to go?</label>
        <Link href="/explore" className="chip !min-h-9 !text-sm"><Compass size={16} weight="bold" aria-hidden="true" /> Not sure? Explore</Link>
      </div>
      <span className="relative -mt-1">
        <MagnifyingGlass size={18} weight="bold" aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate" />
        <input id="place-search" type="search" className="input !pl-10" value={q} onChange={(e) => setQ(e.target.value)}
          placeholder={`Search ${destinations.length} places, like Goa or Japan`} enterKeyHint="go" autoComplete="off" aria-controls="place-list"
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (best) onChoose(best); } }} />
      </span>
      <div role="group" aria-label="Region" className="flex flex-wrap gap-2">
        {REGIONS.map(([id, label]) => <button key={id || "all"} type="button" className="chip !min-h-9 !text-sm" aria-pressed={region === id} onClick={() => setRegion(id)}>{label}</button>)}
      </div>
      <div id="place-list" aria-live="polite" className="max-h-[min(26rem,50dvh)] overflow-y-auto overscroll-contain rounded-[16px] ring-1 ring-line">
        {groups.map((g) => (
          <section key={g.id} aria-label={g.label}>
            <p className="sticky top-0 z-[1] bg-paper/95 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-slate backdrop-blur">{g.label} · {g.items.length}</p>
            <ul>
              {g.items.map(({ d, price }) => {
                const on = d.slug === chosen;
                return (
                  <li key={d.slug}>
                    <button type="button" aria-pressed={on} onClick={() => onChoose(d)}
                      className="grid min-h-14 w-full grid-cols-[2.75rem_minmax(0,1fr)_auto] items-center gap-3 px-3 py-2 text-left hover:bg-sky aria-pressed:bg-marigold/20">
                      <span className="relative size-11 overflow-hidden rounded-[10px] bg-line"><Image src={photo(d.slug)} alt="" fill sizes="44px" className="photo object-cover" /></span>
                      <span className="min-w-0"><strong className="block truncate">{d.name}</strong><span className="block truncate text-xs text-slate">{d.area} · {d.nights}N</span></span>
                      <span className="flex items-center gap-2 text-right text-sm"><span><strong className="tabular-nums">{rupees(price)}</strong><span className="block text-[11px] text-slate">per person</span></span>
                        {on && <Check size={18} weight="bold" className="text-[var(--pick)]" />}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        {!groups.length && (
          <p className="grid gap-2 p-4 text-sm text-slate">Nothing matches &ldquo;{q}&rdquo;{region ? ` ${region === "india" ? "within India" : "abroad"}` : ""}.
            <button type="button" className="chip w-fit !min-h-9 !text-sm" onClick={() => { setQ(""); setRegion(""); }}>Show every place</button></p>
        )}
      </div>
    </div>
  );
}
