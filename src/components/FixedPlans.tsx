"use client";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { rupees } from "@/lib/format";
import { localList } from "@/lib/localStore";
import type { Destination, TripView } from "@/lib/types";
import { FoldItem, FoldList, FoldPass } from "./FoldPass";
import { PipNote } from "./Pip";

/** A trip the visitor has fixed, as it stood the last time they saw it. Kept on this device. */
export interface FixedPlan {
  id: string; slug: string; name: string; area: string; month: string;
  nights: number; people: number; total: number; perPerson: number; paid: number; savedAt: string;
}

const isPlan = (p: unknown): p is FixedPlan => {
  const x = p as Partial<FixedPlan> | null;
  return !!x && typeof x.id === "string" && typeof x.slug === "string" && typeof x.name === "string" && typeof x.month === "string" && typeof x.total === "number";
};
const store = localList("foldaway:plans", isPlan, 12);

const snapshot = (trip: TripView, d: Destination): FixedPlan => ({
  id: trip.id, slug: d.slug, name: d.name, area: d.area, month: trip.month, nights: trip.options.nights,
  people: trip.travellers.length, total: trip.quote.total, perPerson: trip.quote.perPerson,
  paid: trip.balances.reduce((n, b) => n + b.paid, 0), savedAt: new Date().toISOString(),
});

/** Called once a trip is created: it becomes a fixed plan, newest first. */
export function savePlan(trip: TripView, d: Destination) {
  store.write([snapshot(trip, d), ...store.read().filter((p) => p.id !== trip.id)]);
}

/** Keeps a saved plan's numbers current when its trip page shows a change. Trips never saved are left alone. */
export function refreshPlan(trip: TripView, d: Destination) {
  const now = store.read();
  const at = now.findIndex((p) => p.id === trip.id);
  if (at < 0) return;
  const next = snapshot(trip, d);
  const old = now[at]!;
  if (old.total === next.total && old.paid === next.paid && old.people === next.people && old.nights === next.nights) return;
  store.write(now.map((p, i) => (i === at ? next : p)));
}

const monthName = (m: string) => {
  const d = new Date(`${m}-01T00:00:00`);
  return Number.isNaN(d.getTime()) ? m : d.toLocaleDateString("en-IN", { month: "short", year: "numeric" });
};

/**
 * "Your fixed plans" on the home page: every trip fixed on this device as a folded boarding pass. Shows nothing
 * until the first trip is fixed. It has no data-tour on purpose: it only appears after hydration, and the tour
 * gathers its sections before that, so a tour section here would stay hidden.
 */
export function FixedPlans() {
  const plans = store.use();
  if (!plans.length) return null;
  return (
    <section className="section max-md:!pb-6" aria-labelledby="fixed-title">
      <div className="wrap grid gap-5">
        <div className="grid gap-1">
          <h2 id="fixed-title">Your fixed plans</h2>
          <p className="text-slate">Saved on this device. Tap a pass to unfold it.</p>
        </div>
        <PlanPasses plans={plans} />
      </div>
    </section>
  );
}

/** The Foldlink page: the same passes, or a way to make the first one. */
export function FoldlinkList() {
  const plans = store.use();
  // Saved plans are only known in the browser; wait for it rather than flashing "none yet".
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!ready) return <div className="min-h-40" aria-busy="true" />;
  if (!plans.length) {
    return (
      <PipNote title="No Foldlinks yet">
        <p>Plan a trip and its Foldlink lands here: the plan, the price, everyone&apos;s share and the documents, on one link.</p>
        <Link href="/plan" className="btn btn-primary">Plan my trip</Link>
      </PipNote>
    );
  }
  return <PlanPasses plans={plans} />;
}

function PlanPasses({ plans }: { plans: FixedPlan[] }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <FoldList className="max-w-2xl">
      {plans.map((p) => (
        <FoldItem key={p.id}>
          <FoldPass slug={p.slug} alt={`${p.name}, ${p.area}`} open={open === p.id} onToggle={() => setOpen(open === p.id ? null : p.id)}
            title={p.name} sub={`${monthName(p.month)} · ${p.nights}N / ${p.nights + 1}D`}
            stub={<><strong className="text-sm tabular-nums">{rupees(p.total)}</strong><span className="text-[11px] text-slate">{p.people} {p.people === 1 ? "traveller" : "travellers"}</span></>}>
            <dl className="grid grid-cols-3 gap-2 text-sm">
              <Fact label="Per person">{rupees(p.perPerson)}</Fact>
              <Fact label="Paid">{rupees(p.paid)}</Fact>
              <Fact label="Left to pay">{rupees(Math.max(0, p.total - p.paid))}</Fact>
            </dl>
            <span aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-line">
              <span className="block h-full rounded-full bg-palm" style={{ width: `${p.total ? Math.min(100, (p.paid / p.total) * 100) : 0}%` }} />
            </span>
            <Link href={`/trip/${p.id}`} className="btn btn-primary !min-h-11">Open the Foldlink <ArrowRight size={18} weight="bold" /></Link>
          </FoldPass>
        </FoldItem>
      ))}
    </FoldList>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return <div className="grid gap-0.5 rounded-[12px] bg-sky px-3 py-2"><dt className="text-xs text-slate">{label}</dt><dd className="font-bold tabular-nums">{children}</dd></div>;
}
