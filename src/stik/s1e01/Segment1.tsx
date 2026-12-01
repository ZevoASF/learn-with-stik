import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {clamp} from '../../engine/util';
import {C, F, PEN} from '../theme';
import {Stik} from '../Stik';
import {Coin, DrawLine, Drift, Layer, Note, Paper, Shout} from '../kit';
import {TrapBadge, TrapMenu} from '../menu';
import {BrowserShot} from '../web';
import {Card3D} from '../three';
import {Quiz} from '../quiz';
import {boilStep, roughRect} from '../rough';
import {FPS, GAP, GAP_AT, SEG1_FRAMES, at, talkAt} from './timeline';

export {SEG1_FRAMES};

// ---------- money maths (all on-screen numbers come from here) ----------
const APR = 0.24, BAL = 2000;
const simulate = (payFn: (b: number) => number) => {
  let b = BAL, interest = 0, m = 0;
  const pts: {m: number; b: number; i: number}[] = [{m: 0, b, i: 0}];
  while (b > 0.005 && m < 400) {
    const i = (b * APR) / 12;
    const pay = Math.min(payFn(b), b + i);
    b = b + i - pay; interest += i; m++;
    pts.push({m, b: Math.max(0, b), i: interest});
  }
  return {pts, months: m, interest};
};
const MIN = simulate((b) => Math.max(25, 0.03 * b)); // 143 months, ~$2,887
const FIXED = simulate(() => 100); // 26 months, ~$580
const usd = (n: number) => '$' + Math.round(n).toLocaleString('en-US');

// ---------- scene timing (frames, from the voice) ----------
const S = {
  trapMenu: at("I'm", 1) - 4,
  trap1: at('trap', 2),
  cfpb: at('statement') - 4,
  stmt: at('minimum', 2) - 6,
  quiz: at('but') - 4,
  chart: at('nearly') - 30,
  vox: at('how', 2) - 4,
  race: at('now') - 4,
  twist: at('decision') + 22,
  fix: at('fix') - 8,
  back: at('trap', 3) - 6,
};
const OVER = 10; // frames a new scene slides over the previous one

/** Scene wrapper: slides in from the right (or from below) over the previous scene. */
const Scene: React.FC<{from: number; to: number; dir?: 'left' | 'up'; children: React.ReactNode}> = ({from, to, dir = 'left', children}) => (
  <Sequence from={from} durationInFrames={to - from + OVER}>
    <Push dir={dir}>{children}</Push>
  </Sequence>
);
const Push: React.FC<{dir: 'left' | 'up'; children: React.ReactNode}> = ({dir, children}) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, OVER], [1, 0], {...clamp, easing: Easing.bezier(0.6, 0, 0.2, 1)});
  return <AbsoluteFill style={{transform: dir === 'left' ? `translateX(${t * 1920}px)` : `translateY(${t * 1080}px)`, boxShadow: t > 0 ? '-30px 0 60px rgba(0,0,0,0.25)' : undefined}}>{children}</AbsoluteFill>;
};

/** Global frame inside a scene. */
const useG = (from: number) => useCurrentFrame() + from;

