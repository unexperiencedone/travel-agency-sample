import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { VisaHub } from "@/components/VisaHub";
import { services } from "@/server/services";

export const metadata: Metadata = { title: "Visa help" };
export const revalidate = 300;

export default async function Visa() {
  const countries = (await services().catalog.list()).filter((d) => d.region === "world").sort((a, b) => a.name.localeCompare(b.name));
  return (
    <div className="wrap pb-16">
      <PageHead title="Visa help without guesswork">See what to gather, then ask a planner to check your file.</PageHead>
      <VisaHub countries={countries} />
    </div>
  );
}
