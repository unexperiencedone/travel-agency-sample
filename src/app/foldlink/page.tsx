import type { Metadata } from "next";
import { FoldlinkList } from "@/components/FixedPlans";
import { PageHead } from "@/components/PageHead";

export const metadata: Metadata = { title: "Your Foldlinks", robots: { index: false, follow: false } };

/** Every trip fixed on this device, each opening its real Foldlink. */
export default function Foldlinks() {
  return (
    <div className="wrap pb-24">
      <PageHead title="Your Foldlinks">One link per trip, saved on this device. Tap a pass to unfold it, then open the Foldlink to vote, pay your share and send documents.</PageHead>
      <FoldlinkList />
    </div>
  );
}
