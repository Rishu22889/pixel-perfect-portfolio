/**
 * What each project "looks like" as a live surface: height 0..1 at (u, v), both 0..1, at time t.
 * Shapes are drawn from the project itself, e.g. speech bands for SarvaVaani and an eased-out object for the image editor.
 */
type Surface = (u: number, v: number, t: number) => number;

const bump = (d: number, width: number) => Math.exp(-((d / width) ** 2));
const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
/** 0..1..0, resting at both ends. */
const breathe = (t: number, speed: number) => {
  const s = 0.5 - 0.5 * Math.cos(t * speed);
  return s * s * (3 - 2 * s);
};

export const surfaces: Record<string, Surface> = {
  // Formant bands moving through time.
  sarvavaani: (u, v, t) => {
    const x = u * 5 - t * 1.4;
    const syllable = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(x * 2.3 + Math.sin(x)));
    return syllable * [0.18, 0.5, 0.8].reduce((sum, c, i) => sum + bump(v - c - 0.07 * Math.sin(x + i * 2), 0.09) * (1 - i * 0.2), 0);
  },
  // Terrain under a satellite's scan line.
  vlm: (u, v, t) => {
    const land = 0.35 + 0.3 * Math.sin(u * 7 + 1) * Math.cos(v * 6) + 0.15 * Math.sin(u * 13 + v * 9);
    return land * 0.7 + bump(u - ((t * 0.16) % 1.2), 0.07) * 0.55;
  },
  // An object leaves the scene and another takes its place.
  object: (u, v, t) => {
    const d = Math.hypot(u - 0.5, v - 0.5);
    const swap = breathe(t, 0.7);
    return bump(d, 0.24) * (1 - swap) + bump(d - 0.3, 0.07) * swap;
  },
  // Lines of a printed bill, with the total standing out.
  receipt: (u, v, t) => {
    const row = Math.floor(v * 6);
    if (row === 5) return u > 0.55 ? 0.65 + 0.35 * Math.sin(t * 2) : 0.08;
    return u < 0.25 + 0.6 * hash(row, 3) ? 0.42 * (Math.floor(v * 12) % 2) + 0.06 : 0.05;
  },
  // Claims ranked by risk: a few tall, the rest a long tail.
  warranty: (u, v, t) => Math.exp(-(u + v * 0.35) * 3.2) * (0.92 + 0.08 * Math.sin(t * 2 + v * 9)),
  // Three regressors blended into one estimate.
  amazon: (u, v, t) =>
    [0.25, 0.5, 0.75].reduce((sum, c, i) => sum + 0.42 * bump(u - c - 0.08 * Math.sin(t * 0.6 + i * 2), 0.13), 0) * bump(v - 0.5, 0.42),
  // Knowledge-graph nodes, lit as a query spreads outward.
  grid07: (u, v, t) => {
    const node = hash(Math.round(u * 11), Math.round(v * 11)) > 0.72 ? 1 : 0.06;
    return node * (0.4 + 0.6 * bump(Math.hypot(u - 0.5, v - 0.5) - ((t * 0.22) % 0.9), 0.14));
  },
  // Skull outline with one bright region.
  brain: (u, v, t) => {
    const d = Math.hypot((u - 0.5) * 1.15, v - 0.5);
    return bump(d - 0.38, 0.055) * 0.6 + bump(Math.hypot(u - 0.63, v - 0.4), 0.11) * (0.75 + 0.25 * Math.sin(t * 2.4));
  },
  // Pages being indexed, one cell after another.
  mospi: (u, v, t) => {
    const cell = (Math.floor(v * 5) + Math.floor(u * 5) / 5) / 5;
    const gap = (u * 5) % 1 < 0.22 || (v * 5) % 1 < 0.22;
    return gap ? 0.04 : cell < (t * 0.13) % 1.25 ? 0.55 : 0.12;
  },
  // A resume matched to a job, strongest along the diagonal.
  agenthire: (u, v, t) => 0.12 + 0.75 * bump(u - v, 0.1) * (0.6 + 0.4 * Math.sin(t * 1.6 - u * 8)),
};
