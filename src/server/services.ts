import { serviceModes } from "./config.ts";
import type { Services } from "./contracts.ts";
import { live } from "./live.ts";
import { mock } from "./mock.ts";

export function services(): Services {
  const modes = serviceModes();
  const pick = <K extends keyof Services>(k: K): Services[K] => (modes[k] === "live" ? live : mock)[k];
  return { catalog: pick("catalog"), trips: pick("trips"), payments: pick("payments"), leads: pick("leads") };
}
