import React from 'react';
import {AbsoluteFill, Sequence, interpolate, useCurrentFrame} from 'remotion';
import {clamp} from '../engine/util';
import {C, F, H, W} from './theme';
import {Stik} from './Stik';
import {walkPose} from './poses';
import {ChapterCard, Coin, DrawLine, Drift, Layer, Note, Paper, Shout} from './kit';

/** Style test: shows the character, the world and the recurring devices of an episode in ~20 s. */
export const STYLE_TEST_FRAMES = 600;

const talkAt = (f: number, from: number, to: number) => (f < from || f > to ? 0 : Math.abs(Math.sin(f * 0.9) * Math.sin(f * 0.37 + 1)));

const Intro: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Paper>
      <Drift seed={2}>
        <Layer>
          <Stik x={760} y={900} scale={1.35} hat="visor" mouth="grin" talk={talkAt(f, 20, 80)}
            keys={[{f: 0, pose: 'idle'}, {f: 8, pose: 'wave', dur: 10}, {f: 20, pose: {aR: 112, eR: 70, head: 6}, dur: 6}, {f: 28, pose: 'wave', dur: 6}, {f: 36, pose: {aR: 112, eR: 70, head: 6}, dur: 6}, {f: 44, pose: 'wave', dur: 6}, {f: 70, pose: 'present', dur: 10}]} />
        </Layer>
        <Note x={1290} y={360} start={14} text="Hi, I'm Stik!" size={110} marker rot={-4} />
        <Note x={1290} y={500} start={40} text="Season 1: Money" size={72} color={C.inkSoft} rot={2} />
      </Drift>
    </Paper>
  );
};

const Compound: React.FC = () => {
  const f = useCurrentFrame();
  const pts: [number, number][] = Array.from({length: 11}).map((_, i) => [980 + i * 78, 860 - (Math.pow(1.32, i) - 1) * 40]);
  const grow = interpolate(f, [20, 80], [0, 1], clamp);
  return (
    <Paper>
      <Drift seed={5}>
        <Layer>
          <DrawLine pts={[[960, 140], [960, 880], [1800, 880]]} start={0} dur={14} />
          <DrawLine pts={pts} start={20} dur={60} color={C.money} width={14} seed={40} />
          {pts.slice(0, Math.ceil(grow * pts.length)).map((p, i) => (i % 2 === 0 ? <Coin key={i} x={p[0]} y={p[1] - 50} r={22 + i * 2} seed={i + 7} /> : null))}
          <Stik x={520} y={930} scale={1.3} hat="visor" eyes={f > 70 ? 'wide' : 'open'} mouth={f > 70 ? 'o' : 'smile'} talk={talkAt(f, 0, 60)}
            keys={[{f: 0, pose: 'present'}, {f: 30, pose: 'point', dur: 10}, {f: 72, pose: 'shocked', dur: 6}]} />
        </Layer>
        <Note x={1380} y={940} start={6} text="years →" size={56} color={C.inkSoft} rot={0} />
        <Shout x={1500} y={210} start={78} text="x2 every 9 yrs" size={86} color={C.money} stroke={C.ink} rot={-3} />
      </Drift>
    </Paper>
  );
};

const WalkIn: React.FC = () => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 60], [-200, 640], clamp);
  const walking = f < 60;
  return (
    <Paper>
      <Layer>
        <Stik x={x} y={930} scale={1.3} hat="visor" pose={walking ? walkPose(f / 26) : undefined}
          keys={walking ? undefined : [{f: 0, pose: 'idle'}, {f: 62, pose: 'think', dur: 10}, {f: 100, pose: 'celebrate', dur: 8}]}
          eyes={f > 100 ? 'happy' : 'open'} mouth={f > 100 ? 'grin' : 'smirk'} />
      </Layer>
      <Note x={1300} y={380} start={70} text="where did my salary go?" size={78} rot={-3} />
      <Note x={1300} y={520} start={104} text="let's find out!" size={92} marker rot={2} />
    </Paper>
  );
};

export const StyleTest: React.FC = () => (
  <AbsoluteFill style={{background: C.paper}}>
    <Sequence durationInFrames={120}><Intro /></Sequence>
    <Sequence from={120} durationInFrames={150}><Compound /></Sequence>
    <Sequence from={270} durationInFrames={75}><ChapterCard n={2} title="THE LEAKY BUCKET" /></Sequence>
    <Sequence from={345} durationInFrames={255}><WalkIn /></Sequence>
  </AbsoluteFill>
);

/** YouTube thumbnail, 1280x720: one big emotion, one object, max 4 words. */
export const StikThumb: React.FC = () => (
  <AbsoluteFill style={{background: C.paper, transform: `scale(${1280 / W})`, transformOrigin: 'top left', width: W, height: H}}>
    <Paper tint="#FFF3D6">
      <Layer>
        <Stik x={560} y={1060} scale={2.1} hat="visor" eyes="wide" mouth="o" pose={{aL: -58, eL: -45, aR: 58, eR: 45, dy: -8, lL: -14, kL: 0, lR: 14, kR: 0, lean: 0, head: 0, lookX: 0.4, lookY: 0}} />
        <Coin x={1150} y={720} r={110} seed={3} />
        <Coin x={1420} y={820} r={80} seed={9} />
      </Layer>
      <Shout x={1380} y={300} start={-30} text="YOU'RE" size={190} color={C.white} stroke={C.ink} rot={-4} />
      <Shout x={1380} y={480} start={-30} text="BROKE?" size={230} color={C.scarf} stroke={C.ink} rot={-4} />
    </Paper>
  </AbsoluteFill>
);

export {F};
