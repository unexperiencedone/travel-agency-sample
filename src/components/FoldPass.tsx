"use client";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";
import { photo } from "@/lib/site";

/**
 * One spring for everything that moves when a pass opens: the card, its photo, the text and the passes below.
 * Sharing it keeps them in step, which is most of what makes the fold feel smooth.
 */
export const PAPER = { type: "spring", visualDuration: 0.5, bounce: 0.14 } as const;

/** A list of passes whose neighbours glide aside, instead of jumping, when one opens or closes. */
export function FoldList({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <LayoutGroup><ul className={`grid gap-2.5 ${className}`}>{children}</ul></LayoutGroup>;
}

export function FoldItem({ children }: { children: ReactNode }) {
  return <motion.li layout="position" transition={PAPER}>{children}</motion.li>;
}

/**
 * An origami boarding pass. Folded, it is a 76px strip: a slice of the photo, a title and a stub. Opened, that same
 * photo grows into the full 16:10 picture (one image element throughout, never a second copy) and the details
 * leaf hinges down beneath it.
 */
export function FoldPass({ slug, alt, title, sub, stub, open, onToggle, children, tucked = false }: {
  slug: string; alt: string; title: ReactNode; sub: ReactNode; stub: ReactNode;
  open: boolean; onToggle: () => void; children: ReactNode;
  /** In a wallet the pass sits over the one above it, so its shadow falls upwards. */
  tucked?: boolean;
}) {
  const card = useRef<HTMLElement>(null);
  // Once it has opened, keep the whole pass on screen.
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => card.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 420);
    return () => clearTimeout(t);
  }, [open]);

  return (
    <motion.article ref={card} layout transition={PAPER} style={{ borderRadius: 18 }} className={`relative overflow-hidden bg-paper ring-1 ring-line ${tucked ? "shadow-[0_-10px_20px_-14px_rgb(16_33_63/.5)]" : "shadow-[0_1px_0_var(--line),0_10px_24px_-18px_rgb(16_33_63/.5)]"}`}>
      <motion.button layout="position" transition={PAPER} type="button" aria-expanded={open} onClick={onToggle}
        className="relative z-[1] grid h-[76px] w-full grid-cols-[minmax(0,1fr)_auto] items-stretch text-left">
        <motion.span layout="position" transition={PAPER} className={`grid min-w-0 content-center pr-3 ${open ? "pl-4" : "pl-[37%]"}`}>
          <strong className="truncate font-display text-lg leading-tight">{title}</strong>
          <span className="truncate text-xs text-slate">{sub}</span>
        </motion.span>
        <span className="tear-y grid content-center justify-items-end px-4 text-right">{stub}</span>
      </motion.button>

      {/* The one photo. Folded it is pinned behind the strip's left edge; open, it takes its place below the strip. */}
      <motion.div layout transition={PAPER} aria-hidden={!open}
        style={{ borderRadius: open ? 14 : 0 }}
        className={open ? "relative mx-3 aspect-[16/10] overflow-hidden bg-line" : "absolute left-0 top-0 h-[76px] w-[34%] overflow-hidden bg-line"}>
        <Image src={photo(slug)} alt={open ? alt : ""} fill sizes="(min-width: 768px) 40rem, 100vw" className="photo object-cover" />
        <motion.span aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-transparent from-55% to-[var(--paper)]"
          initial={false} animate={{ opacity: open ? 0 : 1 }} transition={{ duration: 0.25 }} />
      </motion.div>

      <AnimatePresence initial={false} mode="popLayout">
        {open && (
          <motion.div key="leaf" layout="position" className="relative grid gap-3 px-4 pb-4 pt-3"
            style={{ transformOrigin: "top", transformPerspective: 900 }}
            initial={{ opacity: 0, rotateX: -70 }} animate={{ opacity: 1, rotateX: 0, transition: { ...PAPER, delay: 0.08 } }}
            exit={{ opacity: 0, rotateX: -40, transition: { duration: 0.16 } }} transition={PAPER}>
            {children}
            {/* The crease shadow fades as the leaf lies flat. */}
            <motion.span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/25 to-transparent"
              initial={{ opacity: 1 }} animate={{ opacity: 0, transition: { duration: 0.5, delay: 0.15 } }} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}
