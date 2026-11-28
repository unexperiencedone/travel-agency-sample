"use client";
import { ArrowDown, ArrowCounterClockwise } from "@phosphor-icons/react/dist/ssr";
import { animate, motion, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform, type AnimationPlaybackControls, type MotionValue } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { bounceAt, distanceAt, ENTRY_SECONDS, entryPath, entryRotation, foldAt, phase } from "@/lib/entry";
import { ANCHOR, FACETS, FOLD_STOPS, NOSE_ANGLE, planeSize } from "@/lib/paper";
import { MOODS } from "@/lib/site";
import { useNoseFlip } from "./Flight";
import { useMood } from "./Mood";
import { PaperSkin } from "./PaperSkin";
import { PostcardStrip, PostcardTable, type Postcard } from "./Postcards";
import { usePrefs, useStill } from "./Prefs";

const SEEN = "foldaway:intro";
const TRAIL_POINTS = 48;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
const REST = { x: 0, y: 0, rotate: 0, rotateX: 0, rotateY: 0, scaleX: 1, scaleY: 1, opacity: 1, visibility: "visible" } as const;

function Facet({ fold, facet }: { fold: MotionValue<number>; facet: (typeof FACETS)[number] }) {
  const d = useTransform(fold, FOLD_STOPS, facet.shapes);
  const fill = useTransform(fold, FOLD_STOPS, facet.fills);
  return <motion.path d={d} fill={fill} stroke="#10213f" strokeOpacity={0.75} strokeWidth={1.4} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />;
}

