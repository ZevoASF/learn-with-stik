import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {clamp} from '../engine/util';
import {C, F, PEN} from './theme';
import {boilStep, roughCircle} from './rough';

/** The 12 traps of S1E1. The menu is the episode's progress bar: it opens the video and comes back between traps. */
export const TRAPS: {name: string; color: string; icon: IconName}[] = [
  {name: 'Minimum Payment', color: '#FF8A5B', icon: 'card'},
  {name: 'Subscriptions', color: '#7EC8F2', icon: 'phone'},
  {name: 'Buy Now, Pay Later', color: '#F7C948', icon: 'split'},
  {name: 'Lifestyle Creep', color: '#B79CF2', icon: 'stairs'},
  {name: 'The Car Loan', color: '#7FD6A4', icon: 'car'},
  {name: 'Fake Sales', color: '#FF9FC2', icon: 'tag'},
  {name: 'Keeping Up', color: '#9FE3E0', icon: 'heart'},
  {name: 'Betting Apps', color: '#F2A65A', icon: 'dice'},
  {name: '"Guaranteed" Returns', color: '#C3E07A', icon: 'rocket'},
  {name: 'Hidden Fees', color: '#8FD18A', icon: 'goblin'},
  {name: 'Payday Loans', color: '#9DB4F5', icon: 'fin'},
  {name: '???', color: '#E9E3D6', icon: 'mystery'},
];

export type IconName = 'card' | 'phone' | 'split' | 'stairs' | 'car' | 'tag' | 'heart' | 'dice' | 'rocket' | 'goblin' | 'fin' | 'mystery';

/** Simple glyph in a 100x100 box, ink lines. */
export const Glyph: React.FC<{name: IconName}> = ({name}) => {
  const s = {stroke: C.ink, strokeWidth: 6, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  switch (name) {
    case 'card': return (<g><rect x={14} y={28} width={72} height={46} rx={7} {...s} fill={C.white} /><path d="M14 40 H86" {...s} strokeWidth={9} /><rect x={22} y={52} width={14} height={10} rx={2} fill={C.gold} stroke={C.ink} strokeWidth={4} /></g>);
    case 'phone': return (<g><rect x={30} y={14} width={40} height={72} rx={8} {...s} fill={C.white} /><path d="M44 76 H56" {...s} /><circle cx={50} cy={42} r={9} fill={C.loss} stroke={C.ink} strokeWidth={4} /></g>);
    case 'split': return (<g><circle cx={50} cy={50} r={34} {...s} fill={C.white} /><path d="M50 16 V84 M16 50 H84" {...s} /><path d="M50 50 L50 16 A34 34 0 0 1 84 50 Z" fill={C.money} stroke={C.ink} strokeWidth={6} /></g>);
    case 'stairs': return (<g><path d="M14 84 H34 V66 H52 V48 H70 V30 H88" {...s} /><path d="M70 18 L88 18 L88 36" {...s} /></g>);
    case 'car': return (<g><path d="M12 64 L20 44 L36 34 H64 L78 46 L90 52 V66 H12 Z" {...s} fill={C.white} /><circle cx={30} cy={68} r={9} fill={C.ink} /><circle cx={72} cy={68} r={9} fill={C.ink} /></g>);
    case 'tag': return (<g><path d="M18 22 H52 L86 56 L56 86 L18 48 Z" {...s} fill={C.white} /><circle cx={34} cy={38} r={6} {...s} /><path d="M48 66 L66 48" {...s} /></g>);
    case 'heart': return <path d="M50 82 C20 60 14 42 26 30 C36 20 48 26 50 36 C52 26 64 20 74 30 C86 42 80 60 50 82 Z" {...s} fill={C.loss} />;
    case 'dice': return (<g><rect x={20} y={20} width={60} height={60} rx={10} {...s} fill={C.white} />{[[36, 36], [64, 64], [50, 50], [64, 36], [36, 64]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5} fill={C.ink} />)}</g>);
    case 'rocket': return (<g><path d="M50 12 C66 26 68 50 62 70 H38 C32 50 34 26 50 12 Z" {...s} fill={C.white} /><circle cx={50} cy={40} r={7} {...s} /><path d="M40 72 L34 88 M60 72 L66 88 M50 72 V90" stroke={C.scarf} strokeWidth={6} strokeLinecap="round" /></g>);
    case 'goblin': return (<g><path d="M18 34 L32 44 M82 34 L68 44" {...s} /><circle cx={50} cy={52} r={28} {...s} fill={C.money} /><circle cx={40} cy={48} r={4} fill={C.ink} /><circle cx={60} cy={48} r={4} fill={C.ink} /><path d="M38 64 Q50 72 62 64" {...s} /></g>);
    case 'fin': return (<g><path d="M10 74 Q30 66 50 74 T90 74" {...s} /><path d="M34 70 C40 46 54 26 72 18 C64 36 64 54 68 70 Z" {...s} fill="#8FA3B8" /></g>);
    case 'mystery': return <text x={50} y={74} textAnchor="middle" fontFamily={F.title} fontSize={64} fill={C.ink}>?</text>;
  }
};

