/** Destinations in the light shape the card layouts need, plus shelves, quick filters and map positions. */
import type { Destination } from "./types";

export interface Place {
  slug: string;
  name: string;
  area: string;
  blurb: string;
  region: "india" | "world";
  nights: number;
  moods: string[];
  highlights: string[];
  /** Who it suits: couple, family, friends, solo, seniors. */
  goodFor: string[];
  /** Sample price per person, as shown on the destination cards. */
  price: number;
}

/** Pass the sample price in (fromPrice) so this file stays free of the pricing code. */
export function toPlace(d: Destination, price: number): Place {
  return { slug: d.slug, name: d.name, area: d.area, blurb: d.blurb, region: d.region, nights: d.nights, moods: d.moods, highlights: d.highlights, goodFor: d.goodFor, price };
}

/** Rough map position of each destination as [longitude, latitude], for the maps. */
export const COORDS: Record<string, [number, number]> = {
  kerala: [76.6, 9.9], rajasthan: [74.6, 26.8], goa: [74.0, 15.4], himachal: [77.1, 31.9], kashmir: [74.8, 34.1],
  ladakh: [77.6, 34.2], varanasi: [83.0, 25.3], rishikesh: [78.3, 30.1], agra: [78.0, 27.2], amritsar: [74.9, 31.6],
  andaman: [92.7, 11.7], lakshadweep: [72.6, 10.6], sikkim: [88.5, 27.5], darjeeling: [88.3, 27.0], meghalaya: [91.9, 25.5],
  ooty: [76.7, 11.4], coorg: [75.8, 12.4], thailand: [100.5, 13.8], vietnam: [106.0, 16.0], bali: [115.2, -8.4],
  singapore: [103.8, 1.35], malaysia: [101.7, 3.1], dubai: [55.3, 25.2], "abu-dhabi": [54.4, 24.5], oman: [58.4, 23.6],
  maldives: [73.5, 4.2], "sri-lanka": [80.7, 7.9], nepal: [85.3, 27.7], bhutan: [89.9, 27.5], japan: [139.7, 35.7],
  "south-korea": [127.0, 37.5], "hong-kong": [114.2, 22.3], philippines: [121.0, 14.6], mauritius: [57.5, -20.2],
  seychelles: [55.5, -4.7], turkey: [29.0, 41.0], georgia: [44.8, 41.7], azerbaijan: [49.9, 40.4], kazakhstan: [76.9, 43.2],
  paris: [2.35, 48.9], switzerland: [8.2, 46.8], italy: [12.5, 41.9], greece: [23.7, 38.0], london: [-0.13, 51.5],
  egypt: [31.2, 30.0], kenya: [36.8, -1.3], australia: [151.2, -33.9], "new-zealand": [172.0, -41.5], usa: [-74.0, 40.7],
};

/** Bounds of the dotted maps in public/images/map (drawn by assets/lab/dot-maps.mjs). Keep the two in step. */
export const MAPS = {
  world: { src: "/images/map/map-world.svg", lon: [-80, 180], lat: [-50, 60], width: 1300, height: 550 },
  india: { src: "/images/map/map-india.svg", lon: [67, 98], lat: [5, 38], width: 620, height: 660 },
} as const;

/** Price in a few characters, for map pins: ₹21.8k, ₹1.2L. */
export const short = (p: number) => (p >= 100000 ? `₹${(p / 100000).toFixed(1)}L` : `₹${(p / 1000).toFixed(1)}k`);

/** A budget line that catches roughly the cheapest fifth of the trips, rounded up to the next ₹5,000. */
export function budgetLine(places: Place[]) {
  const sorted = places.map((p) => p.price).sort((a, b) => a - b);
  const at = sorted[Math.floor(sorted.length * 0.2)] ?? 30000;
  return Math.ceil(at / 5000) * 5000;
}

export interface Filter { id: string; label: string; test: (p: Place) => boolean }

/** Quick filters, used by the binder tabs and the combined layout's pills. */
export function quickFilters(budget: number): Filter[] {
  return [
    { id: "budget", label: `Under ₹${budget / 1000}k`, test: (p) => p.price <= budget },
    { id: "weekend", label: "Weekend · 2–4N", test: (p) => p.nights <= 4 },
    { id: "hills", label: "Hills and wild", test: (p) => p.moods.includes("wild") },
    { id: "beach", label: "Beaches", test: (p) => p.moods.includes("beach") },
    { id: "city", label: "Cities", test: (p) => p.moods.includes("city") },
    { id: "slow", label: "Slow", test: (p) => p.moods.includes("slow") },
  ];
}

export interface Deck { id: string; title: string; note: string; items: Place[] }

/** Six themed shelves. A place can sit on more than one shelf, as it would on a real site. */
export function decks(places: Place[], budget: number): Deck[] {
  const shelf = (id: string, title: string, note: string, test: (p: Place) => boolean) => ({ id, title, note, items: places.filter(test) });
  return [
    shelf("hills", "Misty hills and wild roads", "Mountains, valleys and road trips", (p) => p.moods.includes("wild")),
    shelf("coast", "Coastal slowdowns", "Beaches and islands", (p) => p.moods.includes("beach")),
    shelf("weekend", "Weekend escapes", "Two to four nights", (p) => p.nights <= 4),
    shelf("budget", `Under ₹${budget / 1000}k`, "Per person, sample price", (p) => p.price <= budget),
    shelf("city", "City lights", "Food, markets and skylines", (p) => p.moods.includes("city")),
    shelf("soul", "Soulful", "Temples, ghats and quiet hills", (p) => p.moods.includes("soulful")),
  ];
}
