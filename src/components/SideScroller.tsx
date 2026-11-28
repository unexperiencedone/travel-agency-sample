"use client";
import { CaretLeft, CaretRight } from "@phosphor-icons/react/dist/ssr";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useStill } from "./Prefs";

/** A row of cards moved by a button on each side. Swiping still works; there is no scrollbar. */
export function SideScroller({ label, children }: { label: string; children: ReactNode }) {
  const row = useRef<HTMLUListElement>(null);
  const still = useStill();
  const [edge, setEdge] = useState({ start: true, end: true });

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const update = () => setEdge({ start: el.scrollLeft <= 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 });
    update();
    el.addEventListener("scroll", update, { passive: true });
    const resize = new ResizeObserver(update);
    resize.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      resize.disconnect();
    };
  }, []);

  /** Moves by as many whole cards as are fully visible, and at least one. */
  const move = (direction: 1 | -1) => {
    const el = row.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const step = card.offsetWidth + gap;
    const count = Math.max(1, Math.floor((el.clientWidth + gap) / step));
    el.scrollBy({ left: direction * count * step, behavior: still ? "auto" : "smooth" });
  };

  // Centred on the card photo (4:5), whose height is 1.25 times the card width.
  const button = "btn-primary absolute top-[calc(min(72vw,19rem)*0.625)] z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full aria-disabled:pointer-events-none aria-disabled:opacity-0 sm:size-12";
  const fits = edge.start && edge.end;

  return (
    <div className="relative">
      <ul ref={row} className="rail no-bar !mx-0 !scroll-p-0 !px-0" aria-label={label}>{children}</ul>
      {!fits && (
        <>
          <button type="button" onClick={() => move(-1)} aria-disabled={edge.start} aria-label="Previous destinations" className={`${button} -left-2`}><CaretLeft size={22} weight="bold" /></button>
          <button type="button" onClick={() => move(1)} aria-disabled={edge.end} aria-label="Next destinations" className={`${button} -right-2`}><CaretRight size={22} weight="bold" /></button>
        </>
      )}
    </div>
  );
}