/** The entrance: Pip flies one curve, lands, unfolds into the opening sheet, then folds again as you scroll. */
export function PaperHero({ cards }: { cards: Postcard[] }) {
  const still = useStill();
  const { pipHidden } = usePrefs();
  const flat = still || pipHidden;
  const { mood, setMood } = useMood();
  const flip = useNoseFlip();

  const section = useRef<HTMLElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });

  const time = useMotionValue(0); // position on the entrance timeline, 0 to 1
  const ready = useMotionValue(0); // hidden until measured, so nothing jumps on the first frame
  const box = useMotionValue({ w: 800, h: 520, vw: 1280, vh: 800, cx: 640, cy: 400 });
  const route = useRef<SVGPathElement | null>(null);
  const playing = useRef<AnimationPlaybackControls | null>(null);
  const [gone, setGone] = useState(false);
  const [run, setRun] = useState(0);

  useEffect(() => {
    const el = sheet.current;
    if (!el) return;
    const measure = () => {
      // offset* values ignore transforms, so this is the resting position of the sheet.
      const parent = el.offsetParent as HTMLElement | null;
      const top = parent ? parseFloat(getComputedStyle(parent).top) || 0 : 0;
      const next = { w: el.offsetWidth, h: el.offsetHeight, vw: document.documentElement.clientWidth, vh: window.innerHeight, cx: el.offsetLeft + el.offsetWidth / 2, cy: top + el.offsetTop + el.offsetHeight / 2 };
      route.current ??= document.createElementNS("http://www.w3.org/2000/svg", "path");
      route.current.setAttribute("d", entryPath(next.vw, next.vh));
      box.set(next);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    window.addEventListener("resize", measure);
    return () => { observer.disconnect(); window.removeEventListener("resize", measure); };
  }, [box, flat]);

  useEffect(() => {
    let cancelled = false;
    let frame = 0;
    const events = ["wheel", "touchmove", "keydown", "pointerdown"] as const;
    const stopListening = () => events.forEach((e) => window.removeEventListener(e, hurry));
    // Interrupting speeds the same flight up to its end, so nothing snaps.
    function hurry() {
      stopListening();
      playing.current?.stop();
      playing.current = animate(time, 1, { duration: 0.45, ease: "easeOut" });
      ready.set(1);
      cancelAnimationFrame(frame);
    }

    let seen = false;
    let reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    try {
      seen = run === 0 && sessionStorage.getItem(SEEN) === "1";
      const prefs = JSON.parse(localStorage.getItem("foldaway:prefs") ?? "null");
      reduced ||= !!prefs?.motionOff || !!prefs?.pipHidden;
    } catch { /* storage blocked: play the entrance */ }
    if (flat || reduced || seen || window.scrollY > 40) { time.set(1); ready.set(1); return; }

    time.set(0);
    events.forEach((e) => window.addEventListener(e, hurry, { passive: true }));
    // Wait for fonts and two painted frames so the first moments do not stutter.
    const fonts = Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 400))]);
    fonts.then(() => {
      if (cancelled) return;
      frame = requestAnimationFrame(() => (frame = requestAnimationFrame(() => {
        ready.set(1);
        playing.current = animate(time, 1, {
          duration: ENTRY_SECONDS,
          ease: "linear", // the timeline functions do their own easing
          onComplete: () => { stopListening(); try { sessionStorage.setItem(SEEN, "1"); } catch { /* ignore */ } },
        });
      })));
    });
    return () => { cancelled = true; cancelAnimationFrame(frame); playing.current?.stop(); stopListening(); };
  }, [flat, run, time, ready]);

  const leave = useTransform(scrollYProgress, (p) => (flat ? 0 : p));
  const fold = useTransform(() => Math.max(foldAt(time.get()), smooth(phase(leave.get(), 0.02, 0.66))));
  const depart = useTransform(leave, (p) => smooth(phase(p, 0.66, 1)));

  /** Where the entrance flight is: position on the curve and the direction of travel. */
  const flightAt = (t: number) => {
    const path = route.current;
    if (!path) return { x: 0, y: 0, heading: 0, distance: 1 };
    const distance = distanceAt(t);
    const total = path.getTotalLength();
    const at = path.getPointAtLength(total * distance);
    const a = path.getPointAtLength(Math.max(0, total * distance - 4));
    const b = path.getPointAtLength(Math.min(total, total * distance + 4));
    return { x: at.x, y: at.y, heading: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI, distance };
  };
  const planeAt = () => (box.get().vw < 768 ? 96 : 150);
  /** Pip starts small and far away, and grows as it comes in to land. */
  const depth = (t: number) => mix(0.5, 1, distanceAt(t));

  const scale = (side: "w" | "h") => () => {
    const b = box.get();
    const open = mix(1, (planeAt() * depth(time.get())) / b[side], smooth(fold.get()));
    return mix(open, planeSize(b.vw) / b[side], depart.get());
  };
  const squash = useTransform(() => bounceAt(time.get()));
  const scaleX = useTransform(() => scale("w")() * (1 + squash.get() * 0.1));
  const scaleY = useTransform(() => scale("h")() * (1 - squash.get() * 0.14));
  const x = useTransform(() => {
    const b = box.get();
    return flightAt(time.get()).x + depart.get() * (b.vw / 2 - b.cx);
  });
  const y = useTransform(() => {
    const b = box.get();
    return flightAt(time.get()).y + squash.get() * 14 + depart.get() * (b.vh * ANCHOR - b.cy);
  });
  const rotate = useTransform(() => {
    const t = time.get();
    box.get();
    const f = flightAt(t);
    // Leaving: nose points down the page when scrolling down, and back up when scrolling up.
    return entryRotation(f.heading, f.distance) + depart.get() * (90 + NOSE_ANGLE + flip.get());
  });
  const planeOpacity = useTransform(ready, [0, 1], [0, 1]);

  // Flat facets give way to the rough sheet once it is nearly open.
  const skin = useTransform(fold, [0, 0.14], [1, 0]);
  const facets = useTransform(fold, [0, 0.08], [0, 1]);
  const tiltX = useTransform(fold, (f) => Math.sin(f * Math.PI) * 24 * (1 - depart.get()));
  const tiltY = useTransform(fold, (f) => Math.sin(f * Math.PI * 2) * 14 * (1 - depart.get()));

  // The dashed trail shows the curve Pip has just flown, then fades after landing.
  const trail = useTransform(() => {
    const t = time.get();
    const b = box.get();
    const path = route.current;
    if (!path || ready.get() === 0) return "";
    const end = distanceAt(t);
    const total = path.getTotalLength();
    let d = "";
    for (let i = 0; i <= TRAIL_POINTS; i++) {
      const p = path.getPointAtLength(total * end * (i / TRAIL_POINTS));
      d += `${i ? "L" : "M"} ${(b.cx + p.x).toFixed(1)} ${(b.cy - 64 + p.y).toFixed(1)} `;
    }
    return d;
  });
  const trailOpacity = useTransform(time, [0, 0.66, 0.82], [1, 1, 0]);
  const shadowScale = useTransform(time, (t) => mix(0.25, 1, distanceAt(t)));
  const shadowOpacity = useTransform(() => 0.3 * distanceAt(time.get()) * phase(fold.get(), 0.6, 1) * (1 - depart.get()));

  const textOpacity = useTransform(() => (1 - phase(foldAt(time.get()), 0, 0.12)) * (1 - phase(leave.get(), 0.01, 0.12)));
  const textShift = useTransform(leave, [0, 0.12], [0, -24]);
  const textVisibility = useTransform(textOpacity, (o) => (o < 0.02 ? "hidden" : "visible"));
  useMotionValueEvent(scrollYProgress, "change", (p) => setGone(p >= 0.999));

  // The open sheet leans a little toward a mouse pointer.
  const leanX = useSpring(0, { stiffness: 120, damping: 18 });
  const leanY = useSpring(0, { stiffness: 120, damping: 18 });
  const lean = (e: PointerEvent<HTMLDivElement>) => {
    if (flat || e.pointerType !== "mouse" || e.buttons > 0) return;
    const r = e.currentTarget.getBoundingClientRect();
    leanY.set(((e.clientX - r.left) / r.width - 0.5) * 4);
    leanX.set(((e.clientY - r.top) / r.height - 0.5) * -4);
  };
  const level = () => { leanX.set(0); leanY.set(0); };

  return (
    <section ref={section} data-hero className={flat ? "relative" : "relative h-[230vh]"}>
      <div className={flat ? "py-10 md:py-14" : "sticky top-16 grid h-[calc(100dvh-4rem)] place-items-center overflow-x-clip pb-14 lg:pb-0"}>
        {!flat && (
          <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full overflow-visible">
            <motion.path d={trail} fill="none" stroke="#e5a400" strokeWidth={3} strokeDasharray="2 11" strokeLinecap="round" style={{ opacity: trailOpacity }} />
          </svg>
        )}
        <motion.div ref={sheet} onPointerMove={lean} onPointerLeave={level}
          style={{ rotateX: leanX, rotateY: leanY, transformPerspective: 1400 }}
          className={`relative mx-auto grid w-[calc(100%-1.5rem)] max-w-6xl ${flat ? "min-h-[32rem]" : "h-[min(40rem,calc(100dvh-10rem))] lg:h-[min(42rem,calc(100dvh-7rem))]"}`}>
          {!flat && <motion.span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 ml-[-70px] mt-14 h-5 w-36 rounded-[50%] bg-[#10213f] blur-md" style={{ x, scale: shadowScale, opacity: shadowOpacity }} />}
          {/* Rotation sits outside the scaling, so the plane keeps its shape while it turns.
              Flat mode sets explicit resting values: leaving style empty would keep the old inline ones. */}
          <motion.div aria-hidden="true" data-paper className="pointer-events-none absolute inset-0 z-0"
            style={flat ? REST : { x, y, rotate, rotateX: tiltX, rotateY: tiltY, transformPerspective: 1100, opacity: planeOpacity, visibility: gone ? "hidden" : "visible" }}>
            <motion.div data-paper className="relative size-full" style={flat ? REST : { scaleX, scaleY }}>
              <motion.svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible drop-shadow-md" style={{ opacity: flat ? 0 : facets }}>
                {FACETS.map((facet, i) => <Facet key={i} fold={fold} facet={facet} />)}
              </motion.svg>
              <motion.div data-skin className="absolute inset-0" style={{ opacity: flat ? 1 : skin }}><PaperSkin /></motion.div>
            </motion.div>
          </motion.div>

          <motion.div data-sheet-text className="on-paper relative z-10 grid min-h-0 grid-cols-1 gap-8 py-5 pl-[11%] pr-5 lg:grid-cols-[1.35fr_1fr] lg:py-8 lg:pr-12"
            style={flat ? { opacity: 1, y: 0, visibility: "visible" } : { opacity: textOpacity, y: textShift, visibility: textVisibility }}>
            <div className="flex min-w-0 flex-col items-start justify-center gap-3 lg:gap-5">
              <h1 className="text-[clamp(1.7rem,min(7.6vw,9.5vh),5rem)]">
                Where do you want to <span className="relative isolate whitespace-nowrap">
                  <span aria-hidden="true" className="absolute inset-x-[-0.08em] bottom-[0.06em] -z-10 h-[0.46em] -rotate-1 bg-marigold" />feel</span> next?
              </h1>
              <p className="max-w-[38ch] text-slate [@media(max-height:719px)]:hidden lg:text-xl">Pick a mood. Get a trip with every rupee shown, and a planner when you need one.</p>
              <div role="group" aria-label="Choose a mood" className="no-bar flex w-full gap-2 overflow-x-auto py-1 lg:flex-wrap">
                {MOODS.map((m) => <button key={m.id} type="button" aria-pressed={mood === m.id} onClick={() => setMood(m.id)} className="chip lg:!px-3.5">{m.label}</button>)}
              </div>
              <PostcardStrip cards={cards} />
              <div className="flex flex-wrap items-center gap-3">
                <Link href="/plan" className="btn btn-primary">Plan my trip</Link>
                <Link href="/trip/demo" className="btn btn-quiet !hidden sm:!inline-flex">See a sample Foldlink</Link>
              </div>
              {!flat && (
                <div className="flex w-full flex-wrap items-center gap-x-5 text-sm font-semibold text-slate">
                  <p className="flex items-center gap-2">Scroll to explore
                    <motion.span animate={{ y: [0, 5, 0] }} transition={{ duration: 1.6, repeat: 2 }}><ArrowDown size={18} weight="bold" /></motion.span>
                  </p>
                  <button type="button" onPointerDown={(e) => e.stopPropagation()} onClick={() => setRun((n) => n + 1)} className="flex min-h-11 items-center gap-1.5 underline underline-offset-4"><ArrowCounterClockwise size={16} weight="bold" />Fly in again</button>
                </div>
              )}
            </div>
            <PostcardTable cards={cards} bounds={sheet} />
          </motion.div>
        </motion.div>
      </div>
      <noscript><style>{`[data-sheet-text]{opacity:1!important;visibility:visible!important;transform:none!important}[data-paper]{transform:none!important;opacity:1!important}`}</style></noscript>
    </section>
  );
}
