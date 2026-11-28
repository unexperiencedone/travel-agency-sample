"use client";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { useState } from "react";
import { rupees } from "@/lib/format";
import { FoldItem, FoldList, FoldPass } from "../FoldPass";
import type { Place } from "./data";
import { Frame, FrameHead, nightsDays } from "./Parts";

/**
 * 7. Origami spines: every trip is a folded boarding pass about 76px tall that still shows its photo, name, length
 * and price. Tapping one grows its photo slice into the full picture and unfolds the details; the open one folds shut.
 */
export function Origami({ places }: { places: Place[] }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <Frame>
      <FrameHead title="All destinations">{places.length} folded passes. Tap one to unfold it.</FrameHead>
      <div className="px-3 pb-8">
        <FoldList>
          {places.map((p) => (
            <FoldItem key={p.slug}>
              <div data-card={open === p.slug ? undefined : ""}>
                <FoldPass slug={p.slug} alt={`${p.name}, ${p.area}`} open={open === p.slug} onToggle={() => setOpen(open === p.slug ? null : p.slug)}
                  title={p.name} sub={nightsDays(p.nights)} stub={<strong className="text-sm">{rupees(p.price)}</strong>}>
                  <p className="text-sm text-slate">{p.area}. {p.blurb}</p>
                  <Link href={`/destinations/${p.slug}`} className="btn btn-primary !min-h-11 !text-sm">View the trip <ArrowRight size={16} weight="bold" /></Link>
                </FoldPass>
              </div>
            </FoldItem>
          ))}
        </FoldList>
      </div>
    </Frame>
  );
}
