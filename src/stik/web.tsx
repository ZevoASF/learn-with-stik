import React from 'react';
import {Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {clamp} from '../engine/util';
import {C, F, PEN} from './theme';

/**
 * A real web page as proof: browser window on the paper, the camera glides to the quoted passage,
 * a yellow marker sweeps over it, the source is written underneath.
 * Image coordinates are in the screenshot's own pixels.
 */
export const BrowserShot: React.FC<{
  src: string;
  imgW: number;
  imgH: number;
  url: string;
  source: string;
  start: number; // frame the window lands
  focusAt: number; // frame the camera starts moving to the passage
  focus: [number, number, number, number]; // x, y, w, h of the passage
  markAt?: number;
  marks?: [number, number, number, number][]; // lines to highlight (image px)
  x?: number; y?: number; w?: number; h?: number;
  rot?: number;
}> = ({src, imgW, imgH, url, source, start, focusAt, focus, markAt, marks = [], x = 210, y = 120, w = 1500, h = 820, rot = -1.2}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const land = spring({frame: frame - start, fps, config: {damping: 14, stiffness: 140}});
  const barH = 64;
  const viewW = w, viewH = h - barH;
  const base = viewW / imgW; // fit width
  // camera: from top of page to the passage, zoomed so the passage fills ~80% of the width
  const t = interpolate(frame, [focusAt, focusAt + 28], [0, 1], {...clamp, easing: Easing.bezier(0.65, 0, 0.35, 1)});
  const zoomTo = Math.min(2.2, (viewW * 0.86) / (focus[2] * base));
  const z = interpolate(t, [0, 1], [1, zoomTo]);
  const s = base * z;
  const cx = interpolate(t, [0, 1], [imgW / 2, focus[0] + focus[2] / 2]);
  const cy = interpolate(t, [0, 1], [(viewH / 2) / base, focus[1] + focus[3] / 2]);
  let tx = viewW / 2 - cx * s;
  let ty = viewH / 2 - cy * s;
  tx = Math.min(0, Math.max(viewW - imgW * s, tx));
  ty = Math.min(0, Math.max(viewH - imgH * s, ty));
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transform: `translateY(${(1 - land) * 900}px) rotate(${rot * land}deg)`, transformOrigin: 'center'}}>
      {/* hard dotted shadow */}
      <div style={{position: 'absolute', left: 18, top: 18, width: w, height: h, borderRadius: 22, background: `radial-gradient(${C.ink} 2.2px, transparent 2.6px) 0 0 / 9px 9px`, opacity: 0.55}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: 22, border: `${PEN}px solid ${C.ink}`, background: C.white, overflow: 'hidden'}}>
        <div style={{height: barH, background: '#ECE7DC', borderBottom: `4px solid ${C.ink}`, display: 'flex', alignItems: 'center', gap: 12, padding: '0 22px'}}>
          {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (<div key={c} style={{width: 18, height: 18, borderRadius: 9, background: c, border: `2px solid ${C.ink}`}} />))}
          <div style={{marginLeft: 18, flex: 1, height: 38, borderRadius: 19, background: C.white, border: `3px solid ${C.ink}`, display: 'flex', alignItems: 'center', padding: '0 18px', fontFamily: F.hand, fontSize: 26, color: C.inkSoft, whiteSpace: 'nowrap', overflow: 'hidden'}}>{url}</div>
        </div>
        <div style={{position: 'relative', width: viewW, height: viewH, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: imgW, height: imgH, transform: `translate(${tx}px, ${ty}px) scale(${s})`, transformOrigin: '0 0'}}>
            <Img src={staticFile(src)} style={{width: imgW, height: imgH, display: 'block'}} />
            {marks.map((m, i) => {
              const p = markAt === undefined ? 0 : interpolate(frame, [markAt + i * 9, markAt + i * 9 + 12], [0, 1], clamp);
              return <div key={i} style={{position: 'absolute', left: m[0] - 6, top: m[1], width: (m[2] + 12) * p, height: m[3], background: C.marker, mixBlendMode: 'multiply', borderRadius: 4}} />;
            })}
          </div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, top: h + 22, fontFamily: F.hand, fontSize: 34, color: C.inkSoft, whiteSpace: 'nowrap', opacity: land}}>source: {source}</div>
    </div>
  );
};
