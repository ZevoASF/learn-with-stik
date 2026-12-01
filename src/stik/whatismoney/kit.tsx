import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {clamp} from '../../engine/util';
import {C, F, PEN} from '../theme';
import {boilStep, roughCircle, roughRect} from '../rough';
import {Stik} from '../Stik';
import {Layer} from '../kit';
import {talkAt} from './data';

/** Content lives above y≈870; captions own the 900–1060 band. */
export const FLOOR = 870;

// ---------------- the Money Timeline: 12 exhibits in a museum ----------------
export type ExIcon = 'swap' | 'iou' | 'shell' | 'stone' | 'coin' | 'paper' | 'bank' | 'gold' | 'fiat' | 'broken' | 'phone' | 'keys';
export const EXHIBITS: {name: string; short: string; color: string; icon: ExIcon; when: string}[] = [
  {name: 'Barter', short: 'Barter', color: '#F2C48D', icon: 'swap', when: 'the myth'},
  {name: 'IOUs', short: 'IOUs', color: '#E6D3A3', icon: 'iou', when: '5,000+ yrs ago'},
  {name: 'Shells & Salt', short: 'Shells', color: '#FFB7A1', icon: 'shell', when: 'centuries'},
  {name: 'Stone Money', short: 'Stones', color: '#C9C2B2', icon: 'stone', when: 'Yap'},
  {name: 'Coins', short: 'Coins', color: '#FFD966', icon: 'coin', when: '2,600+ yrs ago'},
  {name: 'Paper Money', short: 'Paper', color: '#B9E4C9', icon: 'paper', when: '~1,000 yrs ago'},
  {name: 'Banks & Banknotes', short: 'Banks', color: '#A9C8FF', icon: 'bank', when: '1694'},
  {name: 'The Gold Standard', short: 'Gold', color: '#FFC93C', icon: 'gold', when: 'until 1971'},
  {name: 'Fiat Money', short: 'Fiat', color: '#9FE3C0', icon: 'fiat', when: 'today'},
  {name: 'When Trust Breaks', short: 'Trust breaks', color: '#FF9C9C', icon: 'broken', when: '1923 · 2008'},
  {name: 'Phones, Cards & Crypto', short: 'Digital', color: '#C3A6F5', icon: 'phone', when: '2007 · 2009'},
  {name: 'Bank Money', short: 'Bank money', color: '#FFE36E', icon: 'keys', when: 'right now'},
];
export const ROWS = [
  {label: 'THINGS', ex: [0, 1, 2, 3], color: '#FBE7CF'},
  {label: 'METAL & PAPER', ex: [4, 5, 6, 7], color: '#E2F1E6'},
  {label: 'TRUST', ex: [8, 9, 10, 11], color: '#E3EBFF'},
];

