import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../theme';
import {Stik} from '../Stik';
import {Coin, Layer, Paper, Shout} from '../kit';
import {POSES} from '../poses';
import {WayBadge} from './kit';

/** Thumbnail for S1E1 (1280x720): one big emotion, the board's badges, 3 words. */
export const MoneyThumb: React.FC = () => (
  <AbsoluteFill style={{transform: `scale(${1280 / 1920})`, transformOrigin: 'top left', width: 1920, height: 1080}}>
    <Paper tint="#FFF1C9">
      <Layer>
        {[0, 3, 6, 7, 9, 10].map((i, k) => (
          <g key={i} transform={`translate(${1040 + (k % 3) * 250} ${640 + Math.floor(k / 3) * 230}) rotate(${(k % 2 ? 6 : -6)})`}><WayBadge i={i} r={95} /></g>
        ))}
        <Coin x={150} y={200} r={70} seed={2} />
        <Coin x={820} y={140} r={55} seed={5} />
        <Stik x={470} y={1040} scale={1.85} hat="visor" eyes="happy" mouth="grin" pose={POSES.hype} />
      </Layer>
      <Shout x={1360} y={190} start={-30} text="12 WAYS" size={230} color={C.scarf} stroke={C.ink} rot={-4} />
      <Shout x={1360} y={400} start={-30} text="TO MAKE MONEY" size={130} color={C.white} stroke={C.ink} rot={-4} />
    </Paper>
  </AbsoluteFill>
);
