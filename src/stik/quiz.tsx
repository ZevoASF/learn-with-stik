import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp} from '../engine/util';
import {C, F, PEN} from './theme';

/** Pause-and-guess: options land one by one, a countdown ring runs in the gap, then the right one lights up. */
export const Quiz: React.FC<{
  options: {key: string; text: string; at: number}[];
  answer: number;
  countFrom: number; // countdown start
  countLen: number;
  revealAt: number;
}> = ({options, answer, countFrom, countLen, revealAt}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const left = Math.max(0, Math.ceil((countFrom + countLen - frame) / fps));
  const ring = interpolate(frame, [countFrom, countFrom + countLen], [1, 0], clamp);
  const showCount = frame >= countFrom - 6 && frame < revealAt;
  const revealed = frame >= revealAt;
  return (
    <>
      {options.map((o, i) => {
        const s = spring({frame: frame - o.at, fps, config: {damping: 11, stiffness: 180}});
        const right = i === answer;
        const bg = revealed ? (right ? C.money : '#DAD4C6') : C.white;
        const pop = revealed && right ? 1 + 0.08 * spring({frame: frame - revealAt, fps, config: {damping: 8, stiffness: 220}}) : 1;
        return (
          <div key={o.key} style={{position: 'absolute', left: 1010, top: 250 + i * 190, transform: `scale(${s * pop}) rotate(${(i - 1) * 1.2}deg)`, transformOrigin: 'left center', display: 'flex', alignItems: 'center', gap: 26, opacity: revealed && !right ? 0.6 : 1}}>
            <div style={{width: 110, height: 110, borderRadius: 55, background: right && revealed ? C.white : C.scarf, border: `${PEN}px solid ${C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.title, fontSize: 64, color: C.ink}}>{o.key}</div>
            <div style={{background: bg, border: `${PEN}px solid ${C.ink}`, borderRadius: 18, padding: '14px 38px', fontFamily: F.title, fontSize: 78, color: revealed && right ? C.white : C.ink, whiteSpace: 'nowrap', WebkitTextStroke: revealed && right ? `6px ${C.ink}` : undefined, paintOrder: 'stroke fill'}}>{o.text}</div>
          </div>
        );
      })}
      {showCount ? (
        <div style={{position: 'absolute', left: 1640, top: 560, width: 170, height: 170}}>
          <svg width={170} height={170} viewBox="0 0 170 170">
            <circle cx={85} cy={85} r={70} fill={C.white} stroke={C.ink} strokeWidth={PEN} />
            <circle cx={85} cy={85} r={56} fill="none" stroke={C.scarf} strokeWidth={22} strokeDasharray={`${ring * 352} 352`} transform="rotate(-90 85 85)" />
          </svg>
          <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.title, fontSize: 76, color: C.ink}}>{left}</div>
        </div>
      ) : null}
    </>
  );
};
