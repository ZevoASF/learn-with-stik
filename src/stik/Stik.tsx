import React from 'react';
import {useCurrentFrame} from 'remotion';
import {prand} from '../engine/util';
import {C, PEN} from './theme';
import {Pose, PoseKey, breathe, energize, poseAt} from './poses';
import {boilStep, roughCircle, roughLine} from './rough';

export type Eyes = 'open' | 'happy' | 'wide' | 'closed' | 'angry' | 'sad' | 'side';
export type Mouth = 'smile' | 'grin' | 'flat' | 'o' | 'frown' | 'smirk' | 'teeth';
export type Hat = 'none' | 'visor' | 'explorer' | 'crown' | 'grad';

export type StikProps = {
  x: number; // feet position on screen
  y: number;
  scale?: number;
  flip?: boolean; // face left
  pose?: Pose;
  keys?: PoseKey[]; // animated pose (overrides pose)
  eyes?: Eyes;
  mouth?: Mouth;
  talk?: number; // 0..1 mouth opening (from the voice envelope)
  hat?: Hat;
  hold?: React.ReactNode; // drawn at the right hand, in hand-local coordinates
  seed?: number;
  frameOffset?: number;
};

// skeleton lengths (px at scale 1); feet at y=0
const HIP_Y = -150, TORSO = 125, NECK = 64, HEAD_R = 62;
const UPPER_ARM = 84, FOREARM = 78, THIGH = 76, SHIN = 74;

const rad = (d: number) => (d * Math.PI) / 180;
const step = (x: number, y: number, ang: number, len: number): [number, number] => [x + Math.sin(rad(ang)) * len, y + Math.cos(rad(ang)) * len];

