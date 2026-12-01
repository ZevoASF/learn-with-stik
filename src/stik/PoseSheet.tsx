import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, F} from './theme';
import {Stik} from './Stik';
import {POSES, PoseName, walkPose} from './poses';

/** Every pose side by side (plus the walk and a talking face): render a still to check the rig. */
export const PoseSheet: React.FC = () => {
  const f = useCurrentFrame();
  const names = Object.keys(POSES) as PoseName[];
  const cols = 7;
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        {names.map((n, i) => (
          <g key={n}>
            <Stik x={150 + (i % cols) * 270} y={330 + Math.floor(i / cols) * 360} scale={0.62} pose={POSES[n]} hat="visor" talk={i % 3 === 0 ? 0.7 : 0} />
            <text x={150 + (i % cols) * 270} y={365 + Math.floor(i / cols) * 360} textAnchor="middle" fontFamily={F.hand} fontSize={28}>{n}</text>
          </g>
        ))}
        {[0, 0.25, 0.5, 0.75].map((ph, k) => (
          <Stik key={k} x={1200 + k * 170} y={1050} scale={0.62} pose={walkPose(ph + f / 30)} hat="visor" />
        ))}
      </svg>
    </AbsoluteFill>
  );
};
