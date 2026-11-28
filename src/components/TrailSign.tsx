"use client";
import { motion } from "motion/react";
import type { CSSProperties } from "react";
import { TRAVELLER_TYPES } from "@/lib/site";

/** Pixel-art boards in public/images/pixel, drawn by assets/pixel/generate.py. Sizes are in art pixels. */
const PLANK = { width: 180, height: 28 };
const BEAM = { width: 192, height: 32 };

const art = (src: string, size: typeof PLANK) =>
  ({ "--art": `url(${src})`, aspectRatio: `${size.width} / ${size.height}` }) as CSSProperties;

/** The two ropes sit 24px in from each side of the sign. */
const SIDES = ["left", "right"] as const;

/** The rope comes out of a hole near the top of a board's face, runs down it and goes back in near the bottom. */
const Thread = () => SIDES.map((side) => (
  <span key={side} aria-hidden="true" className="pointer-events-none absolute inset-y-[24%] z-10 w-3" style={{ [side]: 18 }}>
    <span className="hole absolute -top-1.5 left-0 size-3" />
    <span className="hole absolute -bottom-1.5 left-0 size-3" />
    <span className="rope absolute inset-y-0 left-0.5 w-2" />
  </span>
));

/**
 * "Who is coming along?" as an old trail sign that has been left out in the open for a long time. Each board is a
 * toggle: tapping one chooses who is coming, tapping it again clears it.
 */
export function TrailSign({ chosen, onChoose }: { chosen: string; onChoose: (id: string) => void }) {
  return (
    <div data-trail-sign className="relative mx-auto w-full max-w-[24rem] pb-6">
      <div className="relative pt-10">
        {SIDES.map((side) => (
          <span key={side} aria-hidden="true">
            <span className="rope absolute top-1 h-16 w-2" style={{ [side]: 20 }} />
            <span className="eyelet absolute -top-1 size-4" style={{ [side]: 16 }} />
          </span>
        ))}
        <div className="relative z-10">
          <div className="board" style={art("/images/pixel/beam.png", BEAM)}>
            <h2 className="whitespace-nowrap !font-sign !text-[clamp(1.05rem,5.4vw,1.55rem)] !font-bold !tracking-normal">Who is coming along?</h2>
          </div>
          <Thread />
        </div>
      </div>
      <motion.div className="relative origin-top pt-3" initial={{ rotate: 0 }} whileInView={{ rotate: [0, 1.6, -1, 0.5, 0] }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 2.4, delay: 0.35, ease: "easeInOut" }}>
        {SIDES.map((side) => (
          <span key={side} aria-hidden="true" className="rope absolute -top-1 bottom-0 w-2" style={{ [side]: 20 }} />
        ))}
        <ul className="relative grid gap-3">
          {TRAVELLER_TYPES.map((t, i) => (
            <motion.li key={t.id} className="relative" initial={{ y: -26 }} whileInView={{ y: 0 }} viewport={{ once: true, amount: 0.6 }} transition={{ type: "spring", stiffness: 190, damping: 10, delay: i * 0.09 }}>
              <button type="button" aria-pressed={chosen === t.id} onClick={() => onChoose(chosen === t.id ? "" : t.id)} data-chosen={chosen === t.id || undefined}
                className="board plank w-full text-[1.4rem]" style={art(`/images/pixel/plank-${i % 5}.png`, PLANK)}>
                {t.label}{chosen === t.id && <span aria-hidden="true" className="ml-2 text-[1.1rem]">✓</span>}
              </button>
              <Thread />
            </motion.li>
          ))}
        </ul>
      </motion.div>
      {/* Without scripts the boards would stay in their pre-drop position. */}
      <noscript><style>{"[data-trail-sign] li{transform:none!important}"}</style></noscript>
    </div>
  );
}
