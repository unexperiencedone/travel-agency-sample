import type { Destination, Lead, Payment, StayTier, TripView } from "../lib/types.ts";
import type { CreateTripInput, DocumentInput, PaymentEvent, UpdateTripInput } from "./schemas.ts";

/** The seam between the website and a backend. Implement these over HTTP to go live. */
export interface CatalogService {
  list(): Promise<Destination[]>;
  get(slug: string): Promise<Destination | null>;
}

export interface TripService {
  create(input: CreateTripInput): Promise<TripView>;
  get(id: string): Promise<TripView | null>;
  update(id: string, changes: UpdateTripInput): Promise<TripView>;
  addTraveller(id: string, name: string): Promise<TripView>;
  vote(id: string, travellerId: string, stay: StayTier): Promise<TripView>;
  recordDocument(id: string, input: DocumentInput): Promise<TripView>;
}

export type CheckoutResult =
  | { status: "paid"; payment: Payment; trip: TripView }
  | { status: "redirect"; url: string };

export interface PaymentService {
  /** The amount is always computed server-side from the traveller's balance. */
  checkout(tripId: string, travellerId: string): Promise<CheckoutResult>;
  applyEvent(event: PaymentEvent): Promise<void>;
}

export interface LeadService {
  create(lead: Lead): Promise<{ reference: string }>;
}

export interface Services {
  catalog: CatalogService;
  trips: TripService;
  payments: PaymentService;
  leads: LeadService;
}
