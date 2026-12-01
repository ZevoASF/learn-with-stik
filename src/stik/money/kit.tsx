import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {clamp, prand} from '../../engine/util';
import {C, F, PEN} from '../theme';
import {boilStep, roughCircle, roughRect} from '../rough';
import {Stik} from '../Stik';
import {Layer} from '../kit';
import {PoseKey} from '../poses';
import {talkAt} from './data';

/** Content lives above y≈880; captions own the 900–1060 band. */
export const FLOOR = 870;

// ---------------- the Money Board ----------------
export type WayIcon = 'clock' | 'star' | 'laptop' | 'bike' | 'team' | 'box' | 'copy' | 'bank' | 'pie' | 'chart' | 'key' | 'lever';
export const WAYS: {name: string; short: string; color: string; icon: WayIcon}[] = [
  {name: 'A Job', short: 'Job', color: '#FF9B6A', icon: 'clock'},
  {name: 'Paid More Per Hour', short: 'Skills', color: '#FFC85C', icon: 'star'},
  {name: 'Freelancing', short: 'Freelance', color: '#FF8FB8', icon: 'laptop'},
  {name: 'Flipping', short: 'Flipping', color: '#8FD6F0', icon: 'bike'},
  {name: 'Service Business', short: 'Service biz', color: '#9AE0B4', icon: 'team'},
  {name: 'Selling Products', short: 'Products', color: '#C3A6F5', icon: 'box'},
  {name: 'Digital Products', short: 'Digital', color: '#8BB6FF', icon: 'copy'},
  {name: 'Interest', short: 'Interest', color: '#7FD6A4', icon: 'bank'},
  {name: 'Dividends', short: 'Dividends', color: '#F7D35A', icon: 'pie'},
  {name: 'Capital Gains', short: 'Capital gains', color: '#9FE3E0', icon: 'chart'},
  {name: 'Rent', short: 'Rent', color: '#F2A65A', icon: 'key'},
  {name: 'The Multiplier', short: '???', color: '#FFE36E', icon: 'lever'},
];
export const ROWS = [
  {label: 'SELL YOUR TIME', ways: [0, 1, 2], color: '#FFE2D2'},
  {label: 'SELL THINGS', ways: [3, 4, 5, 6], color: '#DDF1FB'},
  {label: 'OWN THINGS', ways: [7, 8, 9, 10], color: '#DFF5E6'},
];

