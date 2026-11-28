/** Geometry for Pip's fold: four paper facets, each with four corners, in a 100 x 100 box.
 *  Stages: flat sheet, top corners folded, dart, finished plane. */
export const FOLD_STOPS = [0, 0.34, 0.66, 1];

type Quad = [number, number, number, number, number, number, number, number];
const d = (q: Quad) => `M ${q[0]} ${q[1]} L ${q[2]} ${q[3]} L ${q[4]} ${q[5]} L ${q[6]} ${q[7]} Z`;
const facet = (sheet: Quad, corners: Quad, dart: Quad, plane: Quad, colour: string) => ({
  shapes: [sheet, corners, dart, plane].map(d),
  fills: ["#fbf6ea", "#f6f4ef", colour === "#ffffff" ? "#ffffff" : "#dbe4ff", colour],
});

export const FACETS = [
  facet([50,0, 0,0, 0,100, 50,100], [50,0, 0,34, 0,100, 50,100], [50,0, 8,92, 44,80, 50,100], [94,9, 6,44, 38,56, 38,56], "#ffffff"),
  facet([50,0, 50,52, 100,52, 100,0], [50,0, 50,52, 100,52, 100,34], [50,0, 50,56, 72,74, 66,40], [94,9, 38,56, 44,88, 56,66], "#c9d6ff"),
  facet([50,52, 100,52, 100,100, 50,100], [50,52, 100,52, 100,100, 50,100], [50,56, 72,74, 92,92, 50,100], [94,9, 56,66, 78,78, 78,78], "#8fa8ff"),
  facet([50,100, 50,52, 50,52, 50,52], [50,100, 50,52, 50,52, 50,52], [50,100, 44,80, 50,56, 50,56], [44,88, 38,56, 56,66, 56,66], "#ff7a4d"),
];

/** Pip's nose points up and to the right by this many degrees. */
export const NOSE_ANGLE = 43;
/** The route plane sits at this fraction of the screen height. */
export const ANCHOR = 0.6;
export const planeSize = (viewportWidth: number) => (viewportWidth < 768 ? 28 : 60);
