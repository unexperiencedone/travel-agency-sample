/** Builds the curly zig-zag flight path and the scroll positions that drive it. Pure, so it is testable. */
export interface Stop { top: number; bottom: number }
export interface RouteInput {
  width: number; start: { x: number; y: number }; stops: Stop[]; viewport: number;
  /** Where Pip touches down, and the furthest page position scrolling can reach. */
  landing?: { x: number; y: number; limit: number };
}
/** `cmd` is one SVG path command; `y` is the page position at which Pip should reach its end. */
export interface Segment { cmd: string; y: number }

export function gutter(width: number): number {
  if (width < 768) return 12;
  return Math.max(26, (width - 1216) / 2);
}

export function buildRoute({ width, start, stops, viewport, landing }: RouteInput): Segment[] {
  if (stops.length === 0) return [];
  const edge = gutter(width);
  const sway = Math.min(22, edge * 0.4);
  const loop = width < 768 ? 18 : 30;
  const f = (n: number) => Math.round(n * 10) / 10;
  const out: Segment[] = [{ cmd: `M ${f(start.x)} ${f(start.y)}`, y: start.y }];
  let x = start.x;
  let y = start.y;
  let lastKey = start.y;
  const push = (cmd: string, key: number) => {
    lastKey = Math.max(lastKey + 1, key);
    out.push({ cmd, y: lastKey });
  };

  stops.forEach((s, i) => {
    const side = i % 2 === 0 ? edge : width - edge;
    const cross = Math.max(s.top, y + 40);
    const mid = (x + side) / 2;
    const dir = side < x ? -1 : 1;
    // Cross the page in the gap above the section, curling once on the way.
    push(`C ${f(x)} ${f(cross - 30)}, ${f(mid - dir * loop * 3)} ${f(cross + loop)}, ${f(mid)} ${f(cross)}`, cross - viewport * 0.12);
    push(`C ${f(mid + dir * loop * 2)} ${f(cross - loop * 1.6)}, ${f(mid - dir * loop * 2)} ${f(cross - loop * 1.6)}, ${f(mid)} ${f(cross + 8)}`, cross - viewport * 0.02);
    push(`C ${f(mid + dir * loop * 3)} ${f(cross + loop * 1.4)}, ${f(side)} ${f(cross)}, ${f(side)} ${f(cross + 70)}`, cross + viewport * 0.14);
    x = side;
    y = cross + 70;
    // Weave down the margin beside the section.
    const end = Math.max(s.bottom - 60, y + 40);
    const waves = Math.max(1, Math.round((end - y) / 260));
    const step = (end - y) / waves;
    for (let w = 0; w < waves; w++) {
      const swing = (w % 2 === 0 ? 1 : -1) * sway;
      const next = y + step;
      push(`C ${f(side + swing)} ${f(y + step * 0.35)}, ${f(side + swing)} ${f(y + step * 0.65)}, ${f(side)} ${f(next)}`, next);
      y = next;
    }
  });
  if (landing) {
    push(`C ${f(x)} ${f(y + 120)}, ${f(landing.x - width * 0.3)} ${f(landing.y - 120)}, ${f(landing.x)} ${f(landing.y)}`, Math.min(landing.y, landing.limit));
  }
  return out;
}

/** Piecewise-linear lookup of path length for a page position. */
export function lengthAt(keys: { y: number; length: number }[], y: number): number {
  const first = keys[0];
  if (!first || y <= first.y) return 0;
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1]!;
    const b = keys[i]!;
    if (y <= b.y) return a.length + ((y - a.y) / (b.y - a.y)) * (b.length - a.length);
  }
  return keys[keys.length - 1]!.length;
}
