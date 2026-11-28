import type { Metadata } from "next";
import { ExploreClient, type Filters } from "@/components/ExploreClient";
import { PageHead } from "@/components/PageHead";
import { services } from "@/server/services";

export const metadata: Metadata = { title: "Explore destinations" };

export default async function Explore({ searchParams }: PageProps<"/explore">) {
  const params = await searchParams;
  const initial: Partial<Filters> = {};
  for (const key of ["q", "region", "mood", "who", "budget"] as const) {
    const v = params[key];
    if (typeof v === "string") initial[key] = v.slice(0, 60);
  }
  const destinations = await services().catalog.list();
  return (
    <div className="wrap pb-16">
      <PageHead title="Find your place">{destinations.length} destinations in India and abroad. Prices are samples for two people sharing.</PageHead>
      {/* The key resets filters when a link changes the query on this same page. */}
      <ExploreClient key={JSON.stringify(initial)} destinations={destinations} initial={initial} />
    </div>
  );
}
