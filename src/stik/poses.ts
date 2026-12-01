import {Easing, interpolate} from 'remotion';

/**
 * Stik's skeleton. Angles in degrees, measured from "straight down"; positive turns toward screen-right.
 * Elbows and knees are relative to the upper limb. dy moves the hip (negative = up, for jumps).
 */
export type Pose = {
  lean: number; // torso tilt
  head: number; // head tilt (relative to torso)
  aL: number; eL: number; // left arm (screen-left): shoulder, elbow
  aR: number; eR: number; // right arm (screen-right)
  lL: number; kL: number; // left leg: hip, knee
  lR: number; kR: number; // right leg
  dy: number;
  lookX: number; lookY: number; // face offset inside the head, -1..1
};

const BASE: Pose = {lean: 0, head: 0, aL: -14, eL: 10, aR: 14, eR: -10, lL: -7, kL: 1, lR: 7, kR: -1, dy: 0, lookX: 0, lookY: 0};

export const POSES = {
  idle: BASE,
  wave: {...BASE, aR: 118, eR: 42, head: 6},
  point: {...BASE, aR: 96, eR: -4, lookX: 0.6, head: 4},
  pointUp: {...BASE, aR: 125, eR: 15, lookX: 0.5, lookY: -0.5},
  present: {...BASE, aR: 62, eR: 28, lookX: 0.45, lean: -3},
  presentL: {...BASE, aL: -62, eL: -28, lookX: -0.45, lean: 3},
  shrug: {...BASE, aL: -55, eL: -95, aR: 55, eR: 95, head: 10, dy: 2},
  think: {...BASE, aR: 18, eR: 152, aL: -18, eL: 70, head: -8, lookX: -0.4, lookY: -0.5},
  celebrate: {...BASE, aL: -125, eL: -30, aR: 125, eR: 30, dy: -14, lL: -16, lR: 16},
  facepalm: {...BASE, aR: 24, eR: 158, head: 12, lookY: 0.6, lean: 4},
  shocked: {...BASE, aL: -58, eL: -45, aR: 58, eR: 45, dy: -8, lL: -14, lR: 14},
  sad: {...BASE, aL: -6, eL: 2, aR: 6, eR: -2, head: 14, lookY: 0.7, lean: 3},
  arms: {...BASE, aL: -28, eL: 120, aR: 28, eR: -120, head: -4}, // arms crossed-ish (hands on hips look)
  hold: {...BASE, aR: 40, eR: 75, lookX: 0.35, lookY: 0.2}, // holding something up in front
  count: {...BASE, aR: 112, eR: 30, aL: -40, eL: -60, lookX: 0.2},
  explain: {...BASE, aL: -48, eL: -62, aR: 48, eR: 62, lookX: 0, dy: -2}, // both palms open toward the viewer
  hype: {...BASE, aL: -20, eL: -150, aR: 118, eR: 40, dy: -10, lL: -12, lR: 12, head: -4}, // fist pump
  lean: {...BASE, lean: 6, head: 6, aR: 70, eR: 40, aL: -24, eL: 30, lookX: 0.2}, // leaning in, telling a secret
  stop: {...BASE, aR: 92, eR: 78, lookX: 0.3, head: -3}, // hand up: wait!
  money: {...BASE, aR: 55, eR: 95, aL: -55, eL: -95, dy: -4, lookY: 0.3}, // holding something in both hands
} satisfies Record<string, Pose>;

export type PoseName = keyof typeof POSES;

export type PoseKey = {f: number; pose: PoseName | Partial<Pose>; dur?: number};

const resolve = (p: PoseName | Partial<Pose>): Pose => (typeof p === 'string' ? POSES[p] : {...BASE, ...p});

const easeIO = Easing.bezier(0.45, 0, 0.2, 1);

/** Pose at `frame` given a sorted list of keys; each key eases from the previous pose over `dur` frames (default 9). */
export const poseAt = (frame: number, keys: PoseKey[]): Pose => {
  if (keys.length === 0) return BASE;
  let i = -1;
  for (let k = 0; k < keys.length; k++) if (keys[k].f <= frame) i = k;
  if (i <= 0) return resolve(keys[0].pose);
  const from = resolve(keys[i - 1].pose);
  const to = resolve(keys[i].pose);
  const dur = keys[i].dur ?? 9;
  const t = easeIO(Math.min(1, (frame - keys[i].f) / dur));
  // a little overshoot on arms makes the move feel alive
  const over = t < 1 ? Math.sin(t * Math.PI) * 0.06 : 0;
  const out = {} as Pose;
  (Object.keys(to) as (keyof Pose)[]).forEach((k) => {
    out[k] = from[k] + (to[k] - from[k]) * (t + over * (k.startsWith('a') || k.startsWith('e') ? 1 : 0));
  });
  return out;
};

/** Walk / run cycle, seen from the front: knees lift in turn, feet stay apart, arms swing. */
export const walkPose = (phase: number, run = false): Pose => {
  const s = Math.sin(phase * Math.PI * 2);
  const up = (v: number) => Math.max(0, v);
  const amp = run ? 1.5 : 1;
  return {
    ...BASE,
    lean: run ? 6 : 2,
    lL: -8 - up(s) * 10 * amp, kL: up(s) * 34 * amp,
    lR: 8 + up(-s) * 10 * amp, kR: -up(-s) * 34 * amp,
    aL: -18 + s * 22 * amp, eL: 30,
    aR: 18 + s * 22 * amp, eR: -30,
    dy: -Math.abs(s) * (run ? 12 : 6),
    lookX: 0.3,
  };
};

/** Excited host: a small bounce and arm accent that follow the voice. */
export const energize = (p: Pose, talk: number, frame: number): Pose => {
  if (talk <= 0.05) return p;
  const b = Math.sin(frame / 3.2) * talk;
  return {...p, dy: p.dy - Math.abs(b) * 7, head: p.head + b * 3, aR: p.aR + b * 6, aL: p.aL - b * 6};
};

/** Gentle breathing so Stik is never frozen. */
export const breathe = (p: Pose, frame: number, seed = 0): Pose => {
  const b = Math.sin((frame + seed * 13) / 22);
  return {...p, lean: p.lean + b * 0.8, aL: p.aL - b * 1.5, aR: p.aR + b * 1.5, head: p.head + Math.sin((frame + seed) / 37) * 1.5};
};

export const lerpPose = (a: Pose, b: Pose, t: number): Pose => {
  const out = {} as Pose;
  (Object.keys(a) as (keyof Pose)[]).forEach((k) => (out[k] = interpolate(t, [0, 1], [a[k], b[k]])));
  return out;
};
