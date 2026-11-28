// Dotted land maps for the card-layout showcase (/lab/cards), from Natural Earth outlines in the world-atlas package.
// Usage: node dot-maps.mjs OUTPUT_DIR  (needs world-atlas, topojson-client and d3-geo installed next to it)
// Each map is a plain linear longitude/latitude grid, so the page places pins with the same bounds (see BOUNDS).
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { feature } from "topojson-client";
import { geoContains } from "d3-geo";

const require = createRequire(import.meta.url);
const out = process.argv[2];
const MAPS = {
  world: { file: "world-atlas/land-110m.json", lon: [-80, 180], lat: [-50, 60], width: 1300, gap: 9, r: 3 },
  india: { file: "world-atlas/land-50m.json", lon: [67, 98], lat: [5, 38], width: 620, gap: 9, r: 3.1 },
};
for (const [name, m] of Object.entries(MAPS)) {
  const topo = JSON.parse(readFileSync(require.resolve(m.file), "utf8"));
  const land = feature(topo, topo.objects.land);
  const height = Math.round((m.width * (m.lat[1] - m.lat[0])) / (m.lon[1] - m.lon[0]));
  const dots = [];
  for (let y = m.gap / 2; y < height; y += m.gap) {
    for (let x = m.gap / 2; x < m.width; x += m.gap) {
      const lon = m.lon[0] + (x / m.width) * (m.lon[1] - m.lon[0]);
      const lat = m.lat[1] - (y / height) * (m.lat[1] - m.lat[0]);
      if (geoContains(land, [lon, lat])) dots.push(`M${x - m.r} ${y}a${m.r} ${m.r} 0 1 0 ${m.r * 2} 0a${m.r} ${m.r} 0 1 0 ${-m.r * 2} 0`);
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${m.width} ${height}"><path d="${dots.join("")}"/></svg>`;
  writeFileSync(`${out}/map-${name}.svg`, svg);
  console.log(name, `${m.width}x${height}`, dots.length, "dots", Math.round(svg.length / 1024), "KB");
}