const S = {stroke: C.ink, strokeWidth: 6, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
export const ExGlyph: React.FC<{icon: ExIcon}> = ({icon}) => {
  switch (icon) {
    case 'swap': return (<g><path d="M18 36 H76 M64 24 L78 36 L64 48" {...S} /><path d="M82 66 H24 M36 54 L22 66 L36 78" {...S} /></g>);
    case 'iou': return (<g><rect x={20} y={16} width={60} height={70} rx={6} {...S} fill={C.white} /><path d="M32 36 H68 M32 50 H68 M32 64 H54" {...S} strokeWidth={4} /></g>);
    case 'shell': return (<g><path d="M50 14 C80 18 86 70 50 86 C14 70 20 18 50 14 Z" {...S} fill="#FFF3E6" /><path d="M50 22 V80 M40 34 C44 40 44 60 40 70 M60 34 C56 40 56 60 60 70" {...S} strokeWidth={4} /></g>);
    case 'stone': return (<g><circle cx={50} cy={50} r={36} {...S} fill="#E7E1D3" /><circle cx={50} cy={50} r={11} {...S} fill={C.paper} /></g>);
    case 'coin': return (<g><circle cx={50} cy={50} r={34} {...S} fill={C.gold} /><circle cx={50} cy={50} r={24} {...S} strokeWidth={4} /><path d="M42 44 C42 36 58 36 58 44 C58 52 42 50 42 58 C42 64 58 64 58 58" {...S} strokeWidth={4} /></g>);
    case 'paper': return (<g><rect x={12} y={28} width={76} height={44} rx={5} {...S} fill="#E8F6EC" /><circle cx={50} cy={50} r={11} {...S} strokeWidth={4} /><path d="M20 36 H28 M72 64 H80" {...S} strokeWidth={4} /></g>);
    case 'bank': return (<g><path d="M14 40 L50 20 L86 40 Z" {...S} fill={C.white} /><path d="M22 44 V72 M40 44 V72 M60 44 V72 M78 44 V72 M14 78 H86" {...S} /></g>);
    case 'gold': return (<g><path d="M16 72 L28 46 H72 L84 72 Z" {...S} fill={C.gold} /><path d="M30 46 L38 28 H62 L70 46" {...S} fill="#FFE08A" /></g>);
    case 'fiat': return (<g><rect x={12} y={28} width={76} height={44} rx={5} {...S} fill="#E8F6EC" /><path d="M36 50 L46 60 L66 38" {...S} stroke={C.money} strokeWidth={7} /></g>);
    case 'broken': return (<g><path d="M12 28 H48 L42 44 L52 56 L46 72 H12 Z" {...S} fill="#FFE3E3" /><path d="M58 28 H88 V72 H54 L60 56 L50 44 Z" {...S} fill="#FFE3E3" /></g>);
    case 'phone': return (<g><rect x={30} y={12} width={40} height={76} rx={8} {...S} fill={C.white} /><path d="M44 78 H56" {...S} /><path d="M40 30 H60 M40 42 H56 M40 54 H60" {...S} strokeWidth={4} stroke={C.sky} /></g>);
    case 'keys': return (<g><rect x={10} y={36} width={80} height={36} rx={6} {...S} fill={C.white} />{[0, 1, 2, 3, 4].map((k) => <rect key={k} x={16 + k * 15} y={42} width={11} height={10} rx={2} {...S} strokeWidth={3} />)}<path d="M26 62 H74" {...S} strokeWidth={4} /><path d="M50 30 V14 M42 20 L50 12 L58 20" {...S} stroke={C.money} /></g>);
  }
};

export const ExBadge: React.FC<{i: number; r?: number; done?: boolean; reveal?: boolean}> = ({i, r = 70, done, reveal}) => {
  const st = boilStep(useCurrentFrame());
  const e = EXHIBITS[i];
  const hidden = i === 11 && !reveal;
  return (
    <g>
      <path d={roughCircle(0, 0, r, 900 + i * 13, st, 2)} fill={hidden ? '#EDE6D6' : e.color} stroke={C.ink} strokeWidth={PEN} />
      {hidden ? <text x={0} y={r * 0.34} textAnchor="middle" fontFamily={F.title} fontSize={r * 0.95} fill={C.ink}>?</text> : <g transform={`translate(${-r * 0.62} ${-r * 0.62}) scale(${(r * 1.24) / 100})`}><ExGlyph icon={e.icon} /></g>}
      {done ? (
        <g>
          <circle cx={r * 0.72} cy={-r * 0.72} r={r * 0.34} fill={C.money} stroke={C.ink} strokeWidth={5} />
          <path d={`M${r * 0.57} ${-r * 0.72} L${r * 0.68} ${-r * 0.6} L${r * 0.88} ${-r * 0.86}`} stroke={C.white} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : null}
    </g>
  );
};

const ROW_Y = [235, 470, 705];
export const boardPos = (i: number): [number, number] => {
  const r = Math.floor(i / 4), k = i % 4;
  return [640 + k * 330, ROW_Y[r]];
};

/**
 * The Money Timeline. done: exhibits finished; focus: one that pulses; zoomTo/zoomAt: the camera dives into a badge;
 * rowHi: highlight a row; reveal12: exhibit 12 is uncovered; arrowAt: the "time" arrow draws along the rows.
 */
export const Timeline: React.FC<{done?: number; focus?: number; zoomTo?: number; zoomAt?: number; popAt?: number; rowHi?: number; reveal12?: boolean; arrowAt?: number}> = ({done = 0, focus, zoomTo, zoomAt = 0, popAt = 0, rowHi, reveal12, arrowAt}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  let camS = 1, fx = 960, fy = 470;
  if (zoomTo !== undefined) {
    const t = interpolate(frame, [zoomAt, zoomAt + 14], [0, 1], {...clamp, easing: Easing.bezier(0.7, 0, 0.84, 0)});
    const [px, py] = boardPos(zoomTo);
    camS = 1 + t * 8; fx = 960 + (px - 960) * Math.min(1, t * 1.6); fy = 470 + (py - 470) * Math.min(1, t * 1.6);
  }
  const st = boilStep(frame);
  const arrow = arrowAt === undefined ? 1 : interpolate(frame, [arrowAt, arrowAt + 50], [0, 1], clamp);
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(960 470) scale(${camS}) translate(${-fx} ${-fy})`}>
          <text x={960} y={92} textAnchor="middle" fontFamily={F.title} fontSize={84} fill={C.ink}>THE MONEY TIMELINE</text>
          {ROWS.map((row, r) => {
            const s = spring({frame: frame - popAt - r * 5, fps, config: {damping: 14, stiffness: 160}});
            const hi = rowHi === r;
            return (
              <g key={r} opacity={rowHi !== undefined && !hi ? 0.45 : 1}>
                <path d={roughRect(70, ROW_Y[r] - 105, 1780, 210, 950 + r, st, 3)} fill={row.color} stroke={C.ink} strokeWidth={hi ? 9 : 5} transform={`translate(0 ${(1 - s) * 40})`} opacity={s} />
                <text x={110} y={ROW_Y[r] + 14} fontFamily={F.title} fontSize={row.label.length > 8 ? 34 : 44} fill={C.ink} opacity={s}>{row.label}</text>
              </g>
            );
          })}
          {/* time flows left to right, row after row */}
          <g opacity={0.9}>
            <path d={`M520 ${ROW_Y[0] + 92} H1820`} stroke={C.scarf} strokeWidth={8} strokeDasharray={`${arrow * 1300} 2000`} strokeLinecap="round" />
            <path d={`M520 ${ROW_Y[1] + 92} H1820`} stroke={C.scarf} strokeWidth={8} strokeDasharray={`${Math.max(0, arrow * 3 - 1) * 650} 2000`} strokeLinecap="round" />
            <path d={`M520 ${ROW_Y[2] + 92} H1820`} stroke={C.scarf} strokeWidth={8} strokeDasharray={`${Math.max(0, arrow * 3 - 2) * 1300} 2000`} strokeLinecap="round" />
            {arrow >= 1 ? <path d={`M1800 ${ROW_Y[2] + 80} L1824 ${ROW_Y[2] + 92} L1800 ${ROW_Y[2] + 104}`} stroke={C.scarf} strokeWidth={8} fill="none" strokeLinecap="round" /> : null}
          </g>
          {EXHIBITS.map((e, i) => {
            const [x, y] = boardPos(i);
            const s = spring({frame: frame - popAt - 6 - i * 2, fps, config: {damping: 11, stiffness: 170}});
            const pulse = focus === i ? 1 + Math.sin(frame / 4) * 0.06 + 0.08 : 1;
            return (
              <g key={i} transform={`translate(${x} ${y}) scale(${s * pulse})`} opacity={focus !== undefined && focus !== i ? 0.75 : 1}>
                <ExBadge i={i} done={i < done} reveal={reveal12} />
                <text x={-95} y={-52} textAnchor="middle" fontFamily={F.title} fontSize={32} fill={C.ink}>{i + 1}</text>
                <text x={0} y={100} textAnchor="middle" fontFamily={F.hand} fontSize={36} fill={C.ink}>{i === 11 && !reveal12 ? '???' : e.short}</text>
              </g>
            );
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------- header while inside an exhibit ----------------
export const ExHeader: React.FC<{i: number}> = ({i}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 13, stiffness: 160}});
  return (
    <>
      <div style={{position: 'absolute', left: 50, top: 36, transform: `translateY(${(1 - s) * -160}px)`, display: 'flex', alignItems: 'center', gap: 14, background: C.white, border: `7px solid ${C.ink}`, borderRadius: 40, padding: '6px 28px 6px 10px', width: 'fit-content', whiteSpace: 'nowrap'}}>
        <div style={{background: EXHIBITS[i].color, border: `5px solid ${C.ink}`, borderRadius: 30, padding: '2px 16px', fontFamily: F.title, fontSize: 36, color: C.ink}}>EXHIBIT {i + 1}/12</div>
        <div style={{fontFamily: F.title, fontSize: 38, color: C.ink}}>{EXHIBITS[i].name.toUpperCase()}</div>
      </div>
      <svg width={160} height={160} viewBox="-80 -80 160 160" style={{position: 'absolute', right: 34, top: 18, transform: `scale(${s})`}}><ExBadge i={i} r={58} reveal /></svg>
    </>
  );
};

// ---------------- The Money Test: the three jobs of money ----------------
export type Verdict = 'pass' | 'fail' | 'meh';
const VERDICT: Record<Verdict, {t: string; bg: string; fg: string}> = {
  pass: {t: '✔ PASS', bg: C.money, fg: C.white},
  fail: {t: '✘ FAIL', bg: C.loss, fg: C.white},
  meh: {t: '~ SO-SO', bg: C.gold, fg: C.ink},
};
export const MoneyTest: React.FC<{i: number; v: [Verdict, Verdict, Verdict]; notes: [string, string, string]; at: [number, number, number]; kind: 'CLASSIC MISTAKE' | 'THE MYTH' | 'THE LESSON' | 'THE CATCH'; text: string; textAt: number; fix?: string; fixAt?: number; from: number}> = ({i, v, notes, at, kind, text, textAt, fix, fixAt, from}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const jobs = ['TRADE', 'KEEP', 'COUNT'];
  const hints = ['easy to hand to someone?', 'holds its value?', 'can you price things in it?'];
  const ms = spring({frame: frame - textAt, fps, config: {damping: 9, stiffness: 210}});
  const g = frame + from;
  const red = kind === 'CLASSIC MISTAKE' || kind === 'THE MYTH';
  return (
    <AbsoluteFill style={{background: '#FFF7E3'}}>
      <div style={{position: 'absolute', left: 90, top: 150, fontFamily: F.title, fontSize: 70, color: C.ink}}>THE MONEY TEST</div>
      <div style={{position: 'absolute', left: 92, top: 228, fontFamily: F.hand, fontSize: 34, color: C.inkSoft}}>{EXHIBITS[i].name} · Stik's rating (an opinion, not a statistic)</div>
      {jobs.map((j, k) => {
        const on = frame >= at[k];
        const p = spring({frame: frame - at[k], fps, config: {damping: 9, stiffness: 220}});
        const vd = VERDICT[v[k]];
        return (
          <div key={k} style={{position: 'absolute', left: 90, top: 300 + k * 140, width: 980, height: 112, display: 'flex', alignItems: 'center', gap: 22, background: C.white, border: `6px solid ${C.ink}`, borderRadius: 18, padding: '0 22px'}}>
            <div style={{fontFamily: F.title, fontSize: 46, color: C.ink, width: 190}}>{j}</div>
            <div style={{flex: 1, fontFamily: F.hand, fontSize: on ? 40 : 34, color: on ? C.ink : C.inkSoft, lineHeight: 1.05}}>{on ? notes[k] : hints[k]}</div>
            {on ? <div style={{fontFamily: F.title, fontSize: 38, color: vd.fg, background: vd.bg, border: `5px solid ${C.ink}`, borderRadius: 12, padding: '4px 16px', whiteSpace: 'nowrap', transform: `rotate(-4deg) scale(${1.5 - 0.5 * p})`, opacity: Math.min(1, p * 2)}}>{vd.t}</div> : null}
          </div>
        );
      })}
      {frame >= textAt ? (
        <div style={{position: 'absolute', left: 1130, top: 190, width: 700, transform: `rotate(${3 - 1 * ms}deg) scale(${1.3 - 0.3 * ms})`, opacity: Math.min(1, ms * 2), background: C.white, border: `${PEN}px solid ${C.ink}`, borderRadius: 16, padding: '22px 30px', boxShadow: `12px 12px 0 ${red ? C.loss : C.money}`}}>
          <div style={{fontFamily: F.title, fontSize: 46, color: red ? C.loss : C.money}}>{kind}</div>
          <div style={{fontFamily: F.hand, fontSize: 42, color: C.ink, lineHeight: 1.1, marginTop: 6}}>{text}</div>
          {fix && fixAt !== undefined && frame >= fixAt ? <div style={{fontFamily: F.title, fontSize: 40, color: C.money, marginTop: 14}}>→ {fix}</div> : null}
        </div>
      ) : null}
      <Layer><Stik x={1560} y={FLOOR} scale={0.85} hat="visor" talk={talkAt(g)} eyes={frame >= textAt ? 'wide' : 'open'} mouth="smile" keys={[{f: 0, pose: 'present'}, {f: at[0], pose: 'point', dur: 8}, {f: textAt, pose: 'stop', dur: 8}, ...(fixAt ? [{f: fixAt, pose: 'pointUp' as const, dur: 8}] : [])]} /></Layer>
    </AbsoluteFill>
  );
};

// ---------------- twist line on ink ----------------
export const TwistLine: React.FC<{lines: {t: string; at: number; color?: string; size?: number}[]; from: number}> = ({lines, from}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const g = frame + from;
  return (
    <AbsoluteFill style={{background: C.ink}}>
      {lines.map((l, k) => {
        const s = spring({frame: frame - l.at, fps, config: {damping: 10, stiffness: 200}});
        if (frame < l.at) return null;
        return <div key={k} style={{position: 'absolute', left: 1060, top: 200 + k * 150, transform: `translate(-50%, 0) scale(${s})`, fontFamily: F.title, fontSize: l.size ?? 100, color: l.color ?? C.white, whiteSpace: 'nowrap'}}>{l.t}</div>;
      })}
      <Layer><circle cx={210} cy={720} r={200} fill={C.paper} stroke={C.scarf} strokeWidth={10} /><Stik x={210} y={850} scale={0.72} hat="visor" talk={talkAt(g)} keys={[{f: 0, pose: 'explain'}, {f: lines[lines.length - 1]?.at ?? 0, pose: 'hype', dur: 8}]} /></Layer>
    </AbsoluteFill>
  );
};

/** A rubber stamp (MYTH / TRUE / BUSTED) that slams onto the frame. */
export const Stamp: React.FC<{text: string; at: number; x: number; y: number; color?: string; size?: number; rot?: number}> = ({text, at, x, y, color = C.loss, size = 110, rot = -12}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < at) return null;
  const s = spring({frame: frame - at, fps, config: {damping: 9, stiffness: 260}});
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${2 - s})`, opacity: Math.min(1, s * 2), fontFamily: F.title, fontSize: size, color, border: `10px solid ${color}`, borderRadius: 18, padding: '4px 30px', whiteSpace: 'nowrap', background: 'rgba(255,255,255,0.85)'}}>{text}</div>;
};
