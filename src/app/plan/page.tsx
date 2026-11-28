import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { PlanForm } from "@/components/PlanForm";
import { services } from "@/server/services";

export const metadata: Metadata = { title: "Plan my trip" };

export default async function Plan({ searchParams }: PageProps<"/plan">) {
  const { destination } = await searchParams;
  const destinations = await services().catalog.list();
  const slug = typeof destination === "string" ? destination : undefined;
  return (
    <div className="wrap pb-40 lg:pb-16">
      <PageHead title="Plan my trip">Choose a place, then three short steps. Your progress is saved on this device.</PageHead>
      <PlanForm key={slug ?? ""} destinations={destinations} initialSlug={slug} />
    </div>
  );
}
