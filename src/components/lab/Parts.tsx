"use client";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { rupees } from "@/lib/format";
import { photo } from "@/lib/site";
import type { Place } from "./data";

/**
 * A phone-sized window onto one layout. Its height is the space a 390 × 844 phone leaves between the site header
 * and the bottom bar, so "cards on screen" and "screens of scrolling" are what a visitor would actually get.
 * Both numbers are measured live from the layout inside, and update as it is scrolled or switched.
 */
export function Frame({ children, scrolls = true, note }: { children: ReactNode; scrolls?: boolean; note?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [stats, setStats] = useState({ screens: 0, inView: 0 });

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const inView = [...el.querySelectorAll("[data-card]")].filter((c) => {
          const b = c.getBoundingClientRect();
          return b.width > 0 && b.top >= r.top - 1 && b.bottom <= r.bottom + 1 && b.left >= r.left - 1 && b.right <= r.right + 1;
        }).length;
        setStats({ screens: el.scrollHeight / el.clientHeight, inView });
      });
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    if (el.firstElementChild) resize.observe(el.firstElementChild);
    const changes = new MutationObserver(measure);
    changes.observe(el, { childList: true, subtree: true });
    // Sideways rows scroll on their own, so listen for scrolling anywhere inside.
    el.addEventListener("scroll", measure, { capture: true, passive: true });
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      changes.disconnect();
      el.removeEventListener("scroll", measure, { capture: true });
    };
  }, []);

  return (
    <figure className="grid w-full min-w-0 max-w-[390px] gap-2 justify-self-center">
      <div className="overflow-hidden rounded-[28px] bg-sky shadow-[0_0_0_6px_var(--paper),0_0_0_7px_var(--line),0_24px_50px_-30px_rgb(16_33_63/.5)]">
        <motion.div ref={box} layoutScroll className={`relative h-[min(710px,74dvh)] overscroll-contain ${scrolls ? "overflow-y-auto" : "overflow-hidden"}`}>
          <div className={scrolls ? "" : "h-full"}>{children}</div>
        </motion.div>
      </div>
      <figcaption className="flex flex-wrap justify-between gap-x-4 gap-y-1 px-2 text-sm text-slate">
        <span><strong className="text-ink">{stats.inView}</strong> {stats.inView === 1 ? "card" : "cards"} fully on screen</span>
        <span><strong className="text-ink">{stats.screens.toFixed(1)}</strong> screens of scrolling{note ? ` ${note}` : ""}</span>
      </figcaption>
    </figure>
  );
}

/** Two or three ways to show the same layout, as pressable chips. */
export function Modes<T extends string>({ value, options, onChange, label }: { value: T; options: readonly [T, string][]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map(([id, text]) => (
        <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)} className="chip">{text}</button>
      ))}
    </div>
  );
}

export const nightsDays = (n: number) => `${n}N / ${n + 1}D`;

/** Horizontal boarding pass: photo on the left, name and line, then a torn-off stub with length and price. */
export function BoardingPass({ p }: { p: Place }) {
  return (
    <Link href={`/destinations/${p.slug}`} data-card className="surface grid min-h-[7.25rem] grid-cols-[38%_minmax(0,1fr)] overflow-hidden !rounded-[18px]">
      <span className="relative m-2 overflow-hidden rounded-[12px] bg-line">
        <Image src={photo(p.slug)} alt="" fill sizes="140px" className="photo object-cover" />
      </span>
      <span className="grid grid-cols-[minmax(0,1fr)_auto]">
        <span className="grid content-center gap-1 py-3 pl-1 pr-3">
          <strong className="font-display text-lg leading-tight">{p.name}</strong>
          <span className="line-clamp-2 text-xs leading-snug text-slate">{p.blurb}</span>
        </span>
        <span className="tear-y grid content-center justify-items-center gap-0.5 px-3 text-center">
          <span className="text-[11px] text-slate">{nightsDays(p.nights)}</span>
          <strong className="text-sm">{rupees(p.price)}</strong>
          <span className="text-[10px] text-slate">per person</span>
        </span>
      </span>
    </Link>
  );
}

/** Compact ticket with a 16:10 photo, for sideways rows. */
export function WideTicket({ p, className = "" }: { p: Place; className?: string }) {
  return (
    <Link href={`/destinations/${p.slug}`} data-card className={`surface grid overflow-hidden !rounded-[18px] ${className}`}>
      <span className="relative aspect-[16/10] bg-line">
        <Image src={photo(p.slug)} alt="" fill sizes="300px" className="photo object-cover" />
      </span>
      <span className="grid gap-1 p-3">
        <strong className="font-display text-lg leading-tight">{p.name}</strong>
        <span className="tear flex items-baseline justify-between gap-2 pt-2 text-xs">
          <span className="text-slate">{nightsDays(p.nights)}</span>
          <span><strong className="text-sm">{rupees(p.price)}</strong> <span className="text-slate">pp</span></span>
        </span>
      </span>
    </Link>
  );
}

/** The heading inside a phone frame, standing in for a section title on the real page. */
export function FrameHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="grid gap-1 px-4 pb-3 pt-4">
      <h3 className="font-display text-xl font-bold">{title}</h3>
      {children && <p className="text-sm text-slate">{children}</p>}
    </div>
  );
}
