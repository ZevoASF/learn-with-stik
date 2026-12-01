import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F, PEN} from '../theme';
import {Stik} from '../Stik';
import {Layer, Paper, Shout} from '../kit';
import {POSES} from '../poses';
import {ExBadge} from './kit';

/** Thumbnail for S1E2 (1280x720): Stik amazed by a $100 bill that costs 11¢ to make. */
export const WhatIsMoneyThumb: React.FC = () => (
  <AbsoluteFill style={{transform: `scale(${1280 / 1920})`, transformOrigin: 'top left', width: 1920, height: 1080}}>
    <Paper tint="#E6F4EA">
      <Layer>
        <g transform="translate(110 150) rotate(-10)"><ExBadge i={3} r={70} reveal /></g>
        <g transform="translate(110 380) rotate(8)"><ExBadge i={4} r={70} reveal /></g>
        <g transform="translate(1250 590) rotate(-6)">
          <rect x={-330} y={-150} width={660} height={300} rx={20} fill="#CFEBD6" stroke={C.ink} strokeWidth={PEN + 3} />
          <rect x={-300} y={-120} width={600} height={240} rx={12} fill="none" stroke={C.ink} strokeWidth={5} strokeDasharray="14 10" />
          <circle cx={0} cy={0} r={88} fill="#E9F7EC" stroke={C.ink} strokeWidth={8} />
          <text x={-280} y={-60} fontFamily={F.title} fontSize={70} fill={C.ink}>100</text>
          <text x={280} y={110} textAnchor="end" fontFamily={F.title} fontSize={70} fill={C.ink}>100</text>
        </g>
        <Stik x={520} y={1060} scale={1.85} hat="visor" eyes="wide" mouth="o" pose={POSES.stop} />
      </Layer>
      <div style={{position: 'absolute', left: 1310, top: 720, transform: 'rotate(8deg)', background: C.gold, border: `${PEN}px solid ${C.ink}`, borderRadius: 18, padding: '6px 30px', fontFamily: F.title, fontSize: 120, color: C.ink, boxShadow: `10px 10px 0 ${C.ink}`}}>11¢</div>
      <Shout x={1270} y={170} start={-30} text="WORTH $100?!" size={180} color={C.scarf} stroke={C.ink} rot={-4} />
      <Shout x={1270} y={350} start={-30} text="WHAT IS MONEY?" size={96} color={C.white} stroke={C.ink} rot={-4} />
    </Paper>
  </AbsoluteFill>
);
