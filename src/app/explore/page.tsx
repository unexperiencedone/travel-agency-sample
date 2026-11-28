import type { Metadata } from "next";
import { ExploreClient, type Filters } from "@/components/ExploreClient";
import { services } from "@/server/services";

export const metadata: Metadata = { title: "Explore destinations" };

export default async function Explore({ searchParams }: PageProps<"/explore">) {
  const params = await searchParams;
  const initial: Partial<Filters> = {};
  for (const key of ["region", "mood", "who", "budget", "view"] as const) {
    const v = params[key];
    if (typeof v === "string") initial[key] = v.slice(0, 60);
  }
  const destinations = await services().catalog.list();
  return (
    <div className="wrap pb-16">
      {/* Kept short so the map starts high on a phone. */}
      <header className="grid gap-1 pb-3 pt-4 md:pb-6 md:pt-10">
        <h1 className="text-[clamp(1.6rem,6vw,3.75rem)]">Find your place</h1>
        <p className="text-slate max-md:hidden">{destinations.length} destinations. Sample prices per person, for two sharing.</p>
      </header>
      {/* The key resets filters when a link changes the query on this same page. */}
      <ExploreClient key={JSON.stringify(initial)} destinations={destinations} initial={initial} />
    </div>
  );
}
