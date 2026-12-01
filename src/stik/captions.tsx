import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from './theme';

type W = {w: string; s: number; e: number};

/** Split words into caption lines: max ~30 characters, break on punctuation and on pauses. */
export const toLines = (words: W[], maxChars = 30) => {
  const lines: W[][] = [];
  let cur: W[] = [];
  let len = 0;
  words.forEach((w, i) => {
    const prev = words[i - 1];
    const pause = prev ? w.s - prev.e > 0.45 : false;
    if (cur.length && (len + w.w.length + 1 > maxChars || pause)) {
      lines.push(cur); cur = []; len = 0;
    }
    cur.push(w); len += w.w.length + 1;
    if (/[.!?]$/.test(w.w) || (/[,:;]$/.test(w.w) && len > 14)) {
      lines.push(cur); cur = []; len = 0;
    }
  });
  if (cur.length) lines.push(cur);
  return lines;
};

/**
 * Big, readable captions at the bottom: one line at a time, the spoken word pops in yellow.
 * Content above y≈900 stays clear; captions live in the 900–1060 band.
 */
export const Captions: React.FC<{words: W[]; fps?: number; y?: number; hideFrom?: number[][]; size?: number; maxChars?: number}> = ({words, y = 985, hideFrom = [], size = 66, maxChars = 30}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const lines = React.useMemo(() => toLines(words, maxChars), [words, maxChars]);
  if (hideFrom.some(([a, b]) => frame >= a && frame < b)) return null;
  const idx = lines.findIndex((l, i) => t >= l[0].s - 0.08 && t < Math.max(l[l.length - 1].e + 0.35, 0) && (i === lines.length - 1 || t < lines[i + 1][0].s - 0.08));
  if (idx < 0) return null;
  const line = lines[idx];
  const inn = spring({frame: frame - Math.round((line[0].s - 0.08) * fps), fps, config: {damping: 14, stiffness: 260}});
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, transform: `translateY(-50%) scale(${0.92 + 0.08 * inn})`, display: 'flex', justifyContent: 'center', pointerEvents: 'none'}}>
      <div style={{display: 'flex', gap: 18, flexWrap: 'nowrap', whiteSpace: 'nowrap', fontFamily: F.title, fontSize: size, letterSpacing: 1, lineHeight: 1}}>
        {line.map((w, i) => {
          const on = t >= w.s - 0.03;
          const now = on && (i === line.length - 1 || t < line[i + 1].s - 0.03);
          const pop = now ? spring({frame: frame - Math.round(w.s * fps), fps, config: {damping: 9, stiffness: 300}}) : 1;
          return (
            <span key={i} style={{
              color: now ? C.gold : C.white,
              opacity: on ? 1 : 0.55,
              WebkitTextStroke: `${Math.round(size / 6)}px ${C.ink}`, paintOrder: 'stroke fill',
              transform: `scale(${now ? 1 + 0.1 * pop : 1}) translateY(${now ? -4 * pop : 0}px)`, display: 'inline-block',
              textShadow: `0 6px 0 ${C.ink}`,
            }}>{w.w.toUpperCase()}</span>
          );
        })}
      </div>
    </div>
  );
};
