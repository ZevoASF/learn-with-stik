import {Easing, interpolate} from 'remotion';

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

/** Vertical safe zone (platform UI covers the edges). */
export const SAFE = {top: 170, bottom: 330, side: 70};

/** Frames two neighbouring scenes share while one pushes the other out. */
export const OVERLAP = 10;

export const SPRING_SNAPPY = {damping: 20, stiffness: 200};
export const SPRING_DEFAULT = {damping: 15, stiffness: 120};

export const clamp = {
  extrapolateLeft: 'clamp',
  extrapolateRight: 'clamp',
} as const;

export const ease = Easing.inOut(Easing.cubic);

/** 0→1 between two frames, eased and clamped. */
export const ramp = (frame: number, from: number, to: number): number =>
  interpolate(frame, [from, to], [0, 1], {...clamp, easing: ease});

/** Deterministic pseudo-random in [0,1) from an integer seed. */
export const prand = (seed: number): number => {
  let t = (seed + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
