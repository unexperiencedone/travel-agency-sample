import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { TripClient } from "@/components/TripClient";
import { photo } from "@/lib/site";
import { services } from "@/server/services";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your Foldlink", robots: { index: false, follow: false } };

export default async function TripPage({ params }: PageProps<"/trip/[id]">) {
  const { id } = await params;
  const trip = await services().trips.get(id);
  if (!trip) notFound();
  const destination = await services().catalog.get(trip.destinationSlug);
  if (!destination) notFound();
  return (
    <div className="wrap grid gap-6 pb-16 pt-6">
      <div className="relative grid min-h-52 content-end overflow-hidden rounded-[20px] p-6 text-white md:min-h-72">
        <Image src={photo(destination.slug)} alt="" fill preload sizes="100vw" className="photo object-cover" />
        <span className="absolute inset-0 bg-gradient-to-t from-black/80 to-black/10" />
        <h1 className="relative text-[clamp(1.6rem,6vw,4rem)]">{id === "demo" ? "Sample trip: " : "Your trip: "}{destination.name}</h1>
      </div>
      <TripClient initial={trip} destination={destination} />
    </div>
  );
}
