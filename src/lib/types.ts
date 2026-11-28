export type Region = "india" | "world";
export type Mood = "slow" | "wild" | "romantic" | "soulful" | "city" | "beach";
export type TravellerType = "couple" | "family" | "friends" | "solo" | "seniors";

export interface Destination {
  slug: string;
  name: string;
  region: Region;
  area: string;
  blurb: string;
  moods: Mood[];
  goodFor: TravellerType[];
  nights: number;
  /** Sample rates in whole rupees. */
  stayPerRoomNight: number;
  transportPerPerson: number;
  highlights: string[];
}

export type StayTier = "comfort" | "premium" | "signature";

export interface TripOptions {
  nights: number;
  stay: StayTier;
  includeTransport: boolean;
  activities: string[];
}

export interface Traveller {
  id: string;
  name: string;
  vote: StayTier | null;
  documents: Record<string, DocumentStatus>;
}

export type DocumentStatus = "needed" | "received" | "verified";

export interface Payment {
  id: string;
  travellerId: string;
  amount: number;
  status: "pending" | "paid" | "failed";
  createdAt: string;
  reference: string;
}

export interface PriceLine {
  key: string;
  label: string;
  detail: string;
  amount: number;
}

export interface Quote {
  lines: PriceLine[];
  total: number;
  perPerson: number;
}

export interface Trip {
  id: string;
  destinationSlug: string;
  month: string;
  travellerType: TravellerType;
  options: TripOptions;
  travellers: Traveller[];
  payments: Payment[];
  createdAt: string;
}

export interface TravellerBalance {
  travellerId: string;
  share: number;
  paid: number;
  due: number;
  credit: number;
}

/** What the API returns: the stored trip plus server-computed money. */
export interface TripView extends Trip {
  quote: Quote;
  balances: TravellerBalance[];
}

export type LeadTopic =
  | "plan" | "visa" | "insurance" | "forex" | "flights"
  | "group" | "consultation" | "contact";

export interface Lead {
  topic: LeadTopic;
  name: string;
  phone: string;
  message: string;
  consent: true;
}
