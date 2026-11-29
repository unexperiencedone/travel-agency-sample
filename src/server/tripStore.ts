import { Redis } from "@upstash/redis";
import type { Trip } from "../lib/types.ts";

/**
 * Where demo trips are kept. On Vercel every request can land on a different server instance, so a trip kept in one
 * instance's memory is missing from the next (the Foldlink then shows "not found"). With the Upstash Redis
 * integration connected (KV_REST_API_URL and KV_REST_API_TOKEN set), trips live there and every instance sees them.
 * Without it, as in local development and tests, they stay in memory.
 */
export interface TripStore {
  get(id: string): Promise<Trip | null>;
  save(trip: Trip): Promise<void>;
  readonly kind: "redis" | "memory";
}

/** Demo trips tidy themselves away after this long. */
const KEEP_SECONDS = 60 * 60 * 24 * 60;
const key = (id: string) => `foldaway:trip:${id}`;

function redisStore(url: string, token: string): TripStore {
  const redis = new Redis({ url, token });
  return {
    kind: "redis",
    get: async (id) => (await redis.get<Trip>(key(id))) ?? null,
    save: async (trip) => { await redis.set(key(trip.id), trip, { ex: KEEP_SECONDS }); },
  };
}

/** Keeps at most this many trips, dropping the oldest. */
const MAX_IN_MEMORY = 500;

function memoryStore(): TripStore {
  const g = globalThis as typeof globalThis & { __foldawayTrips?: Map<string, Trip> };
  const trips = (g.__foldawayTrips ??= new Map());
  return {
    kind: "memory",
    get: async (id) => structuredClone(trips.get(id) ?? null),
    save: async (trip) => {
      trips.delete(trip.id);
      trips.set(trip.id, structuredClone(trip));
      if (trips.size > MAX_IN_MEMORY) trips.delete(trips.keys().next().value!);
    },
  };
}

let chosen: TripStore | null = null;

export function tripStore(): TripStore {
  if (!chosen) {
    const url = process.env.KV_REST_API_URL;
    const token = process.env.KV_REST_API_TOKEN;
    chosen = url && token ? redisStore(url, token) : memoryStore();
  }
  return chosen;
}