// ---------- 0. cold open: the mousetrap ----------
const Mousetrap: React.FC = () => {
  const f = useCurrentFrame();
  const snap = at("isn't") + 2;
  const st = boilStep(f);
  const bar = f < snap ? -168 : interpolate(f, [snap, snap + 4], [-168, -8], clamp) + (f > snap + 4 ? Math.sin((f - snap) * 1.4) * 5 * Math.max(0, 1 - (f - snap) / 18) : 0);
  const shake = f >= snap && f < snap + 10 ? Math.sin(f * 3) * 10 * (1 - (f - snap) / 10) : 0;
  const reach = f < snap ? interpolate(f, [20, snap], [0, 1], clamp) : 0;
  return (
    <Paper>
      <Drift seed={3} zoom={[1.02, 1.08]} dur={220}>
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${shake}px)`}}>
          <Layer>
            <g transform="translate(1180 860)">
              <path d={roughRect(-330, -40, 660, 80, 41, st)} fill="#D9A55B" stroke={C.ink} strokeWidth={PEN} />
              <path d="M-300 -10 H300" stroke="#B9843C" strokeWidth={6} />
              <circle cx={-40} cy={-42} r={22} fill="#C8C2B6" stroke={C.ink} strokeWidth={7} />
              <g transform={`translate(-40 -42) rotate(${bar})`}>
                <path d="M0 0 H260 V-12" stroke={C.ink} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </g>
              {f < snap + 2 ? <Coin x={150} y={-90} r={46} seed={8} /> : null}
            </g>
            <Stik x={interpolate(reach, [0, 1], [560, 760])} y={900} scale={1.3} flip={false} hat="visor"
              eyes={f >= snap ? 'wide' : 'open'} mouth={f >= snap ? 'o' : 'grin'} talk={talkAt(f)}
              keys={f < snap ? [{f: 0, pose: 'idle'}, {f: 24, pose: 'point', dur: 14}] : [{f: snap, pose: 'shocked', dur: 4}]} />
          </Layer>
          <Note x={1180} y={420} start={at('good') - 6} text="a good deal!" size={96} marker rot={-4} />
          {f >= snap ? <Shout x={1210} y={600} start={snap} text="SNAP!" size={190} color={C.loss} stroke={C.ink} rot={-6} /> : null}
        </div>
      </Drift>
    </Paper>
  );
};

// ---------- 1. the menu of 12 traps ----------
const Menu: React.FC<{from: number; done?: number; pulse?: number; zoomAt?: number}> = ({from, done = 0, pulse, zoomAt}) => {
  const g = useG(from);
  return (
    <Paper>
      <Shout x={960} y={110} start={from + 4 - from} text="EVERY MONEY TRAP" size={96} color={C.ink} />
      <div style={{position: 'absolute', inset: 0}}>
        <MenuAt g={g} from={from} done={done} pulse={pulse} zoomAt={zoomAt} />
      </div>
    </Paper>
  );
};
const MenuAt: React.FC<{g: number; from: number; done: number; pulse?: number; zoomAt?: number}> = ({from, done, pulse, zoomAt}) => (
  <TrapMenu start={6} done={done} pulse={pulse !== undefined ? {i: pulse === 99 ? 11 : pulse, from: (pulse === 99 ? at('end', 1) : at('phone')) - from} : undefined} zoom={zoomAt !== undefined ? {i: 0, at: zoomAt - from} : undefined} />
);

// ---------- 2. trap #1 title + 3D card ----------
const TrapHeader: React.FC<{n: number; title: string; from: number}> = ({n, title, from}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - from, fps, config: {damping: 13, stiffness: 160}});
  return (
    <>
      <div style={{position: 'absolute', left: 60, top: 44, transform: `translateY(${(1 - s) * -160}px)`, display: 'flex', alignItems: 'center', gap: 16, background: C.white, border: `${PEN - 2}px solid ${C.ink}`, borderRadius: 40, padding: '8px 30px 8px 12px', width: 'fit-content', whiteSpace: 'nowrap'}}>
        <div style={{background: C.scarf, border: `5px solid ${C.ink}`, borderRadius: 30, padding: '2px 18px', fontFamily: F.title, fontSize: 40, color: C.ink}}>TRAP {n}/12</div>
        <div style={{fontFamily: F.hand, fontSize: 46, color: C.ink}}>{title}</div>
      </div>
      <svg width={180} height={180} viewBox="-90 -90 180 180" style={{position: 'absolute', right: 40, top: 20, transform: `scale(${s})`}}><TrapBadge i={n - 1} r={62} /></svg>
    </>
  );
};

const CardScene: React.FC<{from: number}> = ({from}) => {
  const f = useCurrentFrame();
  const g = f + from;
  const cardAt = at('credit') - 10 - from;
  return (
    <Paper tint="#FFF3D6">
      <Shout x={960} y={300} start={4} text="TRAP #1" size={120} color={C.scarf} stroke={C.ink} rot={-3} />
      <Shout x={960} y={470} start={12} text="THE MINIMUM PAYMENT" size={130} color={C.ink} />
      <div style={{position: 'absolute', inset: 0, opacity: interpolate(f, [cardAt - 2, cardAt + 4], [0, 1], clamp)}}>
        {f >= cardAt - 2 ? <AbsoluteFill style={{background: '#FFF3D6'}}><Paper tint="#FFF3D6" /></AbsoluteFill> : null}
        {f >= cardAt - 2 ? <Card3D start={cardAt} /> : null}
        <Note x={960} y={880} start={at('$2', 1) - from} text="$2,000 spent" size={92} marker rot={-2} />
      </div>
      <Layer><Stik x={230} y={1010} scale={1.1} hat="visor" talk={talkAt(g)} keys={[{f: 0, pose: 'present'}]} /></Layer>
    </Paper>
  );
};

// ---------- 3. proof: the official page ----------
const Cfpb: React.FC<{from: number}> = ({from}) => (
  <Paper>
    <BrowserShot src="stik/s1e01/web/cfpb-box.png" imgW={1920} imgH={1650} url="consumerfinance.gov/ask-cfpb/a-box-on-my-credit-card-bill…" source="U.S. Consumer Financial Protection Bureau (CFPB)"
      start={2} focusAt={18} focus={[60, 870, 1040, 260]} markAt={34} marks={[[83, 880, 990, 48], [83, 922, 1000, 48], [83, 963, 940, 48]]} />
  </Paper>
);

// ---------- 4. the statement ----------
const Statement: React.FC<{from: number}> = ({from}) => {
  const f = useCurrentFrame();
  const g = f + from;
  const {fps} = useVideoConfig();
  const s = spring({frame: f - 2, fps, config: {damping: 14, stiffness: 130}});
  const boxAt = 10;
  const ring = interpolate(f, [boxAt + 8, boxAt + 26], [0, 1], clamp);
  const shrug = at('60', 1) - from;
  const row = (l: string, r: string, big = false) => (
    <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: big ? F.title : F.hand, fontSize: big ? 50 : 46, color: C.ink, padding: '10px 0', whiteSpace: 'nowrap', gap: 30, borderBottom: big ? 'none' : `3px dashed ${C.grid}`}}><span>{l}</span><span>{r}</span></div>
  );
  return (
    <Paper>
      <div style={{position: 'absolute', left: 820, top: 110, width: 900, transform: `translateY(${(1 - s) * 700}px) rotate(${2 * s}deg)`, background: C.white, border: `${PEN}px solid ${C.ink}`, borderRadius: 16, padding: '34px 50px'}}>
        <div style={{fontFamily: F.title, fontSize: 52, color: C.ink}}>MONTHLY STATEMENT</div>
        <div style={{fontFamily: F.hand, fontSize: 34, color: C.inkSoft, marginBottom: 16}}>Stik Bank · card ending 9010 · example numbers</div>
        {row('Previous balance', '$0.00')}
        {row('Purchases', '$2,000.00')}
        {row('Interest rate', '24% a year')}
        {row('New balance', '$2,000.00')}
        <div style={{position: 'relative', marginTop: 26, border: `${PEN}px solid ${C.ink}`, borderRadius: 14, padding: '10px 26px', background: '#FFF8DC'}}>
          {row('Minimum payment due', '$60.00', true)}
          <svg width={860} height={200} viewBox="0 0 860 200" style={{position: 'absolute', left: -40, top: -40, overflow: 'visible'}}>
            <ellipse cx={430} cy={95} rx={440} ry={92} fill="none" stroke={C.loss} strokeWidth={10} strokeLinecap="round" strokeDasharray={`${ring * 2100} 2100`} transform="rotate(-2 430 95)" />
          </svg>
        </div>
      </div>
      <Layer>
        <Stik x={400} y={980} scale={1.35} hat="visor" talk={talkAt(g)} eyes={f > shrug ? 'happy' : 'open'} mouth={f > shrug ? 'grin' : 'smile'}
          keys={[{f: 0, pose: 'present'}, {f: shrug, pose: 'shrug', dur: 8}]} />
      </Layer>
      <Note x={400} y={300} start={shrug + 4} text="60 bucks? easy." size={84} rot={-5} />
    </Paper>
  );
};

// ---------- 5. pause and guess ----------
const Guess: React.FC<{from: number}> = ({from}) => {
  const f = useCurrentFrame();
  const g = f + from;
  const {fps} = useVideoConfig();
  const pauseAt = at('pause') - from;
  const p = spring({frame: f - pauseAt, fps, config: {damping: 10, stiffness: 200}});
  const gapStart = Math.round(GAP_AT * FPS) - from;
  const reveal = at("it's", 1) - from + 8;
  const thinking = f >= gapStart && f < reveal;
  return (
    <Paper tint="#EAF3FF">
      <div style={{position: 'absolute', left: 120, top: 120, transform: `scale(${p})`, display: 'flex', gap: 18, alignItems: 'center'}}>
        <div style={{width: 120, height: 120, borderRadius: 24, background: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18}}>
          <div style={{width: 22, height: 64, background: C.white, borderRadius: 4}} /><div style={{width: 22, height: 64, background: C.white, borderRadius: 4}} />
        </div>
        <div style={{fontFamily: F.title, fontSize: 84, color: C.ink}}>GUESS FIRST!</div>
      </div>
      <div style={{position: 'absolute', left: 120, top: 300, width: 760, fontFamily: F.hand, fontSize: 50, color: C.ink, lineHeight: 1.25, opacity: interpolate(f, [at('say') - from, at('say') - from + 8], [0, 1], clamp)}}>
        <div>• you owe <b>$2,000</b></div>
        <div>• the card charges <b>24% a year</b></div>
        <div>• you pay only the <b>minimum</b> (3% of the balance)</div>
        <div style={{fontSize: 40, color: C.inkSoft, marginTop: 10}}>how long until it's gone?</div>
      </div>
      <Quiz options={[{key: 'A', text: '1 YEAR', at: at('year', 2) - 6 - from}, {key: 'B', text: '3 YEARS', at: at('three') - 4 - from}, {key: 'C', text: '12 YEARS', at: at('12', 2) - 4 - from}]}
        answer={2} countFrom={gapStart} countLen={Math.round(GAP * FPS)} revealAt={reveal} />
      <Layer>
        <Stik x={360} y={1030} scale={0.95} hat="visor" talk={talkAt(g)} eyes={thinking ? 'side' : f >= reveal ? 'wide' : 'open'} mouth={thinking ? 'flat' : f >= reveal ? 'o' : 'smile'}
          keys={[{f: 0, pose: 'present'}, {f: gapStart, pose: 'think', dur: 10}, {f: reveal, pose: 'shocked', dur: 6}]} />
      </Layer>
      {f >= gapStart && f < reveal ? <Note x={1300} y={900} start={gapStart + 4} text="comment your answer: A, B or C" size={48} color={C.inkSoft} rot={-1} /> : null}
    </Paper>
  );
};

// ---------- 6. the 12-year chart ----------
const X0 = 240, X1 = 1500, Y0 = 880, Y1 = 220; // plot box
const xm = (m: number, maxM = 144) => X0 + (m / maxM) * (X1 - X0);
const yv = (v: number, maxV = 3000) => Y0 - (v / maxV) * (Y0 - Y1);

const Axes: React.FC<{start: number; maxM: number}> = ({start, maxM}) => (
  <>
    <DrawLine pts={[[X0, Y1 - 30], [X0, Y0], [X1 + 40, Y0]]} start={start} dur={12} />
    {[0, 1000, 2000, 3000].map((v) => <text key={v} x={X0 - 20} y={yv(v) + 12} textAnchor="end" fontFamily={F.hand} fontSize={34} fill={C.inkSoft}>{usd(v)}</text>)}
    {Array.from({length: maxM / 12 + 1}).map((_, k) => (k % (maxM > 60 ? 2 : 1) === 0 ? <text key={k} x={xm(k * 12, maxM)} y={Y0 + 48} textAnchor="middle" fontFamily={F.hand} fontSize={34} fill={C.inkSoft}>{k}y</text> : null))}
  </>
);

const Chart: React.FC<{from: number}> = ({from}) => {
  const f = useCurrentFrame();
  const g = f + from;
  const grow = interpolate(f, [16, 120], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const upto = Math.max(1, Math.round(grow * MIN.months));
  const pts = MIN.pts.slice(0, upto + 1);
  const bal = pts.map((p) => [xm(p.m), yv(p.b)] as [number, number]);
  const int = pts.map((p) => [xm(p.m), yv(p.i)] as [number, number]);
  const cur = pts[pts.length - 1];
  const moreAt = at('more') - from;
  const path = (q: [number, number][]) => 'M' + q.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L');
  return (
    <Paper>
      <Layer>
        <Axes start={0} maxM={144} />
        <path d={`M${X0} ${yv(2000)} H${X1}`} stroke={C.ink} strokeWidth={4} strokeDasharray="14 12" />
        <text x={X1 - 10} y={yv(2000) - 18} textAnchor="end" fontFamily={F.hand} fontSize={38} fill={C.ink}>what you borrowed: $2,000</text>
        <path d={path(bal)} stroke={C.sky} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={path(int)} stroke={C.loss} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={xm(cur.m)} cy={yv(cur.i)} r={14} fill={C.loss} stroke={C.ink} strokeWidth={5} />
      </Layer>
      <div style={{position: 'absolute', left: 1560, top: 250, width: 330}}>
        <div style={{fontFamily: F.hand, fontSize: 40, color: C.sky}}>still owed</div>
        <div style={{fontFamily: F.title, fontSize: 64, color: C.ink}}>{usd(cur.b)}</div>
        <div style={{fontFamily: F.hand, fontSize: 40, color: C.loss, marginTop: 30}}>interest paid</div>
        <div style={{fontFamily: F.title, fontSize: 80, color: C.loss, WebkitTextStroke: `5px ${C.ink}`, paintOrder: 'stroke fill'}}>{usd(cur.i)}</div>
        <div style={{fontFamily: F.hand, fontSize: 40, color: C.inkSoft, marginTop: 30}}>month {cur.m}</div>
      </div>
      <Shout x={1020} y={150} start={moreAt} text="MORE THAN THE STUFF YOU BOUGHT" size={70} color={C.white} stroke={C.ink} rot={-2} />
      <Note x={250} y={980} start={6} text="example: $2,000 at 24%/yr, minimum = 3% of balance (at least $25)" size={34} color={C.inkSoft} rot={0} align="left" />
      <Layer><Stik x={1720} y={1050} scale={0.6} hat="visor" talk={talkAt(g)} eyes="wide" mouth="o" keys={[{f: 0, pose: 'shocked'}]} /></Layer>
    </Paper>
  );
};

// ---------- 7. VOX: where the $60 goes ----------
const VoxSplit: React.FC<{from: number}> = ({from}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const z = interpolate(f, [0, 300], [1.05, 1.16], clamp);
  const iAt = at('interest', 2) - from; // "cover the interest"
  const sAt = at('slice') - from;
  const bankAt = at('bank') - from;
  const movesAt = at('moves') - from;
  const tag = (txt: string, start: number, x: number, y: number, bg: string, rot: number, size = 64) => {
    const s = spring({frame: f - start, fps, config: {damping: 10, stiffness: 220}});
    if (f < start) return null;
    return <div style={{position: 'absolute', left: x, top: y, transform: `scale(${1.35 - 0.35 * s}) rotate(${rot}deg)`, opacity: Math.min(1, s * 2), background: bg, color: C.ink, fontFamily: F.title, fontSize: size, padding: '10px 28px', border: `6px solid ${C.ink}`, whiteSpace: 'nowrap', boxShadow: '8px 8px 0 rgba(28,27,34,0.85)'}}>{txt}</div>;
  };
  const debt = interpolate(f, [movesAt - 30, movesAt + 10], [2000, 1980], clamp);
  return (
    <AbsoluteFill style={{background: '#E9DFC8', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${z}) translateX(${interpolate(f, [0, 300], [20, -40])}px)`}}>
        <Img src={staticFile('stik/s1e01/vox-shoppers.png')} style={{width: 1920, height: 1072, objectFit: 'cover'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 55%, rgba(40,25,10,0.35) 100%)'}} />
      {tag('YOUR $60 PAYMENT', 4, 1000, 170, '#F3EBDA', -3, 64)}
      {tag('$40 → INTEREST (THE BANK)', iAt, 960, 350, '#FF8A6A', 2, 56)}
      {tag('$20 → YOUR DEBT', sAt, 1020, 520, '#F7D35A', -2, 56)}
      {f >= bankAt ? (
        <div style={{position: 'absolute', left: 1000, top: 720, background: C.ink, color: C.white, padding: '18px 34px', fontFamily: F.title, fontSize: 62, whiteSpace: 'nowrap', transform: `rotate(-1deg) scale(${spring({frame: f - bankAt, fps, config: {damping: 12, stiffness: 200}})})`}}>
          DEBT: <span style={{color: C.marker}}>{usd(debt)}</span>
        </div>
      ) : null}
      <div style={{position: 'absolute', left: 30, bottom: 22, fontFamily: F.hand, fontSize: 32, color: C.ink, background: '#F3EBDA', padding: '4px 16px', border: `4px solid ${C.ink}`, whiteSpace: 'nowrap'}}>month 1: $2,000 × 24% ÷ 12 = $40 interest · example numbers</div>
    </AbsoluteFill>
  );
};

