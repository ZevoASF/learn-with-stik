import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp} from '../../engine/util';
import {C, F, PEN} from '../theme';
import {Stik} from '../Stik';
import {Shout} from '../kit';
import {POSES} from '../poses';
import {Captions} from '../captions';
import CTA_A from './ctaA.json';
import CTA_B from './ctaB.json';
import ENV_A from './ctaA-env.json';
import ENV_B from './ctaB-env.json';
import {CAP_WORDS, FPS} from './data';
import {WhatIsMoneyEpisode} from './Episode';

/**
 * Vertical trailer Shorts (1080x1920) cut from S1E2: a title on top, the episode playing in a window,
 * big captions under it, then an end card that sends people to the full video.
 * Safe zones: Shorts UI covers the top ~230 px and the bottom ~420 px; everything important sits in y 250–1450.
 */
export type ShortSpec = {id: string; start: number; end: number; title: [string, string]; cta: 'A' | 'B'};
export const SHORTS: ShortSpec[] = [
  {id: 'stik-s1e02-short1', start: 0, end: 49.9, title: ['WHAT IS', 'MONEY, REALLY?'], cta: 'A'},
  {id: 'stik-s1e02-short2', start: 629.81, end: 674.5, title: ['EXHIBIT #12', 'GUESS THE ANSWER!'], cta: 'B'},
];
const CTA = {A: {words: CTA_A as {w: string; s: number; e: number}[], env: ENV_A as number[], len: (CTA_A as {e: number}[]).slice(-1)[0].e + 0.3}, B: {words: CTA_B as {w: string; s: number; e: number}[], env: ENV_B as number[], len: (CTA_B as {e: number}[]).slice(-1)[0].e + 0.3}};
const END = 1.2; // seconds the end card holds after the voice
export const shortFrames = (s: ShortSpec) => Math.round((s.end - s.start + CTA[s.cta].len + END) * FPS);

const WIN_W = 1040, WIN_H = Math.round((1040 / 1920) * 1080);

export const WhatIsMoneyShort: React.FC<{spec: ShortSpec}> = ({spec}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const bodyF = Math.round((spec.end - spec.start) * fps);
  const startF = Math.round(spec.start * fps);
  const words = React.useMemo(() => CAP_WORDS.filter((w) => w.s >= spec.start - 0.05 && w.s < spec.end).map((w) => ({...w, s: w.s - spec.start, e: Math.min(w.e, spec.end) - spec.start})), [spec]);
  const cta = CTA[spec.cta];
  const ctaWords = cta.words.map((w) => ({...w, s: w.s + bodyF / fps + 0.25, e: w.e + bodyF / fps + 0.25}));
  const inCta = frame >= bodyF;
  const t1 = spring({frame, fps, config: {damping: 12, stiffness: 170}});
  const t2 = spring({frame: frame - 6, fps, config: {damping: 12, stiffness: 170}});
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <AbsoluteFill style={{background: "#FFF1C9", backgroundImage: `linear-gradient(${C.grid} 1.5px, transparent 1.5px), linear-gradient(90deg, ${C.grid} 1.5px, transparent 1.5px)`, backgroundSize: "60px 60px"}} />
      {/* title */}
      {!inCta ? <>
      <div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', transform: `scale(${t1}) rotate(-3deg)`, fontFamily: F.title, fontSize: 132, color: C.scarf, WebkitTextStroke: `14px ${C.ink}`, paintOrder: 'stroke fill', lineHeight: 1}}>{spec.title[0]}</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 440, textAlign: 'center', transform: `scale(${t2}) rotate(-3deg)`, fontFamily: F.title, fontSize: 76, color: C.white, WebkitTextStroke: `10px ${C.ink}`, paintOrder: 'stroke fill', lineHeight: 1}}>{spec.title[1]}</div>
      </> : null}
      {/* the episode in a window */}
      {!inCta ? (
        <div style={{position: 'absolute', left: 20, top: 600, width: WIN_W, height: WIN_H, borderRadius: 26, border: `${PEN}px solid ${C.ink}`, overflow: 'hidden', boxShadow: `16px 16px 0 ${C.ink}`, background: C.paper}}>
          <div style={{width: 1920, height: 1080, transform: `scale(${WIN_W / 1920})`, transformOrigin: '0 0'}}>
            <Sequence from={-startF} durationInFrames={startF + bodyF}><WhatIsMoneyEpisode bare /></Sequence>
          </div>
        </div>
      ) : null}
      {/* end card */}
      {inCta ? <EndCard from={bodyF} env={cta.env} /> : null}
      <Captions words={inCta ? ctaWords : words} y={inCta ? 1330 : 1330} size={86} maxChars={16} />
      <Sequence from={bodyF + Math.round(0.25 * fps)}><Audio src={staticFile(`stik/whatismoney/cta${spec.cta}.mp3`)} /></Sequence>
      <Sequence from={bodyF}><Audio src={staticFile('stik/whatismoney/musicA.mp3')} volume={(f) => interpolate(f, [0, 10, cta.len * fps, (cta.len + END) * fps], [0, 0.14, 0.14, 0], clamp)} /></Sequence>
      <Sequence from={bodyF}><Audio src={staticFile('sfx/library/whoosh/whoosh_0453066f.wav')} volume={0.35} /></Sequence>
    </AbsoluteFill>
  );
};

const EndCard: React.FC<{from: number; env: number[]}> = ({from, env}) => {
  const frame = useCurrentFrame() - from;
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 12, stiffness: 160}});
  const v = env[Math.max(0, frame - Math.round(0.25 * fps))] ?? 0;
  const talk = v < 0.1 ? 0 : Math.min(1, v * 1.15);
  const bob = Math.sin(frame / 6) * 8;
  return (
    <>
      <div style={{position: 'absolute', left: 90, top: 600, width: 900, height: Math.round(900 * 0.5625), borderRadius: 24, border: `${PEN}px solid ${C.ink}`, overflow: 'hidden', transform: `scale(${s}) rotate(${-2 + bob * 0.05}deg)`, boxShadow: `18px 18px 0 ${C.scarf}`}}>
        <Img src={staticFile('stik/whatismoney/thumb.png')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1150, textAlign: 'center', transform: `scale(${spring({frame: frame - 8, fps, config: {damping: 10, stiffness: 200}})})`, fontFamily: F.title, fontSize: 70, color: C.ink, lineHeight: 1}}>FULL VIDEO ON THE CHANNEL</div>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <Stik x={540} y={575} scale={0.7} hat="visor" eyes="happy" mouth="grin" talk={talk} pose={POSES.pointUp} />
      </svg>
      <Shout x={540} y={1460} start={from + 14} text="WATCH IT NOW!" size={70} color={C.money} stroke={C.ink} rot={-4} />
    </>
  );
};
