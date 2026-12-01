import DATA from './words.json';
import ENV from './words-env.json';
import {PoseKey, PoseName} from '../poses';

/** Timeline of S1E2 "What Is Money, Really?": the assembled voice track, its words, pieces and countdown gaps. */
export const FPS = 30;
export type Word = {w: string; s: number; e: number; piece: number};
type Data = {words: Word[]; pieces: {i: number; part: string; start: number; end: number; from: string}[]; gaps: {at: number; len: number}[]; duration: number};
const D = DATA as Data;

const fixName = (w: Word): Word => ({...w, w: w.w.replace(/Stick/g, 'Stik')});
export const WORDS = D.words.map(fixName);
/** Caption words: number pieces Whisper split apart ("$31", ",200") and hyphen pieces are glued back together. */
export const CAP_WORDS: Word[] = WORDS.reduce((acc: Word[], w) => {
  const last = acc[acc.length - 1];
  if (last && /^[,.%-]/.test(w.w) && w.s - last.e < 0.6) acc[acc.length - 1] = {...last, w: last.w + w.w, e: w.e};
  else acc.push({...w});
  return acc;
}, []).reduce((acc: Word[], w) => {
  // Whisper hears "IOUs" as "I owe us/use", "rai" as "rye", "whose" as "who's"
  const n = acc.length;
  if (n >= 2 && /^(us|use)\b/i.test(w.w) && /^owe$/i.test(acc[n - 1].w) && /^I$/.test(acc[n - 2].w)) {
    acc.splice(n - 2, 2, {...acc[n - 2], w: 'IOUs' + w.w.replace(/^(us|use)/i, ''), e: w.e});
    return acc;
  }
  acc.push({...w, w: w.w.replace(/^rye\b/, 'rai').replace(/^who's$/, 'whose')});
  return acc;
}, []);
export const PIECES = D.pieces;
export const GAPS = D.gaps;
export const TAIL = 3;
export const EP_FRAMES = Math.ceil((D.duration + TAIL) * FPS);

const NUMS: Record<string, string> = {one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10', eleven: '11', twelve: '12'};
export const norm = (s: string) => {
  const t = s.toLowerCase().replace(/[^a-z0-9$%]/g, '');
  return NUMS[t] ?? t;
};
export const f = (sec: number) => Math.round(sec * FPS);

/** Piece boundaries in frames. */
export const pStart = (i: number) => f(PIECES[i].start);
export const pEnd = (i: number) => f(PIECES[i].end);

/** Frame where a phrase starts inside a piece (nth occurrence). Falls back to the piece start, with a console warning. */
export const at = (piece: number, phrase: string, nth = 1, offset = 0): number => {
  const toks = phrase.split(/\s+/).map(norm);
  const ws = WORDS.filter((w) => w.piece === piece);
  let c = 0;
  for (let i = 0; i < ws.length; i++) {
    if (toks.every((t, j) => ws[i + j] && norm(ws[i + j].w) === t) && ++c === nth) return f(ws[i].s) + offset;
  }
  // eslint-disable-next-line no-console
  console.warn(`phrase not found: [${piece}] ${phrase}`);
  return pStart(piece) + offset;
};
/** Frame where a phrase ends (last word end). */
export const atEnd = (piece: number, phrase: string, nth = 1): number => {
  const toks = phrase.split(/\s+/).map(norm);
  const ws = WORDS.filter((w) => w.piece === piece);
  let c = 0;
  for (let i = 0; i < ws.length; i++) {
    if (toks.every((t, j) => ws[i + j] && norm(ws[i + j].w) === t) && ++c === nth) return f(ws[i + toks.length - 1].e);
  }
  return pEnd(piece);
};
/** Countdown gaps that fall inside a piece. */
export const gapsIn = (piece: number) => GAPS.filter((g) => g.at >= PIECES[piece].start && g.at <= PIECES[piece].end).map((g) => ({at: f(g.at), len: f(g.len)}));

export const talkAt = (frame: number): number => {
  const v = (ENV as number[])[frame] ?? 0;
  return v < 0.1 ? 0 : Math.min(1, v * 1.15);
};

/**
 * Stik gestures that follow the speech: a new pose at every sentence, with keyword overrides,
 * so an excited host never freezes in one pose. Frames are relative to `from`.
 */
const CYCLE: PoseName[] = ['explain', 'point', 'present', 'count', 'pointUp', 'explain', 'lean', 'presentL'];
const KEY: [RegExp, PoseName][] = [
  [/^(guess|question|quiz|hmm|imagine)/, 'think'],
  [/^(careful|catch|but|wait|mistake|trap)/, 'stop'],
  [/^(wild|amazing|great|bad|go|yes|money|gold|huge|win)/, 'hype'],
  [/^(broke|panic|scared|nothing|ceiling)/, 'shrug'],
];
export const gestures = (fromFrame: number, toFrame: number, seed = 0): PoseKey[] => {
  const keys: PoseKey[] = [{f: 0, pose: 'idle'}];
  let k = seed;
  let prevEnd = -1;
  for (const w of WORDS) {
    const s = f(w.s);
    if (s < fromFrame || s >= toFrame) continue;
    const sentenceStart = prevEnd < 0 || /[.!?:]$/.test(WORDS[WORDS.indexOf(w) - 1]?.w ?? '.');
    prevEnd = s;
    if (!sentenceStart) continue;
    const n = norm(w.w);
    const hit = KEY.find(([re]) => re.test(n));
    const pose = hit ? hit[1] : CYCLE[k++ % CYCLE.length];
    const last = keys[keys.length - 1];
    if (s - fromFrame - last.f < 14) continue; // not more than one change every ~0.5 s
    keys.push({f: s - fromFrame - 4, pose, dur: 8});
  }
  return keys;
};
