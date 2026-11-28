import { Check } from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { fromPrice } from "@/components/DestinationCard";
import { PassWallet } from "@/components/PlacePass";
import { PickButton } from "@/components/Picker";
import { rupees } from "@/lib/format";
import { toPlace } from "@/lib/places";
import { photo, TRAVELLER_TYPES } from "@/lib/site";
import { services } from "@/server/services";

export const revalidate = 300;
export async function generateStaticParams() {
  return (await services().catalog.list()).map((d) => ({ slug: d.slug }));
}
export async function generateMetadata({ params }: PageProps<"/destinations/[slug]">): Promise<Metadata> {
  const d = await services().catalog.get((await params).slug);
  return d ? { title: `${d.name} trips`, description: d.blurb } : {};
}

export default async function DestinationPage({ params }: PageProps<"/destinations/[slug]">) {
  const { slug } = await params;
  const catalog = services().catalog;
  const d = await catalog.get(slug);
  if (!d) notFound();
  const similar = (await catalog.list()).filter((x) => x.slug !== d.slug && x.region === d.region && x.moods.some((m) => d.moods.includes(m))).slice(0, 4);
  const who = TRAVELLER_TYPES.filter((t) => d.goodFor.includes(t.id)).map((t) => t.label.toLowerCase());
  return (
    <div className="pb-16">
      <div className="wrap grid gap-6 pt-6 lg:grid-cols-[1.4fr_1fr] lg:gap-10">
        <ViewTransition name={`photo-${d.slug}`} share="morph" default="none">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] bg-line">
            <Image src={photo(d.slug)} alt={`${d.name}, ${d.area}`} fill preload sizes="(min-width: 1024px) 58vw, 100vw" className="photo object-cover" />
          </div>
        </ViewTransition>
        <div className="grid content-center gap-5">
          <h1 className="text-[clamp(1.9rem,7vw,4.5rem)]">{d.name}</h1>
          <p className="text-xl text-slate">{d.blurb}</p>
          <div className="surface grid gap-4 p-5">
            <p><strong className="font-display text-3xl">{rupees(fromPrice(d))}</strong> <span className="text-slate">per person</span></p>
            <p className="text-sm text-slate">Sample for two sharing, {d.nights} nights, comfort stay, flights or rail, fees and taxes included.</p>
            <div className="flex flex-wrap items-center gap-3">
              <Link href={`/plan?destination=${d.slug}`} className="btn btn-primary">Plan my trip</Link>
              <PickButton place={{ slug: d.slug, name: d.name, area: d.area, nights: d.nights, price: fromPrice(d) }} long className="!min-h-11 !text-base" />
            </div>
          </div>
        </div>
      </div>
      <section className="wrap section grid gap-10 md:grid-cols-2">
        <div className="grid content-start gap-4">
          <h2>What you could do</h2>
          <ul className="grid gap-3">
            {d.highlights.map((h) => <li key={h} className="surface flex items-center gap-3 p-4 font-semibold"><Check size={22} weight="bold" className="text-blue" />{h}</li>)}
          </ul>
        </div>
        <div className="grid content-start gap-4">
          <h2>Good to know</h2>
          <p>A comfortable first visit is about {d.nights} nights. It suits {who.join(", ")}.</p>
          <p className="text-slate">{d.region === "world" ? "Check passport validity and entry rules before booking. A planner confirms the current requirements." : "Carry a government photo ID. Some areas need permits, which a planner confirms."}</p>
        </div>
      </section>
      {similar.length > 0 && (
        <section className="wrap grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] md:gap-10" aria-labelledby="similar-title">
          <div className="grid content-start gap-2 md:sticky md:top-24 md:self-start">
            <h2 id="similar-title">Similar places</h2>
            <p className="text-slate">{d.region === "india" ? "In India" : "Abroad"}, with the same feel. Tap a pass to unfold it.</p>
          </div>
          <PassWallet places={similar.map((s) => toPlace(s, fromPrice(s)))} />
        </section>
      )}
    </div>
  );
}