export const WayGlyph: React.FC<{icon: WayIcon}> = ({icon}) => {
  const s = {stroke: C.ink, strokeWidth: 6, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  switch (icon) {
    case 'clock': return (<g><circle cx={50} cy={52} r={32} {...s} fill={C.white} /><path d="M50 32 V52 L64 60" {...s} /></g>);
    case 'star': return <path d="M50 14 L60 38 L86 40 L66 57 L72 83 L50 69 L28 83 L34 57 L14 40 L40 38 Z" {...s} fill={C.white} />;
    case 'laptop': return (<g><rect x={22} y={24} width={56} height={38} rx={5} {...s} fill={C.white} /><path d="M12 72 H88 L80 62 H20 Z" {...s} fill={C.white} /></g>);
    case 'bike': return (<g><circle cx={28} cy={64} r={15} {...s} /><circle cx={72} cy={64} r={15} {...s} /><path d="M28 64 L44 38 H62 L72 64 M44 38 L56 64 H28 M58 30 H68" {...s} /></g>);
    case 'team': return (<g>{[26, 50, 74].map((x, i) => <g key={i}><circle cx={x} cy={36} r={9} {...s} fill={C.white} /><path d={`M${x} 46 V68 M${x - 10} 82 L${x} 68 L${x + 10} 82 M${x - 11} 54 H${x + 11}`} {...s} /></g>)}</g>);
    case 'box': return (<g><path d="M18 38 L50 24 L82 38 V70 L50 84 L18 70 Z" {...s} fill={C.white} /><path d="M18 38 L50 52 L82 38 M50 52 V84" {...s} /></g>);
    case 'copy': return (<g><rect x={30} y={18} width={44} height={54} rx={5} {...s} fill={C.white} /><rect x={20} y={28} width={44} height={54} rx={5} {...s} fill={C.white} /><path d="M30 44 H54 M30 54 H50 M30 64 H54" {...s} strokeWidth={4} /></g>);
    case 'bank': return (<g><path d="M14 40 L50 20 L86 40 Z" {...s} fill={C.white} /><path d="M22 44 V72 M40 44 V72 M60 44 V72 M78 44 V72 M14 78 H86" {...s} /></g>);
    case 'pie': return (<g><circle cx={50} cy={50} r={32} {...s} fill={C.white} /><path d="M50 50 L50 18 A32 32 0 0 1 80 60 Z" {...s} fill={C.gold} /></g>);
    case 'chart': return (<g><path d="M16 80 H86 M16 80 V18" {...s} /><path d="M22 70 L40 52 L52 60 L80 28" {...s} stroke={C.money} strokeWidth={7} /><path d="M68 28 H80 V40" {...s} stroke={C.money} strokeWidth={7} /></g>);
    case 'key': return (<g><circle cx={34} cy={40} r={16} {...s} fill={C.white} /><path d="M46 50 L82 80 M70 70 L62 78 M78 76 L72 82" {...s} /></g>);
    case 'lever': return <text x={50} y={74} textAnchor="middle" fontFamily={F.title} fontSize={64} fill={C.ink}>?</text>;
  }
};

export const WayBadge: React.FC<{i: number; r?: number; done?: boolean; reveal?: boolean}> = ({i, r = 70, done, reveal}) => {
  const st = boilStep(useCurrentFrame());
  const w = WAYS[i];
  const icon: WayIcon = i === 11 && !reveal ? 'lever' : w.icon;
  return (
    <g>
      <path d={roughCircle(0, 0, r, 600 + i * 11, st, 2)} fill={w.color} stroke={C.ink} strokeWidth={PEN} />
      {i === 11 && reveal ? (
        <g transform={`scale(${r / 70})`}><path d="M-46 22 L46 -18" stroke={C.ink} strokeWidth={10} strokeLinecap="round" /><path d="M-8 30 L4 6 L16 30 Z" fill={C.ink} /><circle cx={40} cy={-34} r={14} fill={C.gold} stroke={C.ink} strokeWidth={5} /></g>
      ) : (
        <g transform={`translate(${-r * 0.62} ${-r * 0.62}) scale(${(r * 1.24) / 100})`}><WayGlyph icon={icon} /></g>
      )}
      {done ? (
        <g>
          <circle cx={r * 0.72} cy={-r * 0.72} r={r * 0.34} fill={C.money} stroke={C.ink} strokeWidth={5} />
          <path d={`M${r * 0.57} ${-r * 0.72} L${r * 0.68} ${-r * 0.6} L${r * 0.88} ${-r * 0.86}`} stroke={C.white} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : null}
    </g>
  );
};

const ROW_Y = [215, 455, 695];
export const boardPos = (i: number): [number, number] => {
  if (i === 11) return [1690, 455];
  const r = ROWS.findIndex((row) => row.ways.includes(i));
  const k = ROWS[r].ways.indexOf(i);
  return [470 + k * 260 + (ROWS[r].ways.length === 3 ? 130 : 0), ROW_Y[r]];
};

/**
 * The Money Board. done: ways finished; focus: a way that pulses; zoomTo: the camera dives into a badge at `zoomAt`;
 * rowsFrom: frame each row label pops; reveal12: the multiplier is uncovered.
 */
export const Board: React.FC<{done?: number; focus?: number; zoomTo?: number; zoomAt?: number; popAt?: number; rowHi?: number; reveal12?: boolean; climb?: number}> = ({done = 0, focus, zoomTo, zoomAt = 0, popAt = 0, rowHi, reveal12, climb}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  let camS = 1, fx = 960, fy = 455;
  if (zoomTo !== undefined) {
    const t = interpolate(frame, [zoomAt, zoomAt + 14], [0, 1], {...clamp, easing: Easing.bezier(0.7, 0, 0.84, 0)});
    const [px, py] = boardPos(zoomTo);
    camS = 1 + t * 8; fx = 960 + (px - 960) * Math.min(1, t * 1.6); fy = 455 + (py - 455) * Math.min(1, t * 1.6);
  }
  const st = boilStep(frame);
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(960 455) scale(${camS}) translate(${-fx} ${-fy})`}>
          <text x={960} y={82} textAnchor="middle" fontFamily={F.title} fontSize={84} fill={C.ink} stroke={C.white} strokeWidth={0}>THE MONEY BOARD</text>
          {ROWS.map((row, r) => {
            const s = spring({frame: frame - popAt - r * 5, fps, config: {damping: 14, stiffness: 160}});
            const hi = rowHi === r;
            return (
              <g key={r} opacity={rowHi !== undefined && !hi ? 0.45 : 1}>
                <path d={roughRect(70, ROW_Y[r] - 105, 1430, 210, 700 + r, st, 3)} fill={row.color} stroke={C.ink} strokeWidth={hi ? 9 : 5} transform={`translate(0 ${(1 - s) * 40})`} opacity={s} />
                <text x={110} y={ROW_Y[r] + 14} fontFamily={F.title} fontSize={40} fill={C.ink} opacity={s}>{row.label}</text>
              </g>
            );
          })}
          {climb !== undefined ? (
            <g opacity={interpolate(frame, [climb, climb + 10], [0, 1], clamp)}>
              <path d={`M1530 ${ROW_Y[0]} C1600 ${ROW_Y[0]} 1600 ${ROW_Y[2]} 1530 ${ROW_Y[2]}`} stroke={C.scarf} strokeWidth={14} fill="none" strokeLinecap="round" strokeDasharray={`${interpolate(frame, [climb, climb + 40], [0, 600], clamp)} 600`} />
            </g>
          ) : null}
          {WAYS.map((w, i) => {
            const [x, y] = boardPos(i);
            const s = spring({frame: frame - popAt - 6 - i * 2, fps, config: {damping: 11, stiffness: 170}});
            const pulse = focus === i ? 1 + Math.sin(frame / 4) * 0.06 + 0.08 : 1;
            const big = i === 11 ? 1.45 : 1;
            return (
              <g key={i} transform={`translate(${x} ${y}) scale(${s * pulse * big})`} opacity={focus !== undefined && focus !== i ? 0.75 : 1}>
                <WayBadge i={i} done={i < done} reveal={reveal12} />
                <text x={0} y={i === 11 ? -84 : -78} textAnchor="middle" fontFamily={F.title} fontSize={30} fill={C.ink}>{i + 1}</text>
                <text x={0} y={102} textAnchor="middle" fontFamily={F.hand} fontSize={i === 11 ? 30 : 36} fill={C.ink}>{i === 11 && !reveal12 ? '???' : w.short}</text>
              </g>
            );
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------- header while inside a way ----------------
export const WayHeader: React.FC<{i: number}> = ({i}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 13, stiffness: 160}});
  return (
    <>
      <div style={{position: 'absolute', left: 50, top: 36, transform: `translateY(${(1 - s) * -160}px)`, display: 'flex', alignItems: 'center', gap: 14, background: C.white, border: `7px solid ${C.ink}`, borderRadius: 40, padding: '6px 28px 6px 10px', width: 'fit-content', whiteSpace: 'nowrap'}}>
        <div style={{background: WAYS[i].color, border: `5px solid ${C.ink}`, borderRadius: 30, padding: '2px 16px', fontFamily: F.title, fontSize: 36, color: C.ink}}>WAY {i + 1}/12</div>
        <div style={{fontFamily: F.title, fontSize: 38, color: C.ink}}>{i === 11 ? 'THE MULTIPLIER' : WAYS[i].name.toUpperCase()}</div>
      </div>
      <svg width={160} height={160} viewBox="-80 -80 160 160" style={{position: 'absolute', right: 34, top: 18, transform: `scale(${s})`}}><WayBadge i={i} r={58} reveal /></svg>
    </>
  );
};

// ---------------- a calculation card that fills in with the voice ----------------
export type CalcRow = {l: string; r: string; at: number; tone?: 'plus' | 'minus' | 'total' | 'plain'};
export const CalcCard: React.FC<{rows: CalcRow[]; x?: number; y?: number; w?: number; title?: string; rot?: number}> = ({rows, x = 1000, y = 150, w = 780, title, rot = 1.5}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 14, stiffness: 140}});
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, transform: `translateY(${(1 - s) * 600}px) rotate(${rot}deg)`, background: C.white, border: `${PEN}px solid ${C.ink}`, borderRadius: 18, padding: '24px 38px 18px', boxShadow: `14px 14px 0 ${C.ink}`}}>
      {title ? <div style={{fontFamily: F.title, fontSize: 44, color: C.ink, marginBottom: 6}}>{title}</div> : null}
      {rows.map((r, i) => {
        const p = spring({frame: frame - r.at, fps, config: {damping: 12, stiffness: 200}});
        if (frame < r.at) return <div key={i} style={{height: r.tone === 'total' ? 92 : 64}} />;
        const color = r.tone === 'plus' ? C.money : r.tone === 'minus' ? C.loss : C.ink;
        return (
          <div key={i} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 30, padding: '8px 0', borderTop: r.tone === 'total' ? `6px solid ${C.ink}` : `3px dashed ${C.grid}`, transform: `translateX(${(1 - p) * 60}px)`, opacity: Math.min(1, p * 1.4), whiteSpace: 'nowrap'}}>
            <span style={{fontFamily: F.hand, fontSize: r.tone === 'total' ? 48 : 44, color: C.inkSoft}}>{r.l}</span>
            <span style={{fontFamily: F.title, fontSize: r.tone === 'total' ? 72 : 52, color, WebkitTextStroke: r.tone === 'total' ? `4px ${C.ink}` : undefined, paintOrder: 'stroke fill'}}>{r.r}</span>
          </div>
        );
      })}
    </div>
  );
};

// ---------------- VOX plate (generated collage) with a slow push and labels ----------------
export const VoxPlate: React.FC<{src: string; children?: React.ReactNode; dur: number; dir?: 1 | -1}> = ({src, children, dur, dir = 1}) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [0, dur], [1.04, 1.16], clamp);
  const x = interpolate(frame, [0, dur], [0, -50 * dir], clamp);
  return (
    <AbsoluteFill style={{background: '#E9DFC8', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${z}) translateX(${x}px)`}}>
        <Img src={staticFile(src)} style={{width: 1920, height: 1080, objectFit: 'cover'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 58%, rgba(40,25,10,0.32) 100%)'}} />
      {children}
    </AbsoluteFill>
  );
};

