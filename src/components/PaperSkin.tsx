/** The rough sheet: torn edges, crumple texture, a margin fold on the left and loose wrinkles. */

// Deterministic jitter, so the server and the browser draw the same ragged edge.
const jitter = (i: number) => {
  const s = Math.sin(i * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

const edge = (() => {
  const points: string[] = [];
  const steps = 44;
  const bite = (i: number) => (jitter(i) * 0.75).toFixed(2);
  const along = (i: number) => ((i / steps) * 100).toFixed(2);
  for (let i = 0; i <= steps; i++) points.push(`${along(i)}% ${bite(i)}%`);
  for (let i = 1; i <= steps; i++) points.push(`${(100 - Number(bite(i + 60))).toFixed(2)}% ${along(i)}%`);
  for (let i = steps - 1; i >= 0; i--) points.push(`${along(i)}% ${(100 - Number(bite(i + 120))).toFixed(2)}%`);
  for (let i = steps - 1; i > 0; i--) points.push(`${bite(i + 180)}% ${along(i)}%`);
  return `polygon(${points.join(",")})`;
})();

/** A hand-made crease: a straight run broken into uneven little segments. */
function crease(x1: number, y1: number, x2: number, y2: number, wander: number, seed: number) {
  let d = `M ${x1} ${y1}`;
  for (let i = 1; i <= 14; i++) {
    const t = i / 14;
    const off = i === 14 ? 0 : (jitter(seed + i) - 0.5) * wander;
    d += ` L ${(x1 + (x2 - x1) * t + off).toFixed(2)} ${(y1 + (y2 - y1) * t + off).toFixed(2)}`;
  }
  return d;
}

const CREASES = [
  { d: crease(7.5, 0, 6.2, 100, 0.8, 3), strength: 1 }, // main fold, kept left of the text
  { d: crease(0, 17, 17, 0, 1.4, 40), strength: 0.7 },
  { d: crease(0, 80, 12, 100, 1.6, 71), strength: 0.55 },
  { d: crease(100, 66, 72, 100, 2.2, 97), strength: 0.6 },
  { d: crease(82, 0, 100, 27, 1.8, 133), strength: 0.45 },
  { d: crease(6.6, 58, 34, 100, 2.6, 171), strength: 0.28 },
];

export function PaperSkin() {
  return (
    <div className="absolute inset-0 drop-shadow-[0_22px_22px_rgb(16_33_63/0.28)]">
      <div className="absolute inset-0 bg-[#fbf6ea] bg-[url(/images/paper.webp)] bg-cover" style={{ clipPath: edge }}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="size-full">
          {CREASES.map((c, i) => (
            <g key={i} fill="none" strokeLinejoin="round">
              <path d={c.d} stroke="#6b5a3a" strokeOpacity={0.3 * c.strength} strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
              <path d={c.d} stroke="#ffffff" strokeOpacity={c.strength} strokeWidth={2} vectorEffect="non-scaling-stroke" transform="translate(0.28 0.12)" />
            </g>
          ))}
        </svg>
      </div>
      {/* Strips of tape holding the corners. */}
      <span className="absolute -top-3 left-[16%] h-7 w-24 -rotate-3 bg-marigold/75" />
      <span className="absolute -top-2 right-[9%] h-7 w-20 rotate-6 bg-marigold/75" />
    </div>
  );
}