export const Stik: React.FC<StikProps> = ({x, y, scale = 1, flip = false, pose, keys, eyes = 'open', mouth = 'smile', talk = 0, hat = 'none', hold, seed = 1, frameOffset = 0}) => {
  const frame = useCurrentFrame() + frameOffset;
  const raw = keys ? poseAt(frame, keys) : (pose ?? poseAt(0, []));
  const p = energize(breathe(raw, frame, seed), talk, frame);
  const st = boilStep(frame);

  // skeleton
  const hip: [number, number] = [0, HIP_Y + p.dy];
  const neck = step(hip[0], hip[1], 180 + p.lean, TORSO);
  const shoulder = step(hip[0], hip[1], 180 + p.lean, TORSO - 24);
  const headC = step(neck[0], neck[1], 180 + p.lean + p.head, NECK);
  const elL = step(shoulder[0], shoulder[1], p.aL, UPPER_ARM);
  const haL = step(elL[0], elL[1], p.aL + p.eL, FOREARM);
  const elR = step(shoulder[0], shoulder[1], p.aR, UPPER_ARM);
  const haR = step(elR[0], elR[1], p.aR + p.eR, FOREARM);
  // two hip sockets so the legs never start from one point (no scissor look)
  const hipL: [number, number] = [hip[0] - 9, hip[1]];
  const hipR: [number, number] = [hip[0] + 9, hip[1]];
  const knL = step(hipL[0], hipL[1], Math.min(p.lL, -2), THIGH);
  let ftL = step(knL[0], knL[1], Math.min(p.lL, -2) + p.kL, SHIN);
  const knR = step(hipR[0], hipR[1], Math.max(p.lR, 2), THIGH);
  let ftR = step(knR[0], knR[1], Math.max(p.lR, 2) + p.kR, SHIN);
  // safety: feet always at least 44 px apart, left foot left of the right one
  const gapFeet = ftR[0] - ftL[0];
  if (gapFeet < 44) {
    const push = (44 - gapFeet) / 2;
    ftL = [ftL[0] - push, ftL[1]];
    ftR = [ftR[0] + push, ftR[1]];
  }

  const line = (a: [number, number], b: [number, number], s: number) => roughLine(a[0], a[1], b[0], b[1], seed * 100 + s, st, 2.2);

  // blink: closed for 4 frames roughly every 3–4 s
  const period = 105 + Math.floor(prand(seed) * 30);
  const blinking = eyes !== 'closed' && (frame + 40) % period < 4;
  const e: Eyes = blinking ? 'closed' : eyes;

  // scarf tail flutter
  const flutter = (k: number) => Math.sin(frame / 7 + k * 1.3) * (4 + k * 3);
  const tailBase: [number, number] = [neck[0] + 14, neck[1] + 4];
  const tail = [0, 1, 2].map((k) => [tailBase[0] + 6 + k * 5 + flutter(k) * 0.7, tailBase[1] + 14 + k * 17] as [number, number]);
  const tailD = `M${tailBase[0]} ${tailBase[1]} ` + tail.map((q) => `L${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' ');

  const limb = {stroke: C.ink, strokeWidth: PEN, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none'};
  const headRot = p.lean + p.head;

  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      {/* contact shadow */}
      <ellipse cx={0} cy={4} rx={70 - Math.min(30, -p.dy * 0.8)} ry={9} fill={C.ink} opacity={0.12} />
      {/* back arm + legs */}
      <path d={line(hipL, knL, 1) + ' ' + line(knL, ftL, 2)} {...limb} />
      <path d={line(hipR, knR, 3) + ' ' + line(knR, ftR, 4)} {...limb} />
      <path d={line(ftL, [ftL[0] - 18, ftL[1] + 1], 5)} {...limb} />
      <path d={line(ftR, [ftR[0] + 18, ftR[1] + 1], 6)} {...limb} />
      <path d={`M${hipL[0]} ${hipL[1]} L${hipR[0]} ${hipR[1]}`} {...limb} />
      {/* scarf tail sits behind the torso and the arms */}
      <path d={tailD} stroke={C.ink} strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={tailD} stroke={C.scarf} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {/* torso */}
      <path d={line(hip, neck, 7)} {...limb} />
      {/* arms */}
      <path d={line(shoulder, elL, 8) + ' ' + line(elL, haL, 9)} {...limb} />
      <path d={line(shoulder, elR, 10) + ' ' + line(elR, haR, 11)} {...limb} />
      <circle cx={haL[0]} cy={haL[1]} r={8} fill={C.ink} />
      <circle cx={haR[0]} cy={haR[1]} r={8} fill={C.ink} />
      {hold ? <g transform={`translate(${haR[0]} ${haR[1]}) scale(${flip ? -1 : 1} 1)`}>{hold}</g> : null}
      {/* scarf: tail, then the wrap */}
      <path d={`M${neck[0] - 26} ${neck[1] - 4} Q${neck[0]} ${neck[1] + 12} ${neck[0] + 26} ${neck[1] - 4}`} stroke={C.ink} strokeWidth={30} strokeLinecap="round" fill="none" />
      <path d={`M${neck[0] - 26} ${neck[1] - 4} Q${neck[0]} ${neck[1] + 12} ${neck[0] + 26} ${neck[1] - 4}`} stroke={C.scarf} strokeWidth={19} strokeLinecap="round" fill="none" />
      {/* head */}
      <g transform={`translate(${headC[0]} ${headC[1]}) rotate(${headRot})`}>
        <path d={roughCircle(0, 0, HEAD_R, seed * 100 + 20, st, 1.8)} fill={C.white} stroke={C.ink} strokeWidth={PEN} />
        <Face eyes={e} mouth={mouth} talk={talk} lx={p.lookX} ly={p.lookY} frame={frame} />
        <HatShape hat={hat} />
      </g>
    </g>
  );
};

const Face: React.FC<{eyes: Eyes; mouth: Mouth; talk: number; lx: number; ly: number; frame: number}> = ({eyes, mouth, talk, lx, ly}) => {
  const ox = lx * 14, oy = ly * 10;
  const ex = 22;
  const ink = {stroke: C.ink, strokeWidth: 6, strokeLinecap: 'round' as const, fill: 'none'};
  const eye = (sx: number) => {
    const cx = sx * ex + ox, cy = -8 + oy;
    switch (eyes) {
      case 'closed': return <path d={`M${cx - 9} ${cy} Q${cx} ${cy + 5} ${cx + 9} ${cy}`} {...ink} />;
      case 'happy': return <path d={`M${cx - 10} ${cy + 3} Q${cx} ${cy - 10} ${cx + 10} ${cy + 3}`} {...ink} />;
      case 'wide': return (<g><circle cx={cx} cy={cy} r={13} fill={C.white} stroke={C.ink} strokeWidth={5} /><circle cx={cx + lx * 3} cy={cy + ly * 3} r={5} fill={C.ink} /></g>);
      case 'side': return <ellipse cx={cx + 4} cy={cy} rx={6} ry={8} fill={C.ink} />;
      default: return <ellipse cx={cx} cy={cy} rx={6.5} ry={9.5} fill={C.ink} />;
    }
  };
  const brow = (sx: number) => {
    const cx = sx * ex + ox, cy = -30 + oy;
    if (eyes === 'angry') return <path d={`M${cx - 10 * sx} ${cy - 6} L${cx + 10 * sx} ${cy + 4}`} {...ink} />;
    if (eyes === 'sad') return <path d={`M${cx - 10 * sx} ${cy + 4} L${cx + 10 * sx} ${cy - 5}`} {...ink} />;
    if (eyes === 'wide') return <path d={`M${cx - 10} ${cy - 8} Q${cx} ${cy - 14} ${cx + 10} ${cy - 8}`} {...ink} />;
    if (talk > 0.05 && (eyes === 'open' || eyes === 'happy')) {
      const lift = 2 + talk * 5; // brows jump with the voice: an excited face
      return <path d={`M${cx - 10} ${cy + 2 - lift} Q${cx} ${cy - 6 - lift} ${cx + 10} ${cy + 2 - lift}`} {...ink} />;
    }
    return null;
  };
  const mx = ox * 0.9, my = 24 + oy * 0.8;
  let m: React.ReactNode;
  if (talk > 0.05) {
    // happy talking mouth: a D-shaped open smile whose depth follows the voice
    const d = 5 + talk * 20, w = 17 + talk * 4;
    m = (
      <g>
        <path d={`M${mx - w} ${my - 4} Q${mx} ${my + d * 1.6} ${mx + w} ${my - 4} Z`} fill={C.ink} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
        {d > 12 ? <path d={`M${mx - w * 0.45} ${my + d * 0.62} Q${mx} ${my + d * 0.35} ${mx + w * 0.45} ${my + d * 0.62} Q${mx} ${my + d * 0.85} ${mx - w * 0.45} ${my + d * 0.62} Z`} fill="#E5484D" /> : null}
      </g>
    );
  } else {
    switch (mouth) {
      case 'grin': m = <path d={`M${mx - 20} ${my - 4} Q${mx} ${my + 22} ${mx + 20} ${my - 4} Z`} fill={C.ink} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />; break;
      case 'teeth': m = (<g><path d={`M${mx - 20} ${my - 4} Q${mx} ${my + 22} ${mx + 20} ${my - 4} Z`} fill={C.ink} /><path d={`M${mx - 17} ${my - 2} L${mx + 17} ${my - 2} L${mx + 13} ${my + 4} L${mx - 13} ${my + 4} Z`} fill={C.white} /></g>); break;
      case 'flat': m = <path d={`M${mx - 13} ${my} L${mx + 13} ${my}`} {...ink} />; break;
      case 'o': m = <ellipse cx={mx} cy={my + 2} rx={8} ry={11} fill={C.ink} />; break;
      case 'frown': m = <path d={`M${mx - 15} ${my + 6} Q${mx} ${my - 8} ${mx + 15} ${my + 6}`} {...ink} />; break;
      case 'smirk': m = <path d={`M${mx - 12} ${my + 2} Q${mx + 4} ${my + 6} ${mx + 16} ${my - 6}`} {...ink} />; break;
      default: m = <path d={`M${mx - 16} ${my - 2} Q${mx} ${my + 14} ${mx + 16} ${my - 2}`} {...ink} />;
    }
  }
  return (
    <g>
      {eye(-1)}{eye(1)}{brow(-1)}{brow(1)}{m}
    </g>
  );
};

const HatShape: React.FC<{hat: Hat}> = ({hat}) => {
  const s = {stroke: C.ink, strokeWidth: 7, strokeLinejoin: 'round' as const};
  switch (hat) {
    case 'visor': // finance season: green accountant visor
      return (<g><path d="M-58 -30 Q0 -62 58 -30 L50 -40 Q0 -70 -50 -40 Z" fill={C.money} {...s} /><path d="M-30 -36 Q8 -44 70 -24 Q86 -18 74 -12 Q20 -26 -24 -26 Z" fill={C.money} {...s} /></g>);
    case 'explorer': // history season: pith helmet
      return (<g><path d="M-80 -34 Q0 -48 80 -34 Q84 -24 70 -24 Q0 -32 -70 -24 Q-84 -24 -80 -34 Z" fill="#D9C08A" {...s} /><path d="M-54 -36 Q-50 -108 0 -110 Q50 -108 54 -36 Z" fill="#E8D3A2" {...s} /></g>);
    case 'crown':
      return <path d="M-44 -46 L-50 -96 L-24 -72 L0 -108 L24 -72 L50 -96 L44 -46 Z" fill={C.gold} {...s} />;
    case 'grad':
      return (<g><path d="M-40 -50 L-40 -72 L40 -72 L40 -50 Q0 -40 -40 -50 Z" fill={C.ink} /><path d="M-82 -78 L0 -104 L82 -78 L0 -54 Z" fill={C.ink} /><path d="M60 -76 L66 -40" stroke={C.gold} strokeWidth={5} /></g>);
    default:
      return null;
  }
};
