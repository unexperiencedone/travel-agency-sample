export type Mode = "mock" | "live";
type Env = Record<string, string | undefined>;
export type ServiceName = "catalog" | "trips" | "payments" | "leads";

function parseMode(value: string | undefined, fallback: Mode, key: string): Mode {
  if (!value) return fallback;
  if (value === "mock" || value === "live") return value;
  throw new Error(`${key} must be "mock" or "live"`);
}

export function serviceModes(env: Env = process.env): Record<ServiceName, Mode> {
  const all = parseMode(env.BACKEND_MODE, "mock", "BACKEND_MODE");
  return {
    catalog: parseMode(env.CATALOG_MODE, all, "CATALOG_MODE"),
    trips: parseMode(env.TRIPS_MODE, all, "TRIPS_MODE"),
    payments: parseMode(env.PAYMENTS_MODE, all, "PAYMENTS_MODE"),
    leads: parseMode(env.LEADS_MODE, all, "LEADS_MODE"),
  };
}

export function backendConfig(env: Env = process.env) {
  const baseUrl = env.BACKEND_BASE_URL?.replace(/\/+$/, "");
  const apiKey = env.BACKEND_API_KEY;
  if (!baseUrl || !apiKey) {
    throw new Error("Live mode needs BACKEND_BASE_URL and BACKEND_API_KEY");
  }
  return { baseUrl, apiKey };
}
