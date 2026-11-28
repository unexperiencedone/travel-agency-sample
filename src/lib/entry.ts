/** Pip's entrance: one continuous flight, expressed as pure functions of time (0 to 1). */
import { NOSE_ANGLE } from "./paper.ts";

export const ENTRY_SECONDS = 3.2;
/** Share of the timeline spent flying, then settling. The rest unfolds the paper. */
export const FLIGHT_END = 0.64;
export const SETTLE_END = 0.72;

/** A single smooth swoop from beyond the top right corner to a landing at (0, 0).
 *  Neighbouring control points are collinear, so the curve never kinks. */
export function entryPath(vw: number, vh: number): string {
  const x = (n: number) => Math.round(n * vw);
  const y = (n: number) => Math.round(n * vh);
  return [
    `M ${x(0.66)} ${y(-0.34)}`,
    `C ${x(0.42)} ${y(-0.46)}, ${x(0.14)} ${y(-0.38)}, ${x(-0.06)} ${y(-0.23)}`,
    `C ${x(-0.24)} ${y(-0.095)}, ${x(-0.38)} ${y(0.03)}, ${x(-0.29)} ${y(0.12)}`,
    `C ${x(-0.2)} ${y(0.21)}, ${x(-0.12)} ${y(0.015)}, 0 0`,
  ].join(" ");
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const phase = (t: number, from: number, to: number) => clamp((t - from) / (to - from));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** How far along the curve Pip is: quick through the swoop, slowing gently into the landing. */
export const distanceAt = (t: number) => {
  const p = phase(t, 0, FLIGHT_END);
  return 1 - Math.pow(1 - p, 2.2) * (1 - 0.35 * p);
};

/** 1 while folded, 0 once the sheet is open. */
export const foldAt = (t: number) => 1 - easeInOut(phase(t, SETTLE_END, 1));

/** Touchdown: a small dip and rebound that dies out. */
export const bounceAt = (t: number) => {
  const p = phase(t, FLIGHT_END, SETTLE_END);
  return p <= 0 || p >= 1 ? 0 : Math.sin(p * Math.PI * 2) * (1 - p);
};

export const shortestTurn = (from: number, to: number) => ((((to - from) % 360) + 540) % 360) - 180;

/** CSS rotation for a travel heading (degrees). Over the last stretch the nose eases up
 *  from the flight path into the resting pose, which is the landing flare. */
export function entryRotation(heading: number, distance: number): number {
  const flare = easeInOut(phase(distance, 0.84, 1));
  const flying = heading + NOSE_ANGLE;
  return shortestTurn(0, flying) * (1 - flare);
}
