import type { Metadata } from "next";
import { LeadForm } from "@/components/LeadForm";
import { PageHead } from "@/components/PageHead";

export const metadata: Metadata = { title: "About and contact" };

const CHECKS = [
  ["Registered business name", "To be added"],
  ["Office address", "To be added"],
  ["GST registration", "To be added"],
  ["Industry memberships", "To be added, only those actually held"],
  ["Verified customer reviews", "To be added from real bookings"],
] as const;

export default function About() {
  return (
    <div className="wrap pb-16">
      <PageHead title="Check us before you pay">A travel company should be easy to verify. These details will be published before launch.</PageHead>
      <dl className="surface grid gap-4 p-5 md:grid-cols-2 md:p-6">
        {CHECKS.map(([k, v]) => <div key={k}><dt className="font-semibold">{k}</dt><dd className="text-slate">{v}</dd></div>)}
      </dl>
      <section id="contact" className="grid max-w-2xl scroll-mt-24 gap-4 pt-12">
        <h2>Contact us</h2>
        <LeadForm topic="contact" prompt="How can we help?" cta="Send message" />
      </section>
    </div>
  );
}