/** Badge: rough circle in the trap colour with its glyph. */
export const TrapBadge: React.FC<{i: number; r?: number; done?: boolean}> = ({i, r = 74, done}) => {
  const st = boilStep(useCurrentFrame());
  const t = TRAPS[i];
  return (
    <g>
      <path d={roughCircle(0, 0, r, 300 + i * 7, st, 2)} fill={t.color} stroke={C.ink} strokeWidth={PEN} />
      <g transform={`translate(${-r * 0.62} ${-r * 0.62}) scale(${(r * 1.24) / 100})`}><Glyph name={t.icon} /></g>
      {done ? (
        <g>
          <circle cx={r * 0.7} cy={-r * 0.7} r={r * 0.36} fill={C.money} stroke={C.ink} strokeWidth={6} />
          <path d={`M${r * 0.55} ${-r * 0.7} L${r * 0.67} ${-r * 0.56} L${r * 0.88} ${-r * 0.86}`} stroke={C.white} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : null}
    </g>
  );
};

const COLS = 6;
export const cellPos = (i: number): [number, number] => [215 + (i % COLS) * 298, 360 + Math.floor(i / COLS) * 400];

/**
 * The grid of 12 traps. start: first badge pops; doneUpTo: traps already finished (checked);
 * pulse: index that wiggles; zoomAt/zoomIdx: camera dives into a badge.
 */
export const TrapMenu: React.FC<{start: number; done?: number; pulse?: {i: number; from: number}; zoom?: {i: number; at: number}; dim?: number}> = ({start, done = 0, pulse, zoom, dim}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  let camS = 1, fx = 960, fy = 540;
  if (zoom) {
    const t = interpolate(frame, [zoom.at, zoom.at + 16], [0, 1], {...clamp, easing: Easing.bezier(0.7, 0, 0.84, 0)});
    const [px, py] = cellPos(zoom.i);
    camS = 1 + t * 9;
    fx = 960 + (px - 960) * Math.min(1, t * 1.6);
    fy = 540 + (py - 540) * Math.min(1, t * 1.6);
  }
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      <g transform={`translate(960 540) scale(${camS}) translate(${-fx} ${-fy})`}>
        {TRAPS.map((t, i) => {
          const [x, y] = cellPos(i);
          const s = spring({frame: frame - start - i * 3, fps, config: {damping: 11, stiffness: 170}});
          const wig = pulse && pulse.i === i && frame >= pulse.from ? Math.sin((frame - pulse.from) / 2.2) * 8 * Math.max(0, 1 - (frame - pulse.from) / 60) + Math.sin(frame / 9) * 2 : 0;
          const faded = dim !== undefined && i !== dim ? 0.35 : 1;
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${wig}) scale(${s})`} opacity={faded}>
              <TrapBadge i={i} r={98} done={i < done} />
              <text x={0} y={152} textAnchor="middle" fontFamily={F.hand} fontSize={i === 8 ? 36 : 42} fill={C.ink}>{t.name}</text>
              <text x={-92} y={-80} textAnchor="middle" fontFamily={F.title} fontSize={34} fill={C.ink}>{i + 1}</text>
            </g>
          );
        })}
      </g>
    </svg>
  );
};
