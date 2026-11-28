import type { Destination, TripView } from "../lib/types.ts";
import type { Services } from "./contracts.ts";
import { backendConfig } from "./config.ts";
import { ApiError } from "./errors.ts";

/** Calls your backend. Paths and payloads are documented in docs/03-api.md. */
async function call<T>(method: string, path: string, body?: unknown, revalidate?: number): Promise<T> {
  const { baseUrl, apiKey } = backendConfig();
  let res: Response;
  try {
    res = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        Accept: "application/json",
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      // Catalogue reads are cached so pages can be prerendered; everything else is always fresh.
      ...(revalidate ? { next: { revalidate } } : { cache: "no-store" as const }),
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new ApiError(502, "backend_unreachable", "Our booking system is not responding. Try again shortly.");
  }
  if (!res.ok) {
    // Pass through client errors; hide backend internals on server errors.
    const data = (await res.json().catch(() => null)) as { error?: { code?: string; message?: string } } | null;
    if (res.status >= 400 && res.status < 500 && res.status !== 401 && res.status !== 403) {
      throw new ApiError(res.status, data?.error?.code ?? "rejected", data?.error?.message ?? "Request rejected.");
    }
    throw new ApiError(502, "backend_error", "Our booking system returned an error. Try again shortly.");
  }
  return (await res.json()) as T;
}

const orNull = async <T>(p: Promise<T>): Promise<T | null> =>
  p.catch((e: unknown) => {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  });

const seg = encodeURIComponent;

export const live: Services = {
  catalog: {
    list: () => call<Destination[]>("GET", "/destinations", undefined, 300),
    get: (slug) => orNull(call<Destination>("GET", `/destinations/${seg(slug)}`, undefined, 300)),
  },
  trips: {
    create: (input) => call<TripView>("POST", "/trips", input),
    get: (id) => orNull(call<TripView>("GET", `/trips/${seg(id)}`)),
    update: (id, changes) => call<TripView>("PATCH", `/trips/${seg(id)}`, changes),
    addTraveller: (id, name) => call<TripView>("POST", `/trips/${seg(id)}/travellers`, { name }),
    vote: (id, travellerId, stay) => call<TripView>("POST", `/trips/${seg(id)}/votes`, { travellerId, stay }),
    recordDocument: (id, input) => call<TripView>("POST", `/trips/${seg(id)}/documents`, input),
  },
  payments: {
    checkout: (tripId, travellerId) => call("POST", `/trips/${seg(tripId)}/payments`, { travellerId }),
    applyEvent: async (event) => {
      await call("POST", "/payments/events", event);
    },
  },
  leads: {
    create: (lead) => call("POST", "/leads", lead),
  },
};
