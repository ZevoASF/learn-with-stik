import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F, PEN} from './theme';
import {Stik} from './Stik';
import {Coin} from './kit';
import {POSES} from './poses';
import {WayBadge} from './money/kit';

/** Channel artwork for Learn with Stik: avatar, YouTube banner, Facebook cover, YouTube watermark. */
const grid = (bg: string): React.CSSProperties => ({
  background: bg,
  backgroundImage: `linear-gradient(${C.grid} 2px, transparent 2px), linear-gradient(90deg, ${C.grid} 2px, transparent 2px)`,
  backgroundSize: '64px 64px',
});
const Title: React.FC<{size: number; sub?: string; subSize?: number}> = ({size, sub, subSize}) => (
  <div style={{textAlign: 'center', lineHeight: 1}}>
    <div style={{fontFamily: F.title, fontSize: size * 0.5, color: C.white, WebkitTextStroke: `${size / 16}px ${C.ink}`, paintOrder: 'stroke fill', transform: 'rotate(-3deg)'}}>LEARN WITH</div>
    <div style={{fontFamily: F.title, fontSize: size, color: C.scarf, WebkitTextStroke: `${size / 12}px ${C.ink}`, paintOrder: 'stroke fill', transform: 'rotate(-3deg)', marginTop: size * 0.05}}>STIK</div>
    {sub ? <div style={{fontFamily: F.hand, fontSize: subSize ?? size * 0.28, color: C.ink, marginTop: size * 0.18, background: C.marker, padding: '4px 22px', display: 'inline-block', borderRadius: 8, transform: 'rotate(-1deg)'}}>{sub}</div> : null}
  </div>
);

/** 800x800 profile picture: the platforms crop it to a circle, so the face sits in the middle. */
export const StikAvatar: React.FC = () => (
  <AbsoluteFill style={{background: C.scarf}}>
    <svg width={800} height={800} viewBox="0 0 800 800">
      <circle cx={400} cy={400} r={350} fill="#FF8A45" />
      <Stik x={400} y={1290} scale={3.05} hat="visor" eyes="happy" mouth="grin" pose={{...POSES.idle, aR: 118, eR: 42}} />
    </svg>
  </AbsoluteFill>
);

/** 2560x1440 YouTube banner; everything that matters stays inside the 1546x423 safe area in the centre. */
export const StikBanner: React.FC = () => (
  <AbsoluteFill style={grid('#FFF1C9')}>
    <svg width={2560} height={1440} viewBox="0 0 2560 1440" style={{position: 'absolute', inset: 0}}>
      {[0, 3, 6, 7, 9, 10, 1, 4].map((i, k) => (
        <g key={i} transform={`translate(${k < 4 ? 120 + k * 120 : 2440 - (k - 4) * 120} ${k % 2 ? 560 : 860}) rotate(${k % 2 ? 8 : -8})`}><WayBadge i={i} r={70} /></g>
      ))}
      <Coin x={420} y={1010} r={46} seed={2} />
      <Coin x={1860} y={880} r={40} seed={7} />
      <Stik x={760} y={1010} scale={1.12} hat="visor" eyes="happy" mouth="grin" pose={POSES.wave} />
    </svg>
    <div style={{position: 'absolute', left: 1000, top: 520, width: 1000}}><Title size={250} sub="big ideas, explained simply" subSize={64} /></div>
  </AbsoluteFill>
);

/** 1640x624 Facebook page cover; phones crop the sides, so the title stays centred. */
export const StikCover: React.FC = () => (
  <AbsoluteFill style={grid('#FFF1C9')}>
    <svg width={1640} height={624} viewBox="0 0 1640 624" style={{position: 'absolute', inset: 0}}>
      {[0, 7, 9].map((i, k) => <g key={i} transform={`translate(${110 + k * 0} ${130 + k * 180}) rotate(-8)`}><WayBadge i={i} r={62} /></g>)}
      {[3, 6, 10].map((i, k) => <g key={i} transform={`translate(1530 ${130 + k * 180}) rotate(8)`}><WayBadge i={i} r={62} /></g>)}
      <Stik x={470} y={600} scale={1.0} hat="visor" eyes="happy" mouth="grin" pose={POSES.wave} />
    </svg>
    <div style={{position: 'absolute', left: 600, top: 80, width: 700}}><Title size={210} sub="big ideas, explained simply" subSize={52} /></div>
  </AbsoluteFill>
);

/** 150x150 watermark (YouTube "branding watermark"): Stik's face on an orange disc, transparent around it. */
export const StikWatermark: React.FC = () => (
  <AbsoluteFill style={{background: 'transparent'}}>
    <svg width={150} height={150} viewBox="0 0 150 150">
      <circle cx={75} cy={75} r={70} fill={C.scarf} stroke={C.ink} strokeWidth={PEN * 0.6} />
      <Stik x={75} y={250} scale={0.6} hat="visor" eyes="happy" mouth="grin" pose={POSES.idle} />
    </svg>
  </AbsoluteFill>
);
