"use client";
import { useMotionValue, useMotionValueEvent, useScroll, useSpring, type MotionValue } from "motion/react";

/** 0 while the reader scrolls down, easing to 180 while scrolling up, so Pip's nose turns around. */
export function useNoseFlip(): MotionValue<number> {
  const { scrollY } = useScroll();
  const target = useMotionValue(0);
  useMotionValueEvent(scrollY, "change", (y) => {
    const step = y - (scrollY.getPrevious() ?? y);
    if (Math.abs(step) > 1) target.set(step < 0 ? 180 : 0);
  });
  return useSpring(target, { stiffness: 170, damping: 22 });
}
