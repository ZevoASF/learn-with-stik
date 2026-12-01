import WORDS from './words.json';
import ENV from './words-env.json';

/** Segment 1 of S1E1 ("Every Money Trap Explained"): cold open, the trap menu and trap #1 (the minimum payment). */
export const FPS = 30;

/** Silence inserted after "Or twelve years?" for the pause-and-guess countdown. */
export const GAP_AT = 50.1; // seconds in the original take
export const GAP = 4.0;
export const TAIL = 1.6;
export const VO_LEN = 96.72;
export const SEG1_FRAMES = Math.ceil((VO_LEN + GAP + TAIL) * FPS);

type W = {w: string; s: number; e: number};
const shift = (t: number) => (t >= GAP_AT ? t + GAP : t);
export const words: W[] = (WORDS as W[]).map((x) => ({w: x.w, s: shift(x.s), e: shift(x.e)}));

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9$%]/g, '');

/** Frame at which the n-th (1-based) occurrence of a word starts being spoken. */
export const at = (word: string, nth = 1, offset = 0): number => {
  const k = norm(word);
  let c = 0;
  for (const x of words) {
    if (norm(x.w) === k && ++c === nth) return Math.round(x.s * FPS) + offset;
  }
  throw new Error(`word not found: ${word} #${nth}`);
};

/** Mouth opening 0..1 at a frame (voice loudness), with the gap taken out. */
export const talkAt = (frame: number): number => {
  const t = frame / FPS;
  if (t >= GAP_AT && t < GAP_AT + GAP) return 0;
  const src = t >= GAP_AT + GAP ? t - GAP : t;
  const i = Math.floor(src * FPS);
  const v = (ENV as number[])[i] ?? 0;
  return v < 0.12 ? 0 : Math.min(1, v * 1.1);
};
