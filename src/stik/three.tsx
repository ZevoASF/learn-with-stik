import React, {useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import * as THREE from 'three';
import {clamp} from '../engine/util';
import {C} from './theme';

/** Face of the card drawn on a canvas (no real bank, no real brand). */
const useCardTexture = (label: string) =>
  useMemo(() => {
    const cv = document.createElement('canvas');
    cv.width = 1024; cv.height = 640;
    const g = cv.getContext('2d')!;
    g.fillStyle = C.scarf; g.fillRect(0, 0, 1024, 640);
    g.fillStyle = '#FF8A45';
    for (let i = -4; i < 12; i++) { g.save(); g.translate(i * 130, 0); g.rotate(0.5); g.fillRect(0, -200, 40, 1200); g.restore(); }
    g.fillStyle = C.ink; g.font = 'bold 64px sans-serif'; g.fillText(label, 70, 120);
    // chip
    g.fillStyle = C.gold; g.strokeStyle = C.ink; g.lineWidth = 8;
    g.beginPath(); g.roundRect(80, 230, 150, 112, 18); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(80, 286); g.lineTo(230, 286); g.moveTo(155, 230); g.lineTo(155, 342); g.stroke();
    g.fillStyle = C.ink; g.font = 'bold 66px monospace';
    g.fillText('4000  1234  5678  9010', 70, 470);
    g.font = 'bold 40px sans-serif'; g.fillText('STIK  •  VALID THRU 12/30', 70, 560);
    g.lineWidth = 18; g.strokeStyle = C.ink; g.strokeRect(9, 9, 1006, 622);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }, [label]);

const roundedCard = (w: number, h: number, r: number) => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2);
  s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  return s;
};

const Card: React.FC<{start: number}> = ({start}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tex = useCardTexture('STIK BANK');
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(roundedCard(3.4, 2.14, 0.18), {depth: 0.06, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3});
    g.center();
    return g;
  }, []);
  const faceGeo = useMemo(() => new THREE.ShapeGeometry(roundedCard(3.4, 2.14, 0.18)), []);
  // map UVs of the face to 0..1
  useMemo(() => {
    const pos = faceGeo.attributes.position;
    const uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) { uv[i * 2] = pos.getX(i) / 3.4 + 0.5; uv[i * 2 + 1] = pos.getY(i) / 2.14 + 0.5; }
    faceGeo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  }, [faceGeo]);

  const enter = spring({frame: frame - start, fps, config: {damping: 13, stiffness: 90}});
  const spinY = interpolate(enter, [0, 1], [Math.PI * 2.6, -0.32]) + Math.sin((frame - start) / 40) * 0.08;
  const tiltX = interpolate(enter, [0, 1], [0.9, 0.18]) + Math.sin((frame - start) / 55) * 0.05;
  const z = interpolate(enter, [0, 1], [-8, 0]);
  const y = Math.sin((frame - start) / 30) * 0.05;
  return (
    <group position={[0, y, z]} rotation={[tiltX, spinY, -0.08]}>
      <mesh geometry={geo}>
        <meshStandardMaterial color={'#E85C12'} roughness={0.45} metalness={0.1} />
      </mesh>
      <mesh geometry={faceGeo} position={[0, 0, 0.051]}>
        <meshStandardMaterial map={tex} roughness={0.38} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.45, -0.051]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[3.4, 0.4]} />
        <meshStandardMaterial color={C.ink} />
      </mesh>
    </group>
  );
};

/** The 3D credit card that flies in and floats (trap #1). */
export const Card3D: React.FC<{start: number; width?: number; height?: number}> = ({start, width = 1920, height = 1080}) => (
  <ThreeCanvas width={width} height={height} camera={{fov: 30, position: [0, 0, 8.2]}} style={{position: 'absolute', inset: 0}}>
    <ambientLight intensity={1.4} />
    <directionalLight position={[3, 5, 6]} intensity={2.2} />
    <directionalLight position={[-5, -2, 3]} intensity={0.7} color={'#9FB8FF'} />
    <Card start={start} />
  </ThreeCanvas>
);

/** Stacks of gold coins growing year by year (compound interest), camera orbiting slowly. values in dollars. */
const Stacks: React.FC<{values: number[]; start: number}> = ({values, start}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const max = Math.max(...values);
  const yaw = -0.5 + (frame - start) / 400;
  return (
    <group rotation={[0.42, yaw, 0]} position={[0, -1.1, 0]}>
      {values.map((v, i) => {
        const grow = spring({frame: frame - start - i * 5, fps, config: {damping: 14, stiffness: 90}});
        const coins = Math.max(1, Math.round((v / max) * 14 * grow));
        const x = (i - (values.length - 1) / 2) * 0.62;
        return (
          <group key={i} position={[x, 0, 0]}>
            {Array.from({length: coins}).map((_, k) => (
              <mesh key={k} position={[Math.sin(k * 1.7 + i) * 0.015, k * 0.13, 0]}>
                <cylinderGeometry args={[0.25, 0.25, 0.11, 32]} />
                <meshStandardMaterial color={k === coins - 1 ? '#FFD45E' : '#F2B42B'} metalness={0.55} roughness={0.32} />
              </mesh>
            ))}
          </group>
        );
      })}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]}>
        <planeGeometry args={[9, 4]} />
        <meshStandardMaterial color={'#EFE6D2'} />
      </mesh>
    </group>
  );
};

export const CoinStacks3D: React.FC<{values: number[]; start: number}> = ({values, start}) => (
  <ThreeCanvas width={1920} height={1080} camera={{fov: 30, position: [0, 1.2, 9]}} style={{position: 'absolute', inset: 0}}>
    <ambientLight intensity={1.3} />
    <directionalLight position={[4, 6, 5]} intensity={2.4} />
    <directionalLight position={[-5, 2, 3]} intensity={0.6} color={'#9FB8FF'} />
    <Stacks values={values} start={start} />
  </ThreeCanvas>
);

export const cardShadowScale =(frame: number, start: number) => interpolate(frame, [start, start + 25], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
