import {prand} from '../engine/util';

/**
 * Hand-drawn "line boil": every stroke gets a tiny, seeded wobble that changes a few times a second.
 * It makes the vector drawing feel drawn by hand without ever being random between renders.
 */
export const BOIL_EVERY = 4; // frames per boil step (7.5 boils/s)

export const boilStep = (frame: number) => Math.floor(frame / BOIL_EVERY);

/** Jitter in [-amp, amp] for a given stroke seed and boil step. */
export const jit = (seed: number, step: number, amp: number) => (prand(seed * 7919 + step * 104729) - 0.5) * 2 * amp;

/** A slightly curved line between two points (quadratic bezier with a boiling control point). */
export const roughLine = (x1: number, y1: number, x2: number, y2: number, seed: number, step: number, amp = 3) => {
  const mx = (x1 + x2) / 2 + jit(seed, step, amp);
  const my = (y1 + y2) / 2 + jit(seed + 1, step, amp);
  const a = (n: number) => n.toFixed(1);
  return `M${a(x1 + jit(seed + 2, step, amp * 0.4))} ${a(y1 + jit(seed + 3, step, amp * 0.4))} Q${a(mx)} ${a(my)} ${a(x2 + jit(seed + 4, step, amp * 0.4))} ${a(y2 + jit(seed + 5, step, amp * 0.4))}`;
};

/** A wobbly closed circle-ish path (n points, catmull-rom smoothed). */
export const roughCircle = (cx: number, cy: number, r: number, seed: number, step: number, amp = 2.5, n = 10) => {
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = r + jit(seed + i, step, amp);
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return closedSpline(pts);
};

/** Rounded rectangle with wobbling corners. */
export const roughRect = (x: number, y: number, w: number, h: number, seed: number, step: number, amp = 2.5) => {
  const p = (i: number, px: number, py: number): [number, number] => [px + jit(seed + i * 2, step, amp), py + jit(seed + i * 2 + 1, step, amp)];
  const [a, b, c, d] = [p(0, x, y), p(1, x + w, y), p(2, x + w, y + h), p(3, x, y + h)];
  const f = (q: [number, number]) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
  return `M${f(a)} L${f(b)} L${f(c)} L${f(d)} Z`;
};

export const closedSpline = (pts: [number, number][]) => {
  const n = pts.length;
  const f = (v: number) => v.toFixed(1);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + ' Z';
};
