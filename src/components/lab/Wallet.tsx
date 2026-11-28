"use client";
import { ArrowRight, CaretDown } from "@phosphor-icons/react/dist/ssr";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { rupees } from "@/lib/format";
import { photo } from "@/lib/site";
import type { Place } from "./data";
import { Frame, FrameHead, Modes, nightsDays } from "./Parts";

type Mode = "tap" | "pile";

/** 1. Ticket wallet: tickets tucked into each other so only their top stubs show, like passes in a travel wallet. */
export function Wallet({ places }: { places: Place[] }) {
  const [mode, setMode] = useState<Mode>("tap");
  const [open, setOpen] = useState<string | null>(places[0]?.slug ?? null);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <Modes label="Wallet style" value={mode} onChange={setMode} options={[["tap", "Tap a stub to open"], ["pile", "Pile up as you scroll"]]} />
      <Frame key={mode}>
        <FrameHead title="All destinations">{mode === "tap" ? "Tap any stub to open its ticket." : "Each ticket slides up and stacks under the last."}</FrameHead>
        {mode === "tap" ? (
          <ul className="px-3 pb-6">
            {places.map((p, i) => (
              <motion.li key={p.slug} layout="position" transition={{ type: "spring", stiffness: 420, damping: 38 }} className="relative" style={{ zIndex: i, marginTop: i ? -18 : 0 }}>
                <Stub p={p} open={open === p.slug} onToggle={() => setOpen(open === p.slug ? null : p.slug)} />
              </motion.li>
            ))}
          </ul>
        ) : (
          <ul className="grid gap-4 px-3 pb-[60%]">
            {places.map((p, i) => (
              // Earlier tickets keep a thin edge showing above the newest one, five deep at most.
              <li key={p.slug} className="sticky" style={{ top: 8 + (i % 6) * 9, zIndex: i }}>
                <FullTicket p={p} />
              </li>
            ))}
          </ul>
        )}
      </Frame>
    </div>
  );
}

function Stub({ p, open, onToggle }: { p: Place; open: boolean; onToggle: () => void }) {
  return (
    <div data-card={open ? undefined : ""} className="surface overflow-hidden !rounded-[18px] shadow-[0_-8px_18px_-12px_rgb(16_33_63/.45)]">
      <button type="button" aria-expanded={open} onClick={onToggle} className="grid w-full grid-cols-[3.25rem_minmax(0,1fr)_auto] items-center gap-3 px-3 pb-6 pt-3 text-left">
        <span className="relative size-[3.25rem] overflow-hidden rounded-[10px] bg-line">
          <Image src={photo(p.slug)} alt="" fill sizes="52px" className="photo object-cover" />
        </span>
        <span className="min-w-0">
          <strong className="block truncate font-display text-lg leading-tight">{p.name}</strong>
          <span className="block truncate text-xs text-slate">{p.area} · {nightsDays(p.nights)}</span>
        </span>
        <span className="flex items-center gap-1.5 text-sm font-bold">
          {rupees(p.price)}
          <CaretDown size={16} weight="bold" className={`text-slate transition-transform ${open ? "rotate-180" : ""}`} />
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div data-card key="body" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 36 }} className="overflow-hidden">
            <div className="grid gap-3 px-3 pb-8">
              <span className="relative -mt-3 block aspect-[16/10] overflow-hidden rounded-[14px] bg-line">
                <Image src={photo(p.slug)} alt={`${p.name}, ${p.area}`} fill sizes="360px" className="photo object-cover" />
              </span>
              <p className="text-sm text-slate">{p.blurb}</p>
              <Link href={`/destinations/${p.slug}`} className="tear flex items-center justify-between pt-3 text-sm font-semibold">
                <span>{rupees(p.price)} <span className="font-normal text-slate">per person</span></span>
                <span className="flex items-center gap-1 text-blue">View trip <ArrowRight size={16} weight="bold" /></span>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FullTicket({ p }: { p: Place }) {
  return (
    <Link href={`/destinations/${p.slug}`} data-card className="surface grid overflow-hidden !rounded-[18px] shadow-[0_-8px_18px_-12px_rgb(16_33_63/.45)]">
      <span className="flex items-center justify-between gap-3 px-4 py-3">
        <strong className="font-display text-lg">{p.name}</strong>
        <span className="text-sm font-bold">{rupees(p.price)}</span>
      </span>
      <span className="relative mx-3 block aspect-[16/10] overflow-hidden rounded-[14px] bg-line">
        <Image src={photo(p.slug)} alt="" fill sizes="360px" className="photo object-cover" />
      </span>
      <span className="grid gap-2 p-4">
        <span className="text-sm text-slate">{p.blurb}</span>
        <span className="tear flex justify-between pt-2 text-xs text-slate"><span>{p.area}</span><span>{nightsDays(p.nights)}</span></span>
      </span>
    </Link>
  );
}
