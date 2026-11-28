import type { Destination, Quote, PriceLine, StayTier, Trip, TravellerBalance } from "./types.ts";

/** Sample business rules. Confirm every rate with an accountant before production. */
export const RATES = {
  serviceFee: 0.08,
  gst: 0.05,
  tcsOverseas: 0.02,
} as const;

export const STAY_TIERS: Record<StayTier, { label: string; multiplier: number; note: string }> = {
  comfort: { label: "Comfort", multiplier: 1, note: "Clean 3-star stays, central" },
  premium: { label: "Premium", multiplier: 1.55, note: "4-star stays with breakfast" },
  signature: { label: "Signature", multiplier: 2.4, note: "5-star or boutique stays" },
};

export const ACTIVITIES: Record<string, { label: string; perPerson: number }> = {
  guided: { label: "Guided day tour", perPerson: 2400 },
  food: { label: "Local food walk", perPerson: 1600 },
  adventure: { label: "Adventure session", perPerson: 3500 },
  transfers: { label: "Private airport transfers", perPerson: 1200 },
};

export type PricedDestination = Pick<Destination, "region" | "stayPerRoomNight" | "transportPerPerson">;

export function quoteTrip(dest: PricedDestination, trip: Pick<Trip, "options" | "travellers">): Quote {
  const people = Math.max(1, trip.travellers.length);
  const rooms = Math.ceil(people / 2);
  const { nights, stay, includeTransport, activities } = trip.options;
  const tier = STAY_TIERS[stay];
  const lines: PriceLine[] = [];
  const add = (key: string, label: string, detail: string, amount: number) =>
    lines.push({ key, label, detail, amount: Math.round(amount) });

  add("stay", `${tier.label} stay`, `${rooms} room${rooms > 1 ? "s" : ""} x ${nights} nights`,
    dest.stayPerRoomNight * tier.multiplier * rooms * nights);
  if (includeTransport) {
    add("transport", "Flights or rail", `${people} x return fare`, dest.transportPerPerson * people);
  }
  for (const id of activities) {
    const a = ACTIVITIES[id];
    if (a) add(`activity-${id}`, a.label, `${people} x`, a.perPerson * people);
  }
  const sum = () => lines.reduce((n, l) => n + l.amount, 0);
  add("service", "Our service fee", `${pct(RATES.serviceFee)} of trip cost`, sum() * RATES.serviceFee);
  add("gst", "GST", `${pct(RATES.gst)}, sample rate`, sum() * RATES.gst);
  if (dest.region === "world") {
    add("tcs", "TCS (overseas package)", `${pct(RATES.tcsOverseas)}, sample rate`, sum() * RATES.tcsOverseas);
  }
  const total = sum();
  return { lines, total, perPerson: Math.round(total / people) };
}

const pct = (r: number) => `${Math.round(r * 100)}%`;

/** Whole-rupee shares that always add up to the total. */
export function splitEvenly(total: number, parts: number): number[] {
  const base = Math.floor(total / parts);
  const extra = total - base * parts;
  return Array.from({ length: parts }, (_, i) => base + (i < extra ? 1 : 0));
}

export function balances(trip: Pick<Trip, "travellers" | "payments">, total: number): TravellerBalance[] {
  const shares = splitEvenly(total, Math.max(1, trip.travellers.length));
  return trip.travellers.map((t, i) => {
    const share = shares[i] ?? 0;
    const paid = trip.payments
      .filter((p) => p.travellerId === t.id && p.status === "paid")
      .reduce((n, p) => n + p.amount, 0);
    return { travellerId: t.id, share, paid, due: Math.max(0, share - paid), credit: Math.max(0, paid - share) };
  });
}
