import type { Region } from "./types.ts";

/** Typical paperwork only. Real requirements differ by country and change often. */
export function documentChecklist(region: Region) {
  return region === "world"
    ? [
        { id: "passport", label: "Passport (check validity)" },
        { id: "photo", label: "Recent passport photo" },
        { id: "funds", label: "Bank statement" },
        { id: "itinerary", label: "Return ticket and hotel proof" },
      ]
    : [{ id: "id", label: "Government photo ID" }];
}
