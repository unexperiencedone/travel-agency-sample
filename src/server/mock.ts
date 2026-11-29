import { randomBytes } from "node:crypto";
import { destinations } from "../data/destinations.ts";
import { documentChecklist } from "../lib/documents.ts";
import { balances, quoteTrip } from "../lib/pricing.ts";
import type { Destination, Lead, Trip, TripView, Traveller } from "../lib/types.ts";
import type { Services } from "./contracts.ts";
import { ApiError, notFound } from "./errors.ts";
import { tripStore } from "./tripStore.ts";

/**
 * Demo backend. Trips are kept by tripStore (Redis when connected, so every server instance sees them; memory
 * otherwise). Each change loads the trip, edits it and saves it back. Leads are not kept: the demo only returns a
 * reference, and personal details stay out of the store.
 */
export const SAMPLE_TRIP_ID = "demo";

interface Store { leads: Lead[] }
const g = globalThis as typeof globalThis & { __foldaway?: Store };
const store: Store = (g.__foldaway ??= { leads: [] });

const token = (bytes = 16) => randomBytes(bytes).toString("base64url");
const traveller = (name: string): Traveller => ({ id: token(6), name, vote: null, documents: {} });

function destination(slug: string): Destination {
  const d = destinations.find((x) => x.slug === slug);
  if (!d) throw notFound("Destination");
  return d;
}

function view(trip: Trip): TripView {
  const quote = quoteTrip(destination(trip.destinationSlug), trip);
  return structuredClone({ ...trip, quote, balances: balances(trip, quote.total) });
}

function sampleTrip(): Trip {
  const next = new Date();
  next.setMonth(next.getMonth() + 3, 1);
  const people: Traveller[] = ["Meera", "Kabir", "Ananya", "Rohan"].map((n, i) => ({
    ...traveller(n), id: `t${i + 1}`,
  }));
  people[0]!.vote = "premium";
  people[1]!.vote = "comfort";
  people[0]!.documents = { passport: "received", photo: "received" };
  const trip: Trip = {
    id: SAMPLE_TRIP_ID,
    destinationSlug: "vietnam",
    month: `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}`,
    travellerType: "friends",
    options: { nights: 6, stay: "comfort", includeTransport: true, activities: ["food"] },
    travellers: people,
    payments: [],
    createdAt: new Date().toISOString(),
  };
  const share = view(trip).balances[0]!.share;
  trip.payments.push({ id: "p1", travellerId: "t1", amount: share, status: "paid", reference: "SAMPLE-001", createdAt: trip.createdAt });
  return trip;
}

async function load(id: string): Promise<Trip> {
  const trip = await tripStore().get(id);
  if (trip) return trip;
  if (id === SAMPLE_TRIP_ID) return sampleTrip();
  throw notFound("Trip");
}

/** Saves a changed trip and returns what the client sees. The sample trip is rebuilt on demand and never saved. */
async function saved(trip: Trip): Promise<TripView> {
  if (trip.id !== SAMPLE_TRIP_ID) await tripStore().save(trip);
  return view(trip);
}

function member(trip: Trip, travellerId: string): Traveller {
  const t = trip.travellers.find((x) => x.id === travellerId);
  if (!t) throw notFound("Traveller");
  return t;
}

export const mock: Services = {
  catalog: {
    list: async () => destinations,
    get: async (slug) => destinations.find((d) => d.slug === slug) ?? null,
  },
  trips: {
    async create(input) {
      destination(input.destinationSlug);
      const trip: Trip = {
        ...input,
        id: token(),
        travellers: input.travellers.map(traveller),
        payments: [],
        createdAt: new Date().toISOString(),
      };
      return saved(trip);
    },
    async get(id) {
      try {
        return view(await load(id));
      } catch (e) {
        if (e instanceof ApiError && e.status === 404) return null;
        throw e;
      }
    },
    async update(id, changes) {
      const trip = await load(id);
      trip.options = { ...trip.options, ...changes };
      return saved(trip);
    },
    async addTraveller(id, name) {
      const trip = await load(id);
      if (trip.travellers.length >= 12) throw new ApiError(409, "group_full", "A trip can hold 12 travellers.");
      trip.travellers.push(traveller(name));
      return saved(trip);
    },
    async vote(id, travellerId, stay) {
      const trip = await load(id);
      member(trip, travellerId).vote = stay;
      return saved(trip);
    },
    async recordDocument(id, { travellerId, documentId }) {
      const trip = await load(id);
      const allowed = documentChecklist(destination(trip.destinationSlug).region);
      if (!allowed.some((d) => d.id === documentId)) throw notFound("Document type");
      // Demo records the status only. No file content is received or stored.
      member(trip, travellerId).documents[documentId] = "received";
      return saved(trip);
    },
  },
  payments: {
    async checkout(tripId, travellerId) {
      const trip = await load(tripId);
      member(trip, travellerId);
      const due = view(trip).balances.find((b) => b.travellerId === travellerId)!.due;
      if (due <= 0) throw new ApiError(409, "nothing_due", "This share is already paid.");
      const payment = {
        id: token(8), travellerId, amount: due, status: "paid" as const,
        reference: `DEMO-${token(4).toUpperCase()}`, createdAt: new Date().toISOString(),
      };
      trip.payments.push(payment);
      return { status: "paid", payment, trip: await saved(trip) };
    },
    async applyEvent({ tripId, paymentId, status }) {
      const trip = await load(tripId);
      const payment = trip.payments.find((p) => p.id === paymentId);
      if (!payment) throw notFound("Payment");
      if (payment.status === "pending") { payment.status = status; await saved(trip); } // repeat events are ignored
    },
  },
  leads: {
    async create(lead) {
      store.leads.push(lead);
      if (store.leads.length > 500) store.leads.shift();
      return { reference: `FA-${token(4).toUpperCase()}` };
    },
  },
};