/** Torn-paper label that slams onto a plate. */
export const Tag: React.FC<{text: string; at: number; x: number; y: number; bg?: string; size?: number; rot?: number; color?: string}> = ({text, at, x, y, bg = '#F3EBDA', size = 58, rot = -2, color = C.ink}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < at) return null;
  const s = spring({frame: frame - at, fps, config: {damping: 10, stiffness: 230}});
  return <div style={{position: 'absolute', left: x, top: y, transform: `scale(${1.35 - 0.35 * s}) rotate(${rot}deg)`, opacity: Math.min(1, s * 2), background: bg, color, fontFamily: F.title, fontSize: size, padding: '10px 26px', border: `6px solid ${C.ink}`, whiteSpace: 'nowrap', boxShadow: `9px 9px 0 ${C.ink}`, transformOrigin: 'left center'}}>{text}</div>;
};

// ---------------- Money Meter ----------------
export const MoneyMeter: React.FC<{i: number; vals: [number, number, number]; labels: [string, string, string]; at: [number, number, number]; mistake: string; mistakeAt: number; fix?: string; fixAt?: number; from: number}> = ({i, vals, labels, at, mistake, mistakeAt, fix, fixAt, from}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const names = ['MONEY TO START', 'TIME TO FIRST $', 'CEILING'];
  const colors = [C.loss, C.sky, C.money];
  const ms = spring({frame: frame - mistakeAt, fps, config: {damping: 9, stiffness: 210}});
  const g = frame + from;
  return (
    <AbsoluteFill style={{background: '#FFF7E3'}}>
      <div style={{position: 'absolute', left: 90, top: 150, fontFamily: F.title, fontSize: 70, color: C.ink}}>MONEY METER</div>
      <div style={{position: 'absolute', left: 92, top: 228, fontFamily: F.hand, fontSize: 34, color: C.inkSoft}}>{WAYS[i].name} · Stik's rating (an opinion, not a statistic)</div>
      {names.map((n, k) => {
        const p = interpolate(frame, [at[k], at[k] + 18], [0, vals[k] / 5], {...clamp, easing: Easing.out(Easing.back(1.6))});
        return (
          <div key={k} style={{position: 'absolute', left: 90, top: 300 + k * 140, width: 1000}}>
            <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: F.title, fontSize: 38, color: C.ink}}><span>{n}</span><span style={{fontFamily: F.hand, fontSize: 40, opacity: frame >= at[k] ? 1 : 0}}>{labels[k]}</span></div>
            <div style={{marginTop: 8, height: 50, borderRadius: 25, border: `6px solid ${C.ink}`, background: C.white, overflow: 'hidden'}}>
              <div style={{width: `${Math.max(0, p) * 100}%`, height: '100%', background: colors[k], borderRight: p > 0.02 ? `6px solid ${C.ink}` : undefined}} />
            </div>
          </div>
        );
      })}
      {frame >= mistakeAt ? (
        <div style={{position: 'absolute', left: 1150, top: 250, width: 680, transform: `rotate(${3 - 1 * ms}deg) scale(${1.3 - 0.3 * ms})`, opacity: Math.min(1, ms * 2), background: C.white, border: `${PEN}px solid ${C.ink}`, borderRadius: 16, padding: '22px 30px', boxShadow: `12px 12px 0 ${C.loss}`}}>
          <div style={{fontFamily: F.title, fontSize: 46, color: C.loss}}>CLASSIC MISTAKE</div>
          <div style={{fontFamily: F.hand, fontSize: 46, color: C.ink, lineHeight: 1.15, marginTop: 8}}>{mistake}</div>
          {fix && fixAt !== undefined && frame >= fixAt ? <div style={{fontFamily: F.title, fontSize: 40, color: C.money, marginTop: 14}}>→ {fix}</div> : null}
        </div>
      ) : null}
      <Layer><Stik x={1500} y={FLOOR - 10} scale={0.95} hat="visor" talk={talkAt(g)} eyes={frame >= mistakeAt ? 'wide' : 'open'} mouth="smile" keys={[{f: 0, pose: 'present'}, {f: mistakeAt, pose: 'stop', dur: 8}, ...(fixAt ? [{f: fixAt, pose: 'pointUp' as const, dur: 8}] : [])]} /></Layer>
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
        return <div key={k} style={{position: 'absolute', left: 1060, top: 220 + k * 150, transform: `translate(-50%, 0) scale(${s})`, fontFamily: F.title, fontSize: l.size ?? 100, color: l.color ?? C.white, whiteSpace: 'nowrap'}}>{l.t}</div>;
      })}
      <Layer><circle cx={210} cy={720} r={200} fill={C.paper} stroke={C.scarf} strokeWidth={10} /><Stik x={210} y={850} scale={0.72} hat="visor" talk={talkAt(g)} keys={[{f: 0, pose: 'explain'}, {f: lines[lines.length - 1]?.at ?? 0, pose: 'hype', dur: 8}]} /></Layer>
    </AbsoluteFill>
  );
};

