"use client";
import { Check, ShareNetwork } from "@phosphor-icons/react/dist/ssr";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, type FormEvent } from "react";
import { api } from "@/lib/api";
import { documentChecklist } from "@/lib/documents";
import { rupees } from "@/lib/format";
import { ACTIVITIES, STAY_TIERS } from "@/lib/pricing";
import { whatsappLink } from "@/lib/site";
import { play } from "@/lib/sound";
import type { Destination, Payment, StayTier, TripOptions, TripView } from "@/lib/types";
import { refreshPlan } from "./FixedPlans";
import { Pip, PipNote } from "./Pip";
import { PriceBreakdown } from "./PriceBreakdown";

const TABS = ["Plan and price", "Group", "Documents", "Trip days", "Receipts"] as const;
type Tab = (typeof TABS)[number];
type Checkout = { status: "paid"; payment: Payment; trip: TripView } | { status: "redirect"; url: string };

export function TripClient({ initial, destination }: { initial: TripView; destination: Destination }) {
  const [trip, setTrip] = useState(initial);
  const [tab, setTab] = useState<Tab>("Plan and price");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error?: boolean; delta?: number } | null>(null);
  const base = `/trips/${trip.id}`;
  // A chime for each good outcome: plan saved, payment recorded, link copied.
  useEffect(() => { if (notice && !notice.error) play("chime"); }, [notice]);
  // A fixed plan on the home page shows what this page last showed: payments, travellers, nights.
  useEffect(() => { refreshPlan(trip, destination); }, [trip, destination]);
  const name = (id: string) => trip.travellers.find((t) => t.id === id)?.name ?? "Traveller";

  async function run(fn: () => Promise<void>) {
    setBusy(true); setNotice(null);
    try { await fn(); }
    catch (e) { setNotice({ text: (e as Error).message, error: true }); }
    finally { setBusy(false); }
  }
  const change = (patch: Partial<TripOptions>) => run(async () => {
    const next = await api<TripView>(base, "PATCH", patch);
    const delta = next.quote.total - trip.quote.total;
    setTrip(next);
    setNotice({ text: delta === 0 ? "Plan updated. Same price." : `Price ${delta > 0 ? "went up" : "went down"} by ${rupees(Math.abs(delta))}.`, delta });
  });
  const pay = (travellerId: string) => run(async () => {
    const res = await api<Checkout>(`${base}/payments`, "POST", { travellerId });
    if (res.status === "redirect") { window.location.assign(res.url); return; }
    setTrip(res.trip);
    setNotice({ text: `Demo payment recorded for ${name(travellerId)}. No money moved.` });
  });
  const share = () => run(async () => {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: `${destination.name} trip`, url }).catch(() => {});
    } else {
      await navigator.clipboard.writeText(url);
      setNotice({ text: "Link copied. Anyone with it can view and edit this trip." });
    }
  });

  const paid = trip.balances.reduce((n, b) => n + b.paid, 0);
  const month = new Date(`${trip.month}-01T00:00:00`).toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  const tally = (s: StayTier) => trip.travellers.filter((t) => t.vote === s);
  const tiers = Object.keys(STAY_TIERS) as StayTier[];
  const best = Math.max(...tiers.map((t) => tally(t).length));
  const leaders = tiers.filter((t) => best > 0 && tally(t).length === best);
  const winner = leaders.length === 1 ? leaders[0] : undefined;
  const chat = whatsappLink(`Hi, a question about my trip ${trip.id}`);

  return (
    <div className="grid gap-6">
      <div className="surface grid gap-4 p-5 md:grid-cols-[1fr_auto] md:items-center md:p-6">
        <p className="text-slate">{month} · {trip.travellers.length} travelling · {trip.options.nights} nights</p>
        <button type="button" onClick={share} className="btn btn-quiet md:row-span-2"><ShareNetwork size={20} />Share this link</button>
        <p><strong className="font-display text-4xl tabular-nums">{rupees(trip.quote.total)}</strong> <span className="text-slate">{rupees(paid)} paid so far</span></p>
      </div>

      <div role="tablist" aria-label="Trip sections" className="rail no-bar !gap-2"
        onKeyDown={(e) => {
          const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
          if (!step) return;
          const next = (TABS.indexOf(tab) + step + TABS.length) % TABS.length;
          setTab(TABS[next]!);
          (e.currentTarget.children[next] as HTMLElement).focus();
        }}>
        {TABS.map((t) => (
          <button key={t} role="tab" id={`tab-${TABS.indexOf(t)}`} aria-controls="trip-panel" aria-selected={tab === t} tabIndex={tab === t ? 0 : -1}
            onClick={() => setTab(t)} className="chip">{t}</button>
        ))}
      </div>

      <div aria-live="polite">
        {notice && (
          <p className={`flex items-center gap-3 rounded-xl px-4 py-3 font-semibold ${notice.error ? "bg-[#fde8e6] text-[#8a1c13]" : "bg-marigold text-[#10213f]"}`}>
            <Pip className="size-8 shrink-0" />{notice.text}
          </p>
        )}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={tab} id="trip-panel" role="tabpanel" aria-labelledby={`tab-${TABS.indexOf(tab)}`} aria-busy={busy}
          initial={{ opacity: 0, rotateX: -8, y: 12 }} animate={{ opacity: 1, rotateX: 0, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="origin-top">

          {tab === "Plan and price" && (
            <div className="grid items-start gap-4 lg:grid-cols-2">
              <fieldset disabled={busy} className="surface grid gap-5 p-5">
                <legend className="sr-only">Change the plan</legend>
                <div><p className="mb-2 font-semibold">Stay</p>
                  <div className="flex flex-wrap gap-2">
                    {tiers.map((s) => <button key={s} type="button" className="chip" aria-pressed={trip.options.stay === s} onClick={() => change({ stay: s })}>{STAY_TIERS[s].label}</button>)}
                  </div>
                  <p className="mt-2 text-sm text-slate">{STAY_TIERS[trip.options.stay].note}</p>
                </div>
                <div><p className="mb-2 font-semibold">Nights</p>
                  <div className="flex items-center gap-3">
                    <button type="button" className="chip" disabled={trip.options.nights <= 2} onClick={() => change({ nights: trip.options.nights - 1 })}>One less</button>
                    <output className="text-2xl font-bold">{trip.options.nights}</output>
                    <button type="button" className="chip" disabled={trip.options.nights >= 21} onClick={() => change({ nights: trip.options.nights + 1 })}>One more</button>
                  </div>
                </div>
                <div><p className="mb-2 font-semibold">Included</p>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className="chip" aria-pressed={trip.options.includeTransport} onClick={() => change({ includeTransport: !trip.options.includeTransport })}>Flights or rail</button>
                    {Object.entries(ACTIVITIES).map(([id, a]) => {
                      const on = trip.options.activities.includes(id);
                      return <button key={id} type="button" className="chip" aria-pressed={on}
                        onClick={() => change({ activities: on ? trip.options.activities.filter((x) => x !== id) : [...trip.options.activities, id] })}>{a.label}</button>;
                    })}
                  </div>
                </div>
              </fieldset>
              <div className="surface grid gap-4 p-5">
                <PriceBreakdown quote={trip.quote} people={trip.travellers.length} />
                <p className="text-sm text-slate">Sample rates. A real quote needs supplier prices and tax advice.</p>
              </div>
            </div>
          )}

          {tab === "Group" && (
            <div className="grid items-start gap-4 lg:grid-cols-2">
              <div className="surface grid gap-4 p-5">
                <h2 className="!text-2xl">Shares</h2>
                <ul className="grid gap-3">
                  {trip.balances.map((b) => (
                    <li key={b.travellerId} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-sky p-3">
                      <p className="font-semibold">{name(b.travellerId)}
                        <span className="block text-sm font-normal text-slate">
                          Share {rupees(b.share)}{b.paid > 0 && `, paid ${rupees(b.paid)}`}{b.credit > 0 && `, credit ${rupees(b.credit)}`}
                        </span>
                      </p>
                      {b.due > 0
                        ? <button type="button" disabled={busy} onClick={() => pay(b.travellerId)} className="btn btn-primary !min-h-11">Pay {rupees(b.due)}</button>
                        : <span className="inline-flex items-center gap-1.5 font-bold text-palm"><Check size={20} weight="bold" />Paid</span>}
                    </li>
                  ))}
                </ul>
                <AddTraveller disabled={busy || trip.travellers.length >= 12} onAdd={(n) => run(async () => setTrip(await api<TripView>(`${base}/travellers`, "POST", { name: n })))} />
              </div>
              <div className="surface grid gap-4 p-5">
                <h2 className="!text-2xl">Vote on the stay</h2>
                <ul className="grid gap-3">
                  {trip.travellers.map((t) => (
                    <li key={t.id}>
                      <label className="flex items-center justify-between gap-3 font-semibold">{t.name}
                        <select className="input !w-44" disabled={busy} value={t.vote ?? ""}
                          onChange={(e) => run(async () => setTrip(await api<TripView>(`${base}/votes`, "POST", { travellerId: t.id, stay: e.target.value })))}>
                          <option value="" disabled>No vote yet</option>
                          {tiers.map((s) => <option key={s} value={s}>{STAY_TIERS[s].label}</option>)}
                        </select>
                      </label>
                    </li>
                  ))}
                </ul>
                <p className="tear pt-4">{tiers.map((s) => `${STAY_TIERS[s].label} ${tally(s).length}`).join(", ")}</p>
                {winner && winner !== trip.options.stay
                  ? <button type="button" disabled={busy} className="btn btn-quiet" onClick={() => change({ stay: winner })}>Switch to {STAY_TIERS[winner].label}</button>
                  : <p className="text-slate">{winner ? "The plan matches the group's vote." : best ? "It's a tie. One more vote decides." : "No votes yet."}</p>}
              </div>
            </div>
          )}

          {tab === "Documents" && (
            <div className="grid gap-4">
              <p className="max-w-[60ch] text-slate">Typical documents only. Entry and visa rules differ by country and change, so a planner must confirm them. This demo records the file name and never uploads the file.</p>
              <ul className="grid gap-4 md:grid-cols-2">
                {trip.travellers.map((t) => (
                  <li key={t.id} className="surface grid content-start gap-3 p-5">
                    <h3 className="text-xl">{t.name}</h3>
                    {documentChecklist(destination.region).map((doc) => {
                      const status = t.documents[doc.id] ?? "needed";
                      return (
                        <div key={doc.id} className="flex items-center justify-between gap-3">
                          <p>{doc.label}</p>
                          {status === "needed" ? (
                            <label className="chip cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-blue">Add
                              <input type="file" accept="image/*,.pdf" disabled={busy} className="sr-only" aria-label={`Add ${doc.label} for ${t.name}`}
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) run(async () => setTrip(await api<TripView>(`${base}/documents`, "POST", { travellerId: t.id, documentId: doc.id, fileName: file.name.slice(0, 200) })));
                                }} />
                            </label>
                          ) : <span className="inline-flex shrink-0 items-center gap-1.5 font-bold text-palm"><Check size={20} weight="bold" />{status === "verified" ? "Verified" : "Received"}</span>}
                        </div>
                      );
                    })}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {tab === "Trip days" && (
            <div className="grid gap-4">
              <ol className="grid gap-3">
                {Array.from({ length: trip.options.nights + 1 }, (_, i) => {
                  const last = i === trip.options.nights;
                  const title = i === 0 ? `Arrive in ${destination.name}` : last ? "Head home" : destination.highlights[(i - 1) % destination.highlights.length]!;
                  const repeat = !last && i > destination.highlights.length;
                  return (
                    <li key={i} className="surface flex gap-4 p-4">
                      <span className="grid size-12 shrink-0 place-items-center rounded-full bg-marigold font-bold text-[#10213f]">{i + 1}</span>
                      <p className="self-center font-semibold">{repeat ? "Free day" : title}</p>
                    </li>
                  );
                })}
              </ol>
              <PipNote title="Vouchers appear here after booking" form="train">
                <p>Hotel and transport vouchers will be listed once a booking is confirmed.</p>
                {chat && <a href={chat} target="_blank" rel="noopener noreferrer" className="btn btn-quiet">Message the planner</a>}
              </PipNote>
            </div>
          )}

          {tab === "Receipts" && (trip.payments.length === 0
            ? <PipNote title="No payments yet"><button type="button" className="btn btn-primary" onClick={() => setTab("Group")}>Go to shares</button></PipNote>
            : <ul className="grid gap-3">
                {trip.payments.map((p) => (
                  <li key={p.id} className="surface flex flex-wrap items-center justify-between gap-3 p-4">
                    <p className="font-semibold">{name(p.travellerId)}<span className="block text-sm font-normal text-slate">{p.reference}, {new Date(p.createdAt).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}</span></p>
                    <p className="font-bold">{rupees(p.amount)} <span className="font-normal text-slate">{p.status}</span></p>
                  </li>
                ))}
              </ul>)}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function AddTraveller({ onAdd, disabled }: { onAdd: (name: string) => void; disabled: boolean }) {
  const [value, setValue] = useState("");
  const submit = (e: FormEvent) => { e.preventDefault(); if (value.trim()) { onAdd(value.trim()); setValue(""); } };
  return (
    <form onSubmit={submit} className="tear flex gap-2 pt-4">
      <input aria-label="Name of new traveller" placeholder="Friend's name" maxLength={60} value={value} onChange={(e) => setValue(e.target.value)} className="input" />
      <button disabled={disabled} className="btn btn-quiet">Add</button>
    </form>
  );
}
