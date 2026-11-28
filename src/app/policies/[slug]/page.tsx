import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/PageHead";
import { POLICIES } from "@/data/content";

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(POLICIES).map((slug) => ({ slug }));
export async function generateMetadata({ params }: PageProps<"/policies/[slug]">): Promise<Metadata> {
  return { title: POLICIES[(await params).slug]?.title };
}

export default async function Policy({ params }: PageProps<"/policies/[slug]">) {
  const policy = POLICIES[(await params).slug];
  if (!policy) notFound();
  return (
    <div className="wrap max-w-3xl pb-16">
      <PageHead title={policy.title}>Draft placeholder. Not legal advice.</PageHead>
      <ul className="grid list-disc gap-3 pl-5">{policy.points.map((p) => <li key={p}>{p}</li>)}</ul>
    </div>
  );
}
