import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { rupees } from "@/lib/format";
import { quoteTrip } from "@/lib/pricing";
import { photo } from "@/lib/site";
import type { Destination } from "@/lib/types";

/** Sample "from" price: two people, comfort stay, transport included, taxes included. */
export function fromPrice(d: Destination) {
  const two = [0, 1].map((i) => ({ id: String(i), name: "", vote: null, documents: {} }));
  return quoteTrip(d, { travellers: two, options: { nights: d.nights, stay: "comfort", includeTransport: true, activities: [] } }).perPerson;
}

export function DestinationCard({ d, sizes = "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 85vw", morph = true }: { d: Destination; sizes?: string; morph?: boolean }) {
  const image = (
    <div className="relative aspect-[4/5] overflow-hidden rounded-t-[20px] bg-line">
      <Image src={photo(d.slug)} alt={`${d.name}, ${d.area}`} fill sizes={sizes} className="photo object-cover transition-transform duration-700 group-hover:scale-105" />
    </div>
  );
  return (
    <Link href={`/destinations/${d.slug}`} className="group surface grid grid-rows-[auto_1fr] transition-transform hover:-translate-y-1">
      {morph ? <ViewTransition name={`photo-${d.slug}`} share="morph" default="none">{image}</ViewTransition> : image}
      <div className="grid content-between gap-3 p-4">
        <div>
          <h3 className="flex items-start justify-between gap-2 text-xl">{d.name}<ArrowUpRight size={20} className="mt-1 shrink-0 text-blue" /></h3>
          <p className="text-sm text-slate">{d.blurb}</p>
        </div>
        <p className="tear flex items-baseline justify-between gap-2 pt-3 text-sm">
          <span className="text-slate">{d.nights}N / {d.nights + 1}D</span>
          <span><strong className="text-lg">{rupees(fromPrice(d))}</strong> <span className="text-slate">per person</span></span>
        </p>
      </div>
    </Link>
  );
}
