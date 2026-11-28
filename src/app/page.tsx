import { Airplane, Bank, ShieldCheck, Stamp, UsersThree, VideoCamera } from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";
import Link from "next/link";
import { fromPrice } from "@/components/DestinationCard";
import { DestinationTabs } from "@/components/DestinationTabs";
import { FoldlinkDemo } from "@/components/FoldlinkDemo";
import { LeadForm } from "@/components/LeadForm";
import { MoodProvider } from "@/components/Mood";
import { MoodPicker } from "@/components/MoodPicker";
import { PaperHero } from "@/components/PaperHero";
import { Reveal } from "@/components/Reveal";
import { Tour } from "@/components/Tour";
import { TrailSign } from "@/components/TrailSign";
import { FAQ, PLANS } from "@/data/content";
import { themePhoto, TRAVELLER_TYPES } from "@/lib/site";
import { services } from "@/server/services";

export const revalidate = 300;

const SERVICE_TILES = [
  { href: "/visa", title: "Visa help", text: "Checklists, document review and status in one place.", Icon: Stamp, photo: "passport", span: "md:col-span-2 md:row-span-2" },
  { href: "/services#flights", title: "Flights and hotels", text: "Ask for options that fit your dates.", Icon: Airplane, photo: "airplane-window", span: "md:col-span-2" },
  { href: "/services#insurance", title: "Travel insurance", text: "Cover arranged through a partner.", Icon: ShieldCheck, span: "" },
  { href: "/services#forex", title: "Forex", text: "Request a rate before you fly.", Icon: Bank, span: "", tint: "bg-marigold text-[#10213f]" },
  { href: "/services#group", title: "Group and corporate", text: "Offsites, weddings and large families.", Icon: UsersThree, photo: "friends", span: "md:col-span-2" },
  { href: "/services#consultation", title: "Video consultation", text: "Talk a complex trip through with a planner.", Icon: VideoCamera, span: "md:col-span-2", tint: "bg-sunset text-[#10213f]" },
];

export default async function Home() {
  const destinations = await services().catalog.list();
  const vietnam = destinations.find((d) => d.slug === "vietnam") ?? destinations[0]!;
  return (
    <MoodProvider>
    <Tour>
      <PaperHero cards={destinations.map((d) => ({ slug: d.slug, name: d.name, moods: d.moods, nights: d.nights, price: fromPrice(d) }))} />
      <MoodPicker destinations={destinations} tour="Tell me how you want to feel. I will bring the places." />
      <FoldlinkDemo destination={vietnam} name={vietnam.name} tour="This is a Foldlink. Change anything and watch the price move." />
      <DestinationTabs destinations={destinations} tour="Popular places, within India and around the world." />

      <section data-tour="Visa, flights, forex and more. All requested online." className="section bg-paper" aria-labelledby="services-title">
        <div className="wrap grid gap-8">
          <h2 id="services-title">Everything around the trip, online</h2>
          <ul className="grid gap-4 md:auto-rows-[13rem] md:grid-cols-4">
            {SERVICE_TILES.map(({ href, title, text, Icon, photo, span, tint }) => (
              <li key={href} className={`grid ${span}`}>
                <Link href={href} className={`group relative grid min-h-44 content-end overflow-hidden rounded-[20px] p-5 ${photo ? "text-white" : (tint ?? "bg-sky")}`}>
                  {photo && <>
                    <Image src={themePhoto(photo)} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="photo object-cover transition-transform duration-700 group-hover:scale-105" />
                    <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/10" />
                  </>}
                  <span className="relative grid gap-1">
                    <Icon size={32} weight="duotone" />
                    <h3 className="text-2xl">{title}</h3>
                    <span className="max-w-[34ch]">{text}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section data-tour="Who is coming? Pick one and I will narrow it down." className="section max-md:!pt-6" aria-label="Who is coming along?">
        <div className="wrap max-md:relative max-md:z-[25]">
          {/* Phones get the hanging sign. Wider screens have room for all five photo cards in a row. */}
          <div className="md:hidden">
            <TrailSign />
          </div>
          <div className="hidden gap-6 md:grid">
            <h2>Who is coming along?</h2>
            <ul className="grid grid-cols-5 gap-4">
              {TRAVELLER_TYPES.map((t, i) => (
                <li key={t.id}>
                  <Reveal delay={i * 0.06}>
                    <Link href={`/explore?who=${t.id}`} className="group grid gap-2">
                      <span className="relative block aspect-[3/4] overflow-hidden rounded-t-full rounded-b-[20px] bg-line">
                        <Image src={themePhoto(t.id)} alt="" fill sizes="20vw" className="photo object-cover transition-transform duration-700 group-hover:scale-105" />
                      </span>
                      <span className="text-center font-display text-xl font-bold">{t.label}</span>
                    </Link>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section data-tour="Choose how much help you want from us." className="section bg-paper" aria-labelledby="plans-title">
        <div className="wrap grid gap-8">
          <h2 id="plans-title">Three ways to travel with us</h2>
          <div className="grid gap-4 lg:grid-cols-[1fr_1.15fr_1fr] lg:items-center">
            {PLANS.map((p) => (
              <article key={p.name} className={`grid gap-4 rounded-[20px] p-6 ${p.featured ? "bg-ink text-sky lg:py-10" : "bg-sky"}`}>
                <div><h3 className="text-3xl">{p.name}</h3><p className={p.featured ? "opacity-80" : "text-slate"}>{p.for}</p></div>
                <ul className="grid gap-2">{p.includes.map((x) => <li key={x} className="border-t border-current/20 pt-2 first:border-0 first:pt-0">{x}</li>)}</ul>
              </article>
            ))}
          </div>
          <p className="text-slate">Fees for each plan are not set yet.</p>
        </div>
      </section>

      <section data-tour="Straight answers before you commit." className="section" aria-labelledby="faq-title">
        <div className="wrap grid max-w-3xl gap-4">
          <h2 id="faq-title">Questions travellers ask</h2>
          {FAQ.map((f) => (
            <details key={f.q} className="surface group px-5 py-1">
              <summary className="flex min-h-14 cursor-pointer items-center font-semibold">{f.q}</summary>
              <p className="pb-4 text-slate">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section data-tour="End of the tour. Tell us where, and I will fold your trip." className="py-16" aria-labelledby="finale-title">
        <div className="wrap">
          <div className="relative overflow-hidden rounded-[20px] px-4 pb-8 pt-20 md:px-12 md:pb-12">
            <Image src={themePhoto("roadtrip")} alt="" fill sizes="100vw" className="photo object-cover" />
            <span className="absolute inset-0 bg-black/60" />
            <div className="relative mx-auto grid max-w-2xl gap-12">
              <h2 id="finale-title" className="text-center text-white">Your next trip fits on one link</h2>
              <div data-landing>
                <div data-landing-card><LeadForm topic="plan" prompt="Where would you like to go, and when?" cta="Plan it for me" /></div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Tour>
    </MoodProvider>
  );
}