// ---------- 8. same card, one decision ----------
const Race: React.FC<{from: number}> = ({from}) => {
  const f = useCurrentFrame();
  const g = f + from;
  const grow = interpolate(f, [10, 150], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const m = grow * 144;
  const line = (sim: typeof MIN) => {
    const q = sim.pts.filter((p) => p.m <= m).map((p) => `${xm(p.m).toFixed(1)} ${yv(p.b, 2200).toFixed(1)}`);
    return q.length > 1 ? 'M' + q.join(' L') : '';
  };
  const doneFixed = m >= FIXED.months;
  const monthsAt = at('months') - from;
  const intAt = at('$580') - from;
  const oneAt = at('decision') - from;
  return (
    <Paper>
      <Layer>
        <DrawLine pts={[[X0, Y1 - 30], [X0, Y0], [X1 + 40, Y0]]} start={0} dur={10} />
        {[0, 1000, 2000].map((v) => <text key={v} x={X0 - 20} y={yv(v, 2200) + 12} textAnchor="end" fontFamily={F.hand} fontSize={34} fill={C.inkSoft}>{usd(v)}</text>)}
        {Array.from({length: 13}).map((_, k) => (k % 2 === 0 ? <text key={k} x={xm(k * 12)} y={Y0 + 48} textAnchor="middle" fontFamily={F.hand} fontSize={34} fill={C.inkSoft}>{k}y</text> : null))}
        <path d={line(MIN)} stroke={C.loss} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={line(FIXED)} stroke={C.money} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {doneFixed ? <circle cx={xm(FIXED.months)} cy={Y0} r={16} fill={C.money} stroke={C.ink} strokeWidth={5} /> : null}
      </Layer>
      <div style={{position: 'absolute', left: 280, top: 150, fontFamily: F.hand, fontSize: 44, color: C.money}}>pay a fixed $100/month</div>
      <div style={{position: 'absolute', left: 280, top: 205, fontFamily: F.hand, fontSize: 44, color: C.loss}}>pay only the minimum</div>
      <Shout x={xm(FIXED.months) + 260} y={760} start={monthsAt} text={`${FIXED.months} MONTHS`} size={84} color={C.money} stroke={C.ink} rot={-3} />
      <Note x={xm(FIXED.months) + 260} y={850} start={intAt} text={`${usd(FIXED.interest)} interest (vs ${usd(MIN.interest)})`} size={50} marker rot={-1} />
      <Shout x={1500} y={330} start={oneAt} text="ONE DECISION." size={110} color={C.ink} rot={2} />
      <Layer><Stik x={1700} y={1050} scale={0.7} hat="visor" talk={talkAt(g)} keys={[{f: 0, pose: 'point'}, {f: oneAt, pose: 'count', dur: 8}]} /></Layer>
    </Paper>
  );
};

// ---------- 9. the twist line ----------
const Twist: React.FC<{from: number}> = ({from}) => {
  const f = useCurrentFrame();
  const g = f + from;
  const line2 = at("it's", 2) - from;
  const word = (t: string, start: number, color: string, size: number, y: number) => <Shout x={1090} y={y} start={start} text={t} size={size} color={color} />;
  return (
    <AbsoluteFill style={{background: C.ink}}>
      {word("IT'S NOT THERE TO HELP YOU", 4, C.white, 92, 300)}
      {word('PAY IT OFF.', 14, C.white, 92, 410)}
      {word("IT'S THERE TO", line2, C.white, 120, 620)}
      {word('KEEP YOU PAYING.', line2 + 10, C.scarf, 150, 770)}
      <Layer><circle cx={200} cy={900} r={230} fill={C.paper} stroke={C.scarf} strokeWidth={10} /><Stik x={200} y={1040} scale={0.85} hat="visor" talk={talkAt(g)} eyes="angry" mouth="frown" keys={[{f: 0, pose: 'arms'}, {f: line2, pose: 'facepalm', dur: 8}]} /></Layer>
    </AbsoluteFill>
  );
};

// ---------- 10. the fix ----------
const Fix: React.FC<{from: number}> = ({from}) => {
  const f = useCurrentFrame();
  const g = f + from;
  const {fps} = useVideoConfig();
  const items: [string, number][] = [['pick a fixed amount you can afford', at('pick') - from], ['higher than the minimum', at('higher') - from], ['put it on autopay', at('autopay') - from]];
  const tog = spring({frame: f - items[2][1] - 6, fps, config: {damping: 12, stiffness: 220}});
  return (
    <Paper tint="#EEF8EF">
      <Shout x={1180} y={150} start={2} text="THE FIX" size={120} color={C.money} stroke={C.ink} rot={-2} />
      {items.map(([t, s], i) => {
        const p = spring({frame: f - s, fps, config: {damping: 12, stiffness: 190}});
        return (
          <div key={i} style={{position: 'absolute', left: 780, top: 290 + i * 150, display: 'flex', alignItems: 'center', gap: 24, transform: `translateX(${(1 - p) * 80}px)`, opacity: Math.min(1, p * 1.5)}}>
            <div style={{width: 74, height: 74, borderRadius: 14, border: `${PEN}px solid ${C.ink}`, background: C.white, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.title, fontSize: 60, color: C.money}}>{f > s + 6 ? '✓' : ''}</div>
            <div style={{fontFamily: F.hand, fontSize: 64, color: C.ink, whiteSpace: 'nowrap'}}>{t}</div>
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 860, top: 760, display: 'flex', alignItems: 'center', gap: 28, opacity: f >= items[2][1] - 4 ? 1 : 0}}>
        <div style={{fontFamily: F.title, fontSize: 60, color: C.ink}}>AUTOPAY</div>
        <div style={{width: 190, height: 96, borderRadius: 48, border: `${PEN}px solid ${C.ink}`, background: tog > 0.5 ? C.money : '#CFC8BA', position: 'relative'}}>
          <div style={{position: 'absolute', top: 8, left: 10 + tog * 92, width: 70, height: 70, borderRadius: 35, background: C.white, border: `5px solid ${C.ink}`}} />
        </div>
        <div style={{fontFamily: F.title, fontSize: 60, color: C.money}}>$100</div>
      </div>
      <Layer><Stik x={400} y={1000} scale={1.35} hat="visor" talk={talkAt(g)} mouth="grin" keys={[{f: 0, pose: 'present'}, {f: items[2][1], pose: 'celebrate', dur: 8}]} eyes={f > items[2][1] ? 'happy' : 'open'} /></Layer>
    </Paper>
  );
};

// ---------- sound ----------
const SFX: {at: number; f: string; v?: number}[] = [
  {at: at("isn't") + 2, f: 'thud/thud_044a8180.wav', v: 0.8},
  {at: S.trapMenu, f: 'whoosh/whoosh_0453066f.wav', v: 0.35},
  {at: S.trapMenu + 8, f: 'pop/pop_2ca2ac61.wav', v: 0.35},
  {at: at('end', 1), f: 'boing/boing_1de73f3a.wav', v: 0.3},
  {at: at("let's") + 4, f: 'swish/swish_176d7ceb.wav', v: 0.45},
  {at: S.trap1 + 4, f: 'stamp/stamp_3de84e51.wav', v: 0.5},
  {at: at('credit') - 10, f: 'whoosh/whoosh_34ba7605.wav', v: 0.45},
  {at: S.cfpb, f: 'swish/swish_19731735.wav', v: 0.35},
  {at: S.stmt, f: 'swish/swish_2aeffeb3.wav', v: 0.35},
  {at: at('pause'), f: 'click/click_0aa006ed.wav', v: 0.6},
  ...[0, 1, 2, 3].map((k) => ({at: Math.round(GAP_AT * FPS) + k * FPS, f: 'click/click_6dd06274.wav', v: 0.55})),
  {at: at("it's", 1) + 8, f: 'chime/chime_05f7d9b6.wav', v: 0.5},
  {at: S.chart, f: 'whoosh/whoosh_416a411f.wav', v: 0.35},
  {at: at('more'), f: 'stamp/stamp_bb6f404c.wav', v: 0.45},
  {at: S.vox, f: 'swish/swish_45227812.wav', v: 0.35},
  {at: at('interest', 2), f: 'coin/coin_16e4248a.wav', v: 0.45},
  {at: at('slice'), f: 'coin/coin_1d330255.wav', v: 0.4},
  {at: S.race, f: 'whoosh/whoosh_7150994d.wav', v: 0.35},
  {at: at('months'), f: 'chime/chime_597eb48e.wav', v: 0.45},
  {at: at('decision'), f: 'stamp/stamp_3de84e51.wav', v: 0.45},
  {at: S.twist, f: 'thud/thud_18db6860.wav', v: 0.5},
  {at: at("it's", 2), f: 'thud/thud_28569e86.wav', v: 0.5},
  {at: S.fix, f: 'swish/swish_176d7ceb.wav', v: 0.35},
  {at: at('autopay') + 6, f: 'click/click_6f9efa00.wav', v: 0.6},
  {at: S.back, f: 'whoosh/whoosh_0453066f.wav', v: 0.35},
  {at: S.back + 14, f: 'rubberstamp/rubberstamp_f65de1b6.wav', v: 0.5},
];

export const Segment1: React.FC = () => {
  const gapF = Math.round(GAP_AT * FPS);
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <Scene from={0} to={S.trapMenu}><Mousetrap /></Scene>
      <Scene from={S.trapMenu} to={S.trap1} dir="up"><Menu from={S.trapMenu} pulse={99} zoomAt={at("let's") + 4} /></Scene>
      <Scene from={S.trap1} to={S.cfpb}><CardScene from={S.trap1} /></Scene>
      <Scene from={S.cfpb} to={S.stmt} dir="up"><Cfpb from={S.cfpb} /></Scene>
      <Scene from={S.stmt} to={S.quiz}><Statement from={S.stmt} /></Scene>
      <Scene from={S.quiz} to={S.chart} dir="up"><Guess from={S.quiz} /></Scene>
      <Scene from={S.chart} to={S.vox}><Chart from={S.chart} /></Scene>
      <Scene from={S.vox} to={S.race} dir="up"><VoxSplit from={S.vox} /></Scene>
      <Scene from={S.race} to={S.twist}><Race from={S.race} /></Scene>
      <Scene from={S.twist} to={S.fix} dir="up"><Twist from={S.twist} /></Scene>
      <Scene from={S.fix} to={S.back}><Fix from={S.fix} /></Scene>
      <Scene from={S.back} to={SEG1_FRAMES} dir="up"><Menu from={S.back} done={1} pulse={1} /></Scene>
      {/* trap header, persistent while we are inside trap #1 */}
      <Sequence from={S.cfpb} durationInFrames={S.twist - S.cfpb}><TrapHeader n={1} title="The Minimum Payment" from={0} /></Sequence>
      <Sequence from={S.fix} durationInFrames={S.back - S.fix}><TrapHeader n={1} title="The Minimum Payment" from={0} /></Sequence>
      {/* voice, split around the countdown gap */}
      <Sequence from={0} durationInFrames={gapF}><Audio src={staticFile('stik/s1e01/vo.mp3')} /></Sequence>
      <Sequence from={gapF + Math.round(GAP * FPS)}><Audio src={staticFile('stik/s1e01/vo.mp3')} trimBefore={gapF} /></Sequence>
      <Audio src={staticFile('stik/s1e01/music.mp3')} volume={(f) => interpolate(f, [0, 20, gapF - 10, gapF, gapF + 120, gapF + 135, SEG1_FRAMES - 45, SEG1_FRAMES], [0, 0.13, 0.13, 0.05, 0.05, 0.13, 0.13, 0], clamp)} />
      {SFX.map((s, i) => (
        <Sequence key={i} from={s.at} durationInFrames={90}><Audio src={staticFile(`sfx/library/${s.f}`)} volume={s.v ?? 0.4} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
