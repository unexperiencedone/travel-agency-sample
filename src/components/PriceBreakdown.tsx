"use client";
import { AnimatePresence, motion } from "motion/react";
import { rupees } from "@/lib/format";
import type { Quote } from "@/lib/types";

export function PriceBreakdown({ quote, people }: { quote: Quote; people: number }) {
  return (
    <div className="grid gap-3">
      <dl className="grid gap-2">
        <AnimatePresence initial={false}>
          {quote.lines.map((l) => (
            <motion.div key={l.key} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="flex items-baseline justify-between gap-4 overflow-hidden">
              <dt>{l.label}<span className="block text-sm text-slate">{l.detail}</span></dt>
              <dd className="font-semibold tabular-nums">{rupees(l.amount)}</dd>
            </motion.div>
          ))}
        </AnimatePresence>
      </dl>
      <div className="tear flex items-end justify-between gap-4 pt-4" aria-live="polite">
        <p className="font-semibold">Total<span className="block text-sm font-normal text-slate">{rupees(quote.perPerson)} per person, {people} travelling</span></p>
        <p className="font-display text-3xl font-extrabold tabular-nums">{rupees(quote.total)}</p>
      </div>
    </div>
  );
}
