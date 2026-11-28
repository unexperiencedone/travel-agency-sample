import { Plus } from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import Image from "next/image";
import { LeadForm } from "@/components/LeadForm";
import { OpenOnHash } from "@/components/OpenOnHash";
import { PageHead } from "@/components/PageHead";
import { SERVICES } from "@/data/content";
import { themePhoto } from "@/lib/site";

export const metadata: Metadata = { title: "Services" };

export default function Services() {
  return (
    <div className="wrap pb-16">
      <OpenOnHash />
      <PageHead title="Online services">Open any service and send a request. No office visit needed.</PageHead>
      <div className="grid gap-4">
        {SERVICES.map((s, i) => (
          <details key={s.id} id={s.id} name="service" open={i === 0} className="surface group scroll-mt-24 overflow-hidden">
            <summary className="flex cursor-pointer list-none items-center gap-4 p-3 [&::-webkit-details-marker]:hidden">
              <span className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-line">
                <Image src={themePhoto(s.photo)} alt="" fill sizes="80px" className="photo object-cover" />
              </span>
              <h2 className="flex-1 !text-xl md:!text-2xl">{s.title}</h2>
              <Plus size={20} weight="bold" aria-hidden="true" className="mr-2 shrink-0 text-slate transition-transform duration-300 group-open:rotate-45" />
            </summary>
            <div className="grid gap-4 p-4 lg:grid-cols-[1fr_2fr]">
              <p className="text-lg text-slate">{s.text}</p>
              <LeadForm topic={s.topic} prompt={s.prompt} />
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