// ---------------- crowds of tiny stickmen (scale visualisation) ----------------
export const Crowd: React.FC<{n: number; x: number; y: number; w: number; h: number; start: number; color?: string; per?: number}> = ({n, x, y, w, h, start, color = C.ink, per = 1}) => {
  const frame = useCurrentFrame();
  const cols = Math.ceil(Math.sqrt((n * w) / h));
  const rows = Math.ceil(n / cols);
  const cw = w / cols, ch = h / rows;
  const shown = Math.min(n, Math.floor(Math.max(0, frame - start) * per * 6));
  return (
    <g>
      {Array.from({length: shown}).map((_, i) => {
        const cx = x + (i % cols) * cw + cw / 2, cy = y + Math.floor(i / cols) * ch + ch / 2;
        const sc = Math.min(cw, ch) / 40;
        const bob = Math.sin((frame + i * 7) / 6) * 0.8;
        return (
          <g key={i} transform={`translate(${cx} ${cy + bob}) scale(${sc})`} stroke={color} strokeWidth={3} strokeLinecap="round" fill="none">
            <circle cx={0} cy={-11} r={5} fill={C.white} />
            <path d="M0 -6 V6 M-6 0 H6 M0 6 L-5 15 M0 6 L5 15" />
          </g>
        );
      })}
    </g>
  );
};

/** Gentle deterministic wobble for hand-placed objects. */
export const wob = (frame: number, seed: number, amp = 2) => Math.sin(frame / 11 + prand(seed) * 6) * amp;

export const keysIdle: PoseKey[] = [{f: 0, pose: 'idle'}];
