import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, prand} from '../engine/util';
import {C, F, H, PEN, W} from './theme';
import {boilStep, roughCircle, roughLine, roughRect} from './rough';

/** Notebook paper with a faint grid. The world of every episode. */
export const Paper: React.FC<{tint?: string; children?: React.ReactNode}> = ({tint = C.paper, children}) => (
  <AbsoluteFill style={{background: tint}}>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <defs>
        <pattern id="grid" width={60} height={60} patternUnits="userSpaceOnUse">
          <path d="M60 0 L0 0 0 60" fill="none" stroke={C.grid} strokeWidth={1.5} />
        </pattern>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={4} />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.05 0" />
        </filter>
      </defs>
      <rect width={W} height={H} fill="url(#grid)" />
      <rect width={W} height={H} filter="url(#grain)" />
    </svg>
    {children}
  </AbsoluteFill>
);

/** Full-frame SVG layer in 1920x1080 coordinates. */
export const Layer: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, overflow: 'visible', ...style}}>
    {children}
  </svg>
);

/** Pop-in scale for anything that lands. */
export const usePop = (start: number, cfg = {damping: 12, stiffness: 180}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - start, fps, config: cfg});
};

/** Handwritten note that pops in, with optional marker highlight sweeping behind it. */
export const Note: React.FC<{x: number; y: number; start: number; text: string; size?: number; color?: string; marker?: boolean; rot?: number; align?: 'left' | 'center'}> = ({x, y, start, text, size = 64, color = C.ink, marker = false, rot = -2, align = 'center'}) => {
  const frame = useCurrentFrame();
  const s = usePop(start);
  const sweep = interpolate(frame, [start + 4, start + 14], [0, 1], clamp);
  if (frame < start) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(${align === 'center' ? '-50%' : '0'}, -50%) rotate(${rot}deg) scale(${s})`, transformOrigin: 'center'}}>
      <div style={{position: 'relative', width: 'fit-content', whiteSpace: 'nowrap'}}>
        {marker ? <div style={{position: 'absolute', left: -12, right: -12, top: '30%', bottom: '4%', background: C.marker, transformOrigin: 'left', transform: `scaleX(${sweep}) skewX(-8deg)`, borderRadius: 6}} /> : null}
        <div style={{position: 'relative', fontFamily: F.hand, fontSize: size, color, lineHeight: 1.05}}>{text}</div>
      </div>
    </div>
  );
};

/** Big chunky title word (chapter cards, numbers). */
export const Shout: React.FC<{x: number; y: number; start: number; text: string; size?: number; color?: string; stroke?: string; rot?: number}> = ({x, y, start, text, size = 140, color = C.ink, stroke, rot = 0}) => {
  const frame = useCurrentFrame();
  const s = usePop(start, {damping: 10, stiffness: 200});
  if (frame < start) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${s})`, fontFamily: F.title, fontSize: size, color, whiteSpace: 'nowrap', lineHeight: 1, WebkitTextStroke: stroke ? `${Math.round(size / 14)}px ${stroke}` : undefined, paintOrder: 'stroke fill'}}>
      {text}
    </div>
  );
};

/** A coin. */
export const Coin: React.FC<{x: number; y: number; r?: number; seed?: number; label?: string}> = ({x, y, r = 34, seed = 1, label = '$'}) => {
  const st = boilStep(useCurrentFrame());
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={roughCircle(0, 0, r, seed, st, 1.5)} fill={C.gold} stroke={C.ink} strokeWidth={PEN * 0.75} />
      <path d={roughCircle(0, 0, r * 0.68, seed + 30, st, 1.2)} fill="none" stroke={C.ink} strokeWidth={3} opacity={0.5} />
      <text x={0} y={r * 0.36} textAnchor="middle" fontFamily={F.title} fontSize={r * 1.05} fill={C.ink}>{label}</text>
    </g>
  );
};

/** Rough box (whiteboard card, sign, jar). */
export const Box: React.FC<{x: number; y: number; w: number; h: number; fill?: string; seed?: number; sw?: number}> = ({x, y, w, h, fill = C.white, seed = 1, sw = PEN}) => {
  const st = boilStep(useCurrentFrame());
  return <path d={roughRect(x, y, w, h, seed, st)} fill={fill} stroke={C.ink} strokeWidth={sw} strokeLinejoin="round" />;
};

/** Hand-drawn line that draws itself between start and start+dur. */
export const DrawLine: React.FC<{pts: [number, number][]; start: number; dur?: number; color?: string; width?: number; seed?: number}> = ({pts, start, dur = 20, color = C.ink, width = PEN, seed = 3}) => {
  const frame = useCurrentFrame();
  const st = boilStep(frame);
  const t = interpolate(frame, [start, start + dur], [0, 1], clamp);
  if (t <= 0) return null;
  const n = pts.length - 1;
  const upto = t * n;
  const segs: string[] = [];
  for (let i = 0; i < n && i < upto; i++) {
    const f = Math.min(1, upto - i);
    const [x1, y1] = pts[i];
    const x2 = x1 + (pts[i + 1][0] - x1) * f, y2 = y1 + (pts[i + 1][1] - y1) * f;
    segs.push(roughLine(x1, y1, x2, y2, seed + i * 3, st, 1.5));
  }
  return <path d={segs.join(' ')} stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
};

/** Chapter card: number + title slam, used between the 4–6 chapters of an episode. */
export const ChapterCard: React.FC<{n: number; title: string; start?: number}> = ({n, title, start = 0}) => {
  const frame = useCurrentFrame();
  const s = usePop(start + 2, {damping: 11, stiffness: 160});
  const s2 = usePop(start + 9, {damping: 12, stiffness: 170});
  const st = boilStep(frame);
  return (
    <AbsoluteFill style={{background: C.scarf}}>
      <Layer>
        {Array.from({length: 14}).map((_, i) => (
          <path key={i} d={roughLine(-100 + i * 160, 1180, 200 + i * 160, -100, 500 + i, st, 6)} stroke="#FF8A45" strokeWidth={40} strokeLinecap="round" />
        ))}
      </Layer>
      <div style={{position: 'absolute', left: W / 2, top: 380, transform: `translate(-50%, -50%) scale(${s}) rotate(-4deg)`, fontFamily: F.hand, fontSize: 90, color: C.ink, background: C.white, padding: '6px 34px', border: `${PEN}px solid ${C.ink}`, borderRadius: 18, whiteSpace: 'nowrap'}}>
        Chapter {n}
      </div>
      <div style={{position: 'absolute', left: W / 2, top: 600, transform: `translate(-50%, -50%) scale(${s2})`, fontFamily: F.title, fontSize: 150, color: C.white, WebkitTextStroke: `14px ${C.ink}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>
        {title}
      </div>
    </AbsoluteFill>
  );
};

/** Slow, organic camera drift so a held shot never feels frozen. Wrap a scene in it. */
export const Drift: React.FC<{children: React.ReactNode; seed?: number; zoom?: [number, number]; dur?: number}> = ({children, seed = 1, zoom = [1, 1.04], dur = 150}) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [0, dur], zoom, clamp);
  const dx = Math.sin(frame / 90 + prand(seed) * 6) * 6;
  const dy = Math.cos(frame / 110 + prand(seed + 1) * 6) * 4;
  return <AbsoluteFill style={{transform: `translate(${dx}px, ${dy}px) scale(${z})`}}>{children}</AbsoluteFill>;
};
