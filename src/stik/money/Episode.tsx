import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {clamp} from '../../engine/util';
import {C, F, PEN} from '../theme';
import {Stik} from '../Stik';
import {Coin, DrawLine, Layer, Note, Paper, Shout} from '../kit';
import {BrowserShot} from '../web';
import {Quiz} from '../quiz';
import {Captions} from '../captions';
import {CoinStacks3D} from '../three';
import {PoseKey} from '../poses';
import {CAP_WORDS, EP_FRAMES, PIECES, at, gapsIn, gestures, pEnd, pStart, talkAt} from './data';
import {Board, CalcCard, Crowd, FLOOR, MoneyMeter, Tag, TwistLine, VoxPlate, WayHeader, WAYS} from './kit';

export {EP_FRAMES};
const OVER = 9;
const usd = (n: number) => '$' + Math.round(n).toLocaleString('en-US');

// ---------------------------------------------------------------- shot plumbing
type Shot = {from: number; to: number; el: (from: number, to: number) => React.ReactNode; dir?: 'left' | 'up' | 'zoom' | 'none'; noCaps?: boolean; way?: number};
const Push: React.FC<{dir: 'left' | 'up' | 'zoom' | 'none'; children: React.ReactNode}> = ({dir, children}) => {
  const f = useCurrentFrame();
  if (dir === 'none') return <AbsoluteFill>{children}</AbsoluteFill>;
  const t = interpolate(f, [0, OVER], [1, 0], {...clamp, easing: Easing.bezier(0.6, 0, 0.2, 1)});
  const tr = dir === 'left' ? `translateX(${t * 1920}px)` : dir === 'up' ? `translateY(${t * 1080}px)` : `scale(${1 + t * 0.25})`;
  return <AbsoluteFill style={{transform: tr, opacity: dir === 'zoom' ? 1 - t : 1, boxShadow: t > 0 && dir !== 'zoom' ? '-30px 0 60px rgba(0,0,0,0.25)' : undefined}}>{children}</AbsoluteFill>;
};

/** Stik that talks and gestures by himself between two global frames. */
const Host: React.FC<{from: number; to: number; x: number; y?: number; scale?: number; keys?: PoseKey[]; eyes?: 'open' | 'happy' | 'wide' | 'side' | 'angry'; mouth?: 'smile' | 'grin' | 'o' | 'smirk' | 'frown'; flip?: boolean; hat?: 'visor' | 'none' | 'crown' | 'grad'; hold?: React.ReactNode; seed?: number}> = ({from, to, x, y = FLOOR, scale = 1.15, keys, eyes = 'open', mouth = 'smile', flip, hat = 'visor', hold, seed = 0}) => {
  const f = useCurrentFrame();
  const k = React.useMemo(() => keys ?? gestures(from, to, seed), [keys, from, to, seed]);
  return <Stik x={x} y={y} scale={scale} hat={hat} talk={talkAt(f + from)} keys={k} eyes={eyes} mouth={mouth} flip={flip} hold={hold} seed={seed + 1} />;
};

const BoardZoom = (way: number, done: number) => (from: number, to: number) => <Board done={done} focus={way} zoomTo={way} zoomAt={to - from - 14} popAt={-30} />;

// ---------------------------------------------------------------- reusable little scenes
const GuessScene: React.FC<{from: number; q: string; opts: [string, string, string]; answer: number; gap: {at: number; len: number}; optsAt: number; reveal?: number; sub?: string}> = ({from, q, opts, answer, gap, optsAt, reveal, sub}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: f, fps, config: {damping: 10, stiffness: 200}});
  const rv = reveal ?? gap.at + gap.len - from + 2;
  const thinking = f >= gap.at - from && f < rv;
  return (
    <Paper tint="#EAF3FF">
      <div style={{position: 'absolute', left: 90, top: 140, transform: `scale(${p})`, transformOrigin: 'left center', display: 'flex', gap: 18, alignItems: 'center'}}>
        <div style={{width: 110, height: 110, borderRadius: 22, background: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16}}>
          <div style={{width: 20, height: 58, background: C.white, borderRadius: 4}} /><div style={{width: 20, height: 58, background: C.white, borderRadius: 4}} />
        </div>
        <div style={{fontFamily: F.title, fontSize: 80, color: C.ink}}>GUESS FIRST!</div>
      </div>
      <div style={{position: 'absolute', left: 95, top: 290, width: 820, fontFamily: F.hand, fontSize: 58, lineHeight: 1.15, color: C.ink}}>{q}</div>
      {sub ? <div style={{position: 'absolute', left: 95, top: 500, width: 560, fontFamily: F.hand, fontSize: 38, color: C.inkSoft}}>{sub}</div> : null}
      <Quiz options={opts.map((t, i) => ({key: 'ABC'[i], text: t, at: optsAt + i * 7}))} answer={answer} countFrom={gap.at - from} countLen={gap.len} revealAt={rv} />
      <Layer><Stik x={810} y={FLOOR} scale={0.8} hat="visor" talk={talkAt(f + from)} eyes={thinking ? 'side' : f >= rv ? 'wide' : 'open'} mouth={thinking ? 'smirk' : f >= rv ? 'grin' : 'smile'} keys={[{f: 0, pose: 'explain'}, {f: gap.at - from, pose: 'think', dur: 10}, {f: rv, pose: 'hype', dur: 6}]} /></Layer>
      {thinking ? <Note x={1340} y={820} start={gap.at - from + 3} text="comment your answer: A, B or C!" size={44} color={C.inkSoft} rot={-1} /> : null}
    </Paper>
  );
};

/** Stik on paper with a few hand-written notes that land on cue. */
const Talk: React.FC<{from: number; to: number; notes?: {t: string; at: number; x?: number; y?: number; size?: number; marker?: boolean; color?: string; rot?: number}[]; shouts?: {t: string; at: number; x?: number; y?: number; size?: number; color?: string; rot?: number}[]; tint?: string; stikX?: number; children?: React.ReactNode; keys?: PoseKey[]; eyes?: 'open' | 'happy' | 'wide'; hat?: 'visor' | 'crown' | 'grad' | 'none'}> = ({from, to, notes = [], shouts = [], tint, stikX = 420, children, keys, eyes, hat}) => (
  <Paper tint={tint}>
    {children}
    {notes.map((n, i) => <Note key={i} x={n.x ?? 1250} y={n.y ?? 250 + i * 130} start={n.at - from} text={n.t} size={n.size ?? 74} marker={n.marker} color={n.color} rot={n.rot ?? (i % 2 ? 2 : -2)} />)}
    {shouts.map((n, i) => <Shout key={i} x={n.x ?? 1250} y={n.y ?? 300} start={n.at - from} text={n.t} size={n.size ?? 120} color={n.color ?? C.scarf} stroke={C.ink} rot={n.rot ?? -3} />)}
    <Layer><Host from={from} to={to} x={stikX} keys={keys} eyes={eyes} hat={hat} /></Layer>
  </Paper>
);

// ---------------------------------------------------------------- drawn props
const Bed: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-260} y={-60} width={520} height={90} rx={14} fill="#9FB8FF" stroke={C.ink} strokeWidth={PEN} />
    <rect x={-280} y={-150} width={40} height={210} rx={10} fill="#D9A55B" stroke={C.ink} strokeWidth={PEN} />
    <rect x={-235} y={-95} width={120} height={50} rx={22} fill={C.white} stroke={C.ink} strokeWidth={7} />
  </g>
);
const Desk: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-240} y={-20} width={480} height={30} rx={6} fill="#D9A55B" stroke={C.ink} strokeWidth={PEN} />
    <path d="M-210 10 V150 M210 10 V150" stroke={C.ink} strokeWidth={PEN} />
    <rect x={-90} y={-160} width={180} height={120} rx={10} fill={C.white} stroke={C.ink} strokeWidth={PEN} />
    <path d="M-40 -20 H40" stroke={C.ink} strokeWidth={PEN} />
  </g>
);
const Clock: React.FC<{x: number; y: number; r?: number; speed?: number}> = ({x, y, r = 110, speed = 1}) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={C.white} stroke={C.ink} strokeWidth={PEN} />
      {Array.from({length: 12}).map((_, i) => <path key={i} d={`M0 ${-r + 12} V${-r + 26}`} stroke={C.ink} strokeWidth={5} transform={`rotate(${i * 30})`} />)}
      <path d={`M0 0 V${-r * 0.75}`} stroke={C.loss} strokeWidth={8} strokeLinecap="round" transform={`rotate(${f * 6 * speed})`} />
      <path d={`M0 0 V${-r * 0.5}`} stroke={C.ink} strokeWidth={10} strokeLinecap="round" transform={`rotate(${f * 0.5 * speed})`} />
    </g>
  );
};
const Candle: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-22} y={-10} width={44} height={56} rx={8} fill="#F3E9FF" stroke={C.ink} strokeWidth={5} />
      <path d="M0 -10 V-22" stroke={C.ink} strokeWidth={4} />
      <path d={`M0 -24 C${-9 + Math.sin(f / 3) * 2} -34 -4 -48 0 -54 C4 -48 ${9 + Math.sin(f / 4) * 2} -34 0 -24 Z`} fill={C.gold} stroke={C.ink} strokeWidth={3} />
    </g>
  );
};
const Laptop: React.FC = () => (
  <g transform="translate(-10 -40)"><rect x={-70} y={-80} width={140} height={90} rx={8} fill="#DDE6FF" stroke={C.ink} strokeWidth={6} /><path d="M-90 16 H90 L80 4 H-80 Z" fill={C.white} stroke={C.ink} strokeWidth={6} /></g>
);

// ---------------------------------------------------------------- the episode
const SIM = (start: number, rate: number, years: number) => Array.from({length: years}).map((_, i) => start * Math.pow(1 + rate, i + 1));

const buildShots = (): Shot[] => {
  const S: Shot[] = [];
  const add = (from: number, to: number, el: Shot['el'], extra: Partial<Shot> = {}) => { if (to - from > 4) S.push({from, to, el, ...extra}); };
  const P = (i: number) => [pStart(i), pEnd(i)] as const;

  // ================= INTRO (piece 0)
  {
    const [a, b] = P(0);
    const s1 = at(0, 'and someone else'), s2 = at(0, 'same planet'), s3 = at(0, "so what's"), s4 = at(0, 'because every'), s5 = at(0, "i'm stik");
    add(a, s1, (from) => (
      <Paper tint="#1E2140">
        <Layer>
          {Array.from({length: 40}).map((_, i) => <circle key={i} cx={(i * 397) % 1920} cy={(i * 211) % 700} r={2 + (i % 3)} fill="#FFF6C8" opacity={0.7} />)}
          <circle cx={1650} cy={170} r={80} fill="#FFF3B0" />
          <g transform="translate(700 700) scale(1.6) translate(-700 -700)"><Bed x={760} y={760} />
          <g transform="translate(985 692) rotate(-90)"><Stik x={0} y={0} scale={0.8} hat="none" eyes="closed" mouth="smile" pose={{lean: 0, head: 0, aL: -10, eL: 5, aR: 10, eR: -5, lL: -4, kL: 0, lR: 4, kR: 0, dy: 0, lookX: 0, lookY: 0}} /></g></g>
          {Array.from({length: 10}).map((_, i) => <Coin key={i} x={1180 + (i % 5) * 120} y={((useCurrentFrame() * (3 + (i % 3)) + i * 90) % 760) - 40} r={30} seed={i} />)}
        </Layer>
        <Shout x={1400} y={820} start={8} text="ZZZ... +$$$" size={90} color={C.gold} stroke={C.ink} rot={-4} />
      </Paper>
    ), {dir: 'zoom'});
    add(s1, s2, (from, to) => (
      <Paper tint="#F4EFE4">
        <Layer><Desk x={1000} y={700} /><Clock x={1500} y={260} r={120} speed={6} /><Stik x={760} y={FLOOR} scale={1.1} hat="visor" eyes="closed" mouth="frown" talk={talkAt(useCurrentFrame() + from)} keys={[{f: 0, pose: 'sad'}]} /></Layer>
        <Shout x={1480} y={520} start={at(0, 'twelve hours') - from} text="12 HOURS A DAY" size={90} color={C.ink} rot={3} />
        <Shout x={1460} y={680} start={at(0, 'still broke') - from} text="STILL BROKE" size={110} color={C.loss} stroke={C.ink} rot={-4} />
      </Paper>
    ));
    add(s2, s3, () => (
      <Paper>
        <Shout x={960} y={180} start={2} text="SAME PLANET." size={110} color={C.ink} />
        <Shout x={960} y={340} start={at(0, 'same 24') - s2} text="SAME 24 HOURS." size={140} color={C.scarf} stroke={C.ink} rot={-2} />
        <Layer><Clock x={960} y={620} r={150} speed={20} /></Layer>
      </Paper>
    ), {dir: 'up'});
    add(s3, s4, (from, to) => (
      <Talk from={from} to={to} notes={[{t: 'luck? ✗', at: at(0, 'luck'), y: 230, color: C.inkSoft}, {t: 'working harder? ✗', at: at(0, 'how hard'), y: 360, color: C.inkSoft}]}
        shouts={[{t: 'HOW', at: at(0, 'how', 2), y: 600, size: 260, color: C.money}]} />
    ));
    add(s4, s5, (from) => <Board popAt={4} focus={useCurrentFrame() + from >= at(0, 'richest') ? 11 : undefined} />, {dir: 'zoom'});
    add(s5, b, (from, to) => (
      <Talk from={from} to={to} tint="#FFF3D6" shouts={[{t: 'THE MONEY BOARD', at: at(0, 'money board'), y: 330, size: 110, color: C.ink, rot: -2}, {t: "LET'S GO!", at: at(0, "let's go"), y: 560, size: 150, color: C.scarf}]} keys={[{f: 0, pose: 'wave'}, {f: at(0, 'money board') - from, pose: 'present', dur: 8}, {f: at(0, "let's go") - from, pose: 'hype', dur: 6}]} eyes="happy" />
    ));
  }

  // ================= helpers for ways
  const meter = (piece: number, i: number, vals: [number, number, number], labels: [string, string, string], anchors: [string, string, string], mistake: string, mAnchor: string, fix?: string, fAnchor?: string) => {
    const [a, b] = P(piece);
    add(a, b, (from) => <MoneyMeter i={i} vals={vals} labels={labels} at={anchors.map((p) => at(piece, p) - from) as [number, number, number]} mistake={mistake} mistakeAt={at(piece, mAnchor) - from} fix={fix} fixAt={fAnchor ? at(piece, fAnchor) - from : undefined} from={from} />, {dir: 'up', way: i});
  };
  const zoomIn = (piece: number, way: number, done: number, until: string) => {
    const a = pStart(piece);
    const z = Math.max(a + 30, at(piece, until));
    add(a, z, BoardZoom(way, done), {dir: 'zoom', noCaps: false});
    return z;
  };

  // ================= WAY 1: a job (piece 1) + meter (2)
  {
    const p = 1; const [, b] = P(p);
    const z = zoomIn(p, 0, 0, 'you sell');
    const c1 = at(p, "let's do"), c2 = at(p, "but here's"), c3 = at(p, 'and you need'), c4 = at(p, 'a job pays'), c5 = at(p, "that doesn't");
    add(z, c1, (from, to) => <VoxPlate src="stik/money/vox/job.png" dur={to - from}><Tag text="YOU SELL YOUR TIME" at={4} x={1120} y={170} bg="#F7D35A" /><Tag text="SAFE" at={at(p, 'safe') - from} x={1200} y={360} /><Tag text="SIMPLE" at={at(p, 'simple') - from} x={1260} y={480} /><Tag text="PAID EVERY MONTH" at={at(p, 'money shows') - from} x={1140} y={600} bg="#9AE0B4" /></VoxPlate>, {way: 0});
    add(c1, c2, (from, to) => (
      <Paper><CalcCard title="THE JOB MATH" rows={[{l: 'pay per hour', r: '$15', at: at(p, 'an hour') - from}, {l: 'hours per week', r: '× 40', at: at(p, 'a week') - from}, {l: 'weeks per year', r: '× 52', at: at(p, 'weeks') - from}, {l: 'per year', r: usd(15 * 40 * 52), at: at(p, 'a year') - from, tone: 'total'}]} x={980} y={120} />
        <Note x={1370} y={800} start={at(p, 'not bad') - from} text="not bad!" size={70} marker rot={-3} />
        <Layer><Host from={from} to={to} x={430} /></Layer></Paper>
    ), {way: 0});
    const g = gapsIn(p)[0];
    if (g) add(c2, c3, (from) => <GuessScene from={from} q="How many hours are there in a whole year?" opts={['2,080', '5,000', '8,760']} answer={2} gap={g} optsAt={at(p, 'how many') - from + 10} sub="(24 hours × 365 days)" />, {way: 0, dir: 'up'});
    add(c3, c4, (from, to) => {
      const sleep = 8 * 365, work = 40 * 52, rest = 24 * 365 - sleep - work;
      const bar = (lab: string, v: number, col: string, k: number, atF: number) => {
        const f = useCurrentFrame();
        const w = interpolate(f, [atF, atF + 15], [0, (v / 8760) * 1150], clamp);
        return <g key={k}><rect x={640} y={190 + k * 130} width={w} height={84} rx={12} fill={col} stroke={C.ink} strokeWidth={6} /><text x={620} y={245 + k * 130} textAnchor="end" fontFamily={F.hand} fontSize={44} fill={C.ink}>{lab}</text><text x={660 + w} y={248 + k * 130} fontFamily={F.title} fontSize={44} fill={C.ink}>{v.toLocaleString('en-US')} h</text></g>;
      };
      return (
        <Paper>
          <Layer>{bar('sleep (8h/day)', sleep, '#B9C7FF', 0, 4)}{bar('work (40h/week)', work, C.scarf, 1, 14)}{bar('everything else', rest, '#C9F0D6', 2, 24)}</Layer>
          <Shout x={1200} y={700} start={at(p, 'ceiling') - from} text="CEILING = YOUR TIME" size={110} color={C.loss} stroke={C.ink} rot={-2} />
          <Layer><Host from={from} to={to} x={250} scale={0.95} /></Layer>
        </Paper>
      );
    }, {way: 0});
    add(c4, c5, (from) => <TwistLine from={from} lines={[{t: 'A JOB PAYS FOR YOUR HOURS.', at: 4, size: 90}, {t: "AND HOURS DON'T GROW.", at: at(p, 'one thing') - from, color: C.scarf, size: 110}]} />, {noCaps: true, dir: 'up'});
    add(c5, b, (from, to) => (
      <Talk from={from} to={to} shouts={[{t: 'STARTING POINT', at: at(p, 'starting point'), y: 300, size: 120, color: C.money}, {t: 'NOT THE FINISH LINE', at: at(p, 'finish line'), y: 470, size: 90, color: C.ink}]}>
        <Layer><path d="M1000 700 H1800" stroke={C.ink} strokeWidth={10} strokeDasharray="30 20" /><path d="M1700 520 V700" stroke={C.ink} strokeWidth={8} /><path d="M1700 520 L1790 545 L1700 570 Z" fill={C.scarf} stroke={C.ink} strokeWidth={5} /></Layer>
      </Talk>
    ), {way: 0});
  }
  meter(2, 0, [1, 2, 2], ['almost nothing', 'weeks', 'your hours'], ['almost nothing', 'weeks', 'ceiling'], 'Treating the paycheck like the plan.', 'classic mistake', "It's the fuel for the plan.", 'fuel');

  // ================= WAY 2: paid more per hour (3) + meter (4)
  {
    const p = 3; const [, b] = P(p);
    const z = zoomIn(p, 1, 1, "here's something");
    const c1 = at(p, 'if 1'), c2 = at(p, 'look what'), c3 = at(p, 'how do you');
    add(z, c1, (from, to) => <Talk from={from} to={to} notes={[{t: 'hard work', at: at(p, 'hard work'), y: 260, size: 90, color: C.inkSoft}]} shouts={[{t: 'HARD-TO-REPLACE', at: at(p, 'replace'), y: 470, size: 120, color: C.scarf}, {t: 'WORK', at: at(p, 'replace') + 8, y: 610, size: 120, color: C.ink}]}>
      <Layer>{useCurrentFrame() + from >= at(p, 'replace') - 4 ? <path d="M1080 262 L1420 262" stroke={C.loss} strokeWidth={12} strokeLinecap="round" /> : null}</Layer>
    </Talk>, {way: 1});
    add(c1, c2, (from, to) => (
      <Paper>
        <Layer>
          <Crowd n={1000} x={110} y={240} w={760} h={470} start={at(p, 'if 1') - from} per={30} />
          <Crowd n={10} x={1180} y={300} w={520} h={260} start={at(p, 'only ten') - from} color={C.scarf} />
        </Layer>
        <Shout x={490} y={170} start={at(p, 'if 1') - from} text="1,000 CAN DO IT" size={70} color={C.ink} />
        <Shout x={1440} y={170} start={at(p, 'only ten') - from} text="ONLY 10 CAN" size={70} color={C.ink} />
        <Tag text="$15 / hour" at={at(p, 'cheap') - from} x={330} y={740} bg="#DAD4C6" size={64} />
        <Tag text="$150 / hour" at={at(p, 'gold') - from} x={1250} y={640} bg={C.gold} size={76} rot={2} />
      </Paper>
    ), {way: 1, dir: 'up'});
    add(c2, c3, (from, to) => <Paper><CalcCard title="A SMALL JUMP" rows={[{l: 'old pay', r: '$15/h', at: 6}, {l: 'new pay', r: '$18/h', at: at(p, '$18') - from, tone: 'plus'}, {l: 'raise', r: '+20%', at: at(p, '20 %') - from, tone: 'plus'}, {l: '$3 × 40 h × 52 weeks', r: '+' + usd(3 * 40 * 52), at: at(p, 'same hours') - from, tone: 'total'}]} x={980} y={130} /><Layer><Host from={from} to={to} x={430} /></Layer></Paper>, {way: 1});
    add(c3, b, (from, to) => <Talk from={from} to={to} notes={[{t: '1. learn a rare, useful skill', at: at(p, 'learn a skill'), x: 1220, y: 220, size: 60}, {t: '2. prove it', at: at(p, 'prove it'), x: 1220, y: 340, size: 60}, {t: '3. ask!', at: at(p, 'and then ask'), x: 1220, y: 460, size: 72, marker: true}, {t: 'worst case: they say no', at: at(p, 'worst they'), x: 1220, y: 580, size: 50, color: C.inkSoft}]} shouts={[{t: 'YOUR MOVE: 1 SKILL THIS YEAR', at: at(p, 'your move'), y: 740, size: 64, color: C.money}]} />, {way: 1});
  }
  meter(4, 1, [2, 3, 4], ['time + maybe a course', 'months', 'way higher'], ['cost you', 'pay off', 'ceiling'], 'Waiting for someone to notice you.', 'biggest mistake', 'Nobody is coming. Ask!', 'nobody');

  // ================= WAY 3: freelancing (5) + meter (6)
  {
    const p = 5; const [, b] = P(p);
    const z = zoomIn(p, 2, 2, 'instead of');
    const c1 = at(p, 'say you'), c2 = at(p, 'but careful'), c3 = at(p, 'freelancing is a job'), c4 = at(p, "and that's exactly");
    add(z, c1, (from, to) => (
      <Paper>
        <Layer>
          {[0, 1, 2].map((k) => <g key={k}><Stik x={1250 + k * 220} y={720} scale={0.6} hat="none" pose={{lean: 0, head: 0, aL: -14, eL: 10, aR: 40, eR: 60, lL: -7, kL: 1, lR: 7, kR: -1, dy: 0, lookX: -0.5, lookY: 0}} seed={k + 5} /><path d={`M${1250 + k * 220} 560 Q${1000 - k * 40} ${470 - k * 30} 700 520`} stroke={C.money} strokeWidth={6} fill="none" strokeDasharray="14 12" opacity={useCurrentFrame() > 10 + k * 8 ? 1 : 0} /></g>)}
          <Host from={from} to={to} x={560} hold={<Laptop />} />
        </Layer>
        <Shout x={1470} y={210} start={6} text="CLIENTS" size={90} color={C.ink} />
        <Note x={1470} y={330} start={at(p, 'by the project') - from} text="paid by the project" size={60} marker />
      </Paper>
    ), {way: 2});
    add(c1, c2, (from, to) => <Paper><CalcCard title="ONE LOGO" rows={[{l: 'the client pays', r: '$300', at: at(p, '$300') - from, tone: 'plus'}, {l: 'it takes you', r: '3 hours', at: at(p, 'takes you') - from}, {l: 'per hour', r: '$100', at: at(p, '$100 an') - from, tone: 'total'}]} x={980} y={150} /><Layer><Host from={from} to={to} x={430} eyes="happy" /></Layer></Paper>, {way: 2});
    add(c2, c3, (from, to) => (
      <Talk from={from} to={to} stikX={960} notes={[{t: 'finding clients', at: at(p, 'finding clients'), x: 420, y: 260, size: 64}, {t: 'sending emails', at: at(p, 'sending emails'), x: 1480, y: 300, size: 64}, {t: 'waiting to get paid', at: at(p, 'waiting'), x: 960, y: 140, size: 64}]} shouts={[{t: 'HIDDEN HOURS', at: at(p, 'hidden hours'), x: 960, y: 760, size: 96, color: C.loss}]}>
        <Layer><Clock x={420} y={460} r={80} speed={8} /><Clock x={1480} y={500} r={80} speed={8} /></Layer>
      </Talk>
    ), {way: 2, dir: 'up'});
    add(c3, c4, (from, to) => {
      const f = useCurrentFrame() + from;
      const hat = f >= at(p, 'sales') ? 'visor' : f >= at(p, 'accountant') ? 'grad' : 'crown';
      const label = f >= at(p, 'sales') ? 'SALES TEAM' : f >= at(p, 'accountant') ? 'ACCOUNTANT' : f >= at(p, 'boss') ? 'BOSS' : 'YOU';
      return <Talk from={from} to={to} stikX={700} hat={hat as 'visor'} shouts={[{t: label, at: f >= at(p, 'sales') ? at(p, 'sales') : f >= at(p, 'accountant') ? at(p, 'accountant') : at(p, 'boss'), x: 1350, y: 420, size: 140, color: C.scarf}]} />;
    }, {way: 2});
    add(c4, b, (from) => <TwistLine from={from} lines={[{t: 'IT TEACHES YOU THE', at: 4, size: 80}, {t: '#1 MONEY SKILL:', at: 12, size: 90}, {t: 'SELLING.', at: at(p, 'selling') - from, color: C.money, size: 170}]} />, {noCaps: true, dir: 'up'});
  }
  meter(6, 2, [1, 3, 3], ['a laptop + a skill', 'weeks', 'your hours (but pricier)'], ['cheap', 'first dollar', 'ceiling'], "Charging too little because you're nervous.", 'mistake number', 'Your price tells people how good you are.', 'your price');

  // ================= WAY 4: flipping (7) + meter (8)
  {
    const p = 7; const [, b] = P(p);
    const z = zoomIn(p, 3, 3, 'buy something');
    const c1 = at(p, 'like this'), c2 = at(p, 'okay'), c3 = at(p, 'not crazy'), c4 = at(p, "profit isn't");
    add(z, c1, (from, to) => <VoxPlate src="stik/money/vox/flip.png" dur={to - from}><Tag text="BUY CHEAP" at={at(p, 'buy something') - from} x={1180} y={180} /><Tag text="MAKE IT BETTER" at={at(p, 'make it better') - from} x={1140} y={330} bg="#8FD6F0" /><Tag text="SELL FOR MORE" at={at(p, 'sell it for more') - from} x={1200} y={480} bg="#9AE0B4" /></VoxPlate>, {way: 3});
    add(c1, c2, (from, to) => <Paper><CalcCard title="THE OLD BIKE" rows={[{l: 'you buy it', r: '−$40', at: at(p, 'you buy') - from, tone: 'minus'}, {l: 'parts', r: '−$10', at: at(p, 'parts') - from, tone: 'minus'}, {l: 'you sell it', r: '+$120', at: at(p, 'and sell') - from, tone: 'plus'}]} x={980} y={150} /><Layer><Host from={from} to={to} x={430} /></Layer></Paper>, {way: 3});
    const g = gapsIn(p)[0];
    if (g) add(c2, c3, (from) => <GuessScene from={from} q="It took you 4 hours. How much did you make per hour?" opts={['$30', '$17.50', '$70']} answer={1} gap={g} optsAt={at(p, 'how much') - from} sub="$120 − $40 − $10 = $70 profit ÷ 4 hours" />, {way: 3, dir: 'up'});
    add(c3, c4, (from, to) => <Talk from={from} to={to} shouts={[{t: 'BUSINESS BRAIN', at: at(p, 'business thinks'), y: 330, size: 130, color: C.money}, {t: 'UNLOCKED!', at: at(p, 'business thinks') + 10, y: 490, size: 110, color: C.ink}]} eyes="happy" />, {way: 3});
    add(c4, b, (from) => <TwistLine from={from} lines={[{t: "PROFIT ISN'T WHAT", at: 4, size: 100}, {t: 'YOU SELL IT FOR.', at: 10, size: 100}, {t: "IT'S WHAT'S LEFT.", at: at(p, "it's what's left") - from, color: C.money, size: 140}]} />, {noCaps: true, dir: 'up'});
  }
  meter(8, 3, [2, 1, 2], ['a little cash', 'days', 'your time + your eye'], ['little cash', 'days', 'ceiling'], 'Forgetting the hidden costs.', 'classic mistake', 'Fuel, fees, your hours: count them!', 'always count');

  // ================= WAY 5: service business (9) + meter (10)
  {
    const p = 9; const [, b] = P(p);
    const z = zoomIn(p, 4, 4, 'this is where');
    const c1 = at(p, 'you charge'), c2 = at(p, 'now imagine'), c3 = at(p, 'notice what');
    add(z, c1, (from, to) => <VoxPlate src="stik/money/vox/service.png" dur={to - from}><Tag text="THIS IS WHERE THINGS CHANGE" at={4} x={60} y={60} bg={C.gold} size={54} /><Tag text="OTHER PEOPLE DO SOME OF THE WORK" at={at(p, 'other people') - from} x={170} y={880 - 120} bg="#F3EBDA" size={52} rot={1} /></VoxPlate>, {way: 4});
    add(c1, c2, (from, to) => {
      const f = useCurrentFrame() + from;
      const box = (x: number, y: number, t: string, v: string, col: string, on: number) => (f >= on ? <g transform={`translate(${x} ${y}) scale(${spring({frame: f - on, fps: 30, config: {damping: 12, stiffness: 200}})})`}><rect x={-190} y={-80} width={380} height={160} rx={18} fill={col} stroke={C.ink} strokeWidth={PEN} /><text y={-15} textAnchor="middle" fontFamily={F.hand} fontSize={44} fill={C.ink}>{t}</text><text y={52} textAnchor="middle" fontFamily={F.title} fontSize={64} fill={C.ink}>{v}</text></g> : null);
      return (
        <Paper><Layer>
          {box(330, 440, 'customer pays', '$40/h', C.white, at(p, 'you charge'))}
          {f >= at(p, 'pay a cleaner') ? <path d="M520 420 L880 260" stroke={C.ink} strokeWidth={8} markerEnd="" /> : null}
          {f >= at(p, 'for you') - 6 ? <path d="M520 460 L880 640" stroke={C.ink} strokeWidth={8} /> : null}
          {box(1080, 260, 'the cleaner gets', '$25', '#DDF1FB', at(p, 'pay a cleaner'))}
          {box(1080, 640, 'you keep', '$15', C.gold, at(p, 'for you') - 6)}
          <Host from={from} to={to} x={1600} scale={0.95} />
        </Layer></Paper>
      );
    }, {way: 4, dir: 'up'});
    add(c2, c3, (from, to) => <Paper><Layer><Crowd n={5} x={140} y={240} w={620} h={260} start={at(p, 'five cleaners') - from} color={C.sky} /></Layer><CalcCard title="FIVE CLEANERS" rows={[{l: 'cleaners', r: '5', at: at(p, 'five cleaners') - from}, {l: 'hours each per week', r: '× 30', at: at(p, '30 hours') - from}, {l: 'you keep per hour', r: '× $15', at: at(p, '30 hours') - from + 12}, {l: 'per week (before costs)', r: usd(5 * 30 * 15), at: at(p, 'a week', 2) - from, tone: 'total'}]} x={950} y={130} /></Paper>, {way: 4});
    add(c3, b, (from) => <TwistLine from={from} lines={[{t: 'YOUR INCOME STOPPED', at: at(p, 'your income') - from, size: 96}, {t: 'DEPENDING ONLY ON', at: at(p, 'your income') - from + 8, size: 96}, {t: 'YOUR OWN HOURS.', at: at(p, 'own hours') - from, color: C.scarf, size: 120}, {t: 'JOB → BUSINESS', at: at(p, 'real line') - from, color: C.money, size: 110}]} />, {noCaps: true, dir: 'up'});
  }
  meter(10, 4, [3, 4, 4], ['some money + trust', 'months', 'jumps'], ['needs some', 'first profit', 'ceiling'], 'Hiring before you have enough customers.', 'mistake', 'Customers first, team second.', 'customers first');

  // ================= WAY 6: products (11) + meter (12)
  {
    const p = 11; const [, b] = P(p);
    const z = zoomIn(p, 5, 5, 'make something');
    const c1 = at(p, 'guess time'), c2 = at(p, 'products are');
    add(z, c1, (from, to) => (
      <Paper>
        <Layer>{Array.from({length: 7}).map((_, k) => <Candle key={k} x={180 + k * 80} y={300 + (k % 2) * 14} s={1.2} />)}<Host from={from} to={to} x={430} /></Layer>
        <Note x={420} y={180} start={at(p, 'again and again') - from} text="make once, sell again and again" size={50} marker />
        <CalcCard title="ONE CANDLE" rows={[{l: 'costs you', r: '−$4', at: at(p, 'costs you') - from, tone: 'minus'}, {l: 'you sell it for', r: '+$15', at: at(p, 'sell it for') - from, tone: 'plus'}, {l: 'profit per candle', r: '$11', at: at(p, 'of profit') - from, tone: 'total'}]} x={1000} y={150} w={760} />
      </Paper>
    ), {way: 5});
    const g = gapsIn(p)[0];
    if (g) add(c1, c2, (from) => {
      const f = useCurrentFrame();
      const rv = g.at + g.len - from + 2;
      const n = Math.min(91, Math.max(0, Math.floor((f - rv) * 2.5)));
      return (
        <>
          <GuessScene from={from} q="How many candles to make $1,000 of profit?" opts={['50', '91', '200']} answer={1} gap={g} optsAt={at(p, 'how many') - from} sub="$11 profit each · $1,000 ÷ $11 = 90.9 → 91" />
          {f >= rv ? <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>{Array.from({length: n}).map((_, k) => <Candle key={k} x={1000 + (k % 13) * 62} y={560 + Math.floor(k / 13) * 44} s={0.55} />)}</svg> : null}
        </>
      );
    }, {way: 5, dir: 'up'});
    add(c2, b, (from, to) => <Talk from={from} to={to} notes={[{t: 'sells while you do something else', at: at(p, 'products are'), y: 220, size: 58, marker: true}, {t: '+ wax', at: at(p, 'wax'), y: 400, size: 70, color: C.loss}, {t: '+ a jar', at: at(p, 'a jar'), y: 510, size: 70, color: C.loss}, {t: '+ shipping', at: at(p, 'shipping'), y: 620, size: 70, color: C.loss}]}><Layer><Candle x={1650} y={520} s={2.2} /></Layer></Talk>, {way: 5});
  }
  meter(12, 5, [3, 4, 4], ['materials', 'months', 'high'], ['you need money', 'takes months', 'ceiling'], "Making a thousand before anyone said they'd buy one.", 'the mistake', 'Sell ten first!', 'sell ten');

  // ================= WAY 7: digital (13) + meter (14)
  {
    const p = 13; const [, b] = P(p);
    const z = zoomIn(p, 6, 6, 'and this one');
    const c1 = at(p, 'you do the work'), c2 = at(p, "that's why"), c3 = at(p, 'the catch');
    add(z, c1, (from, to) => {
      const f = useCurrentFrame() + from;
      const items: [string, string][] = [['an app', 'an app'], ['an e-book', 'book'], ['a template', 'a template'], ['a course', 'course']];
      const vid = f >= at(p, 'like this one') - 4;
      return (
        <Paper>
          <Shout x={1280} y={130} start={4} text="COPY COST ≈ $0" size={100} color={C.money} stroke={C.ink} rot={-2} />
          {items.map(([t, w], k) => <Tag key={k} text={t} at={at(p, w) - from} x={1000 + (k % 2) * 380} y={260 + Math.floor(k / 2) * 140} bg={['#8BB6FF', '#FFC85C', '#FF8FB8', '#9AE0B4'][k]} size={54} rot={k % 2 ? 2 : -2} />)}
          {vid ? (
            <div style={{position: 'absolute', left: 1040, top: 560, width: 620, height: 300, background: C.ink, borderRadius: 18, border: `${PEN}px solid ${C.ink}`, overflow: 'hidden', transform: `scale(${spring({frame: f - at(p, 'like this one') + 4, fps: 30, config: {damping: 11, stiffness: 200}})})`}}>
              <div style={{position: 'absolute', inset: 10, background: C.paper, borderRadius: 10}} />
              <svg width={620} height={300} style={{position: 'absolute', inset: 0}}><Stik x={180} y={270} scale={0.42} hat="visor" pose={{lean: 0, head: 0, aL: -14, eL: 10, aR: 118, eR: 42, lL: -7, kL: 1, lR: 7, kR: -1, dy: 0, lookX: 0, lookY: 0}} /><rect x={20} y={270} width={580} height={10} fill="#CCC" /><rect x={20} y={270} width={220} height={10} fill={C.loss} /></svg>
              <div style={{position: 'absolute', left: 300, top: 90, fontFamily: F.title, fontSize: 40, color: C.ink}}>LIKE THIS ONE!</div>
            </div>
          ) : null}
          <Layer><Host from={from} to={to} x={400} /></Layer>
        </Paper>
      );
    }, {way: 6});
    add(c1, c2, (from, to) => {
      const f = useCurrentFrame() + from;
      const many = at(p, 'a thousand times');
      const n = f < many ? 1 : Math.min(1000, Math.floor(Math.pow(1.22, (f - many) / 1.2)));
      return (
        <Paper>
          <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
            {Array.from({length: Math.min(n, 1000)}).map((_, k) => <rect key={k} x={140 + (k % 50) * 22} y={180 + Math.floor(k / 50) * 30} width={16} height={22} rx={3} fill="#8BB6FF" stroke={C.ink} strokeWidth={2} />)}
          </svg>
          <div style={{position: 'absolute', left: 1300, top: 220, fontFamily: F.hand, fontSize: 50, color: C.inkSoft}}>sales</div>
          <div style={{position: 'absolute', left: 1300, top: 280, fontFamily: F.title, fontSize: 110, color: C.ink}}>{n.toLocaleString('en-US')}</div>
          <div style={{position: 'absolute', left: 1300, top: 430, fontFamily: F.hand, fontSize: 50, color: C.inkSoft}}>× $20 template</div>
          <div style={{position: 'absolute', left: 1300, top: 500, fontFamily: F.title, fontSize: 130, color: C.money, WebkitTextStroke: `6px ${C.ink}`, paintOrder: 'stroke fill'}}>{usd(n * 20)}</div>
          <Note x={1520} y={760} start={at(p, 'same amount') - from} text="same amount of work!" size={56} marker />
        </Paper>
      );
    }, {way: 6, dir: 'up'});
    add(c2, c3, (from, to) => <Talk from={from} to={to} shouts={[{t: 'THE INTERNET', at: at(p, "that's why"), y: 300, size: 120, color: C.ink}, {t: '= NEW FORTUNES', at: at(p, 'fortunes'), y: 460, size: 120, color: C.money}]} eyes="happy" />, {way: 6});
    add(c3, b, (from, to) => {
      const f = useCurrentFrame();
      const bars = [0.95, 0.55, 0.3, 0.16, 0.1, 0.07, 0.05, 0.04, 0.03, 0.03, 0.02, 0.02, 0.02, 0.01, 0.01, 0.01];
      return (
        <Paper>
          <Shout x={1200} y={130} start={2} text="THE CATCH" size={110} color={C.loss} stroke={C.ink} />
          <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>{bars.map((v, k) => { const h = interpolate(f, [10 + k * 2, 24 + k * 2], [0, v * 480], clamp); return <rect key={k} x={820 + k * 62} y={760 - h} width={46} height={h} fill={k === 0 ? C.money : '#C9C2B2'} stroke={C.ink} strokeWidth={4} />; })}<path d="M800 762 H1820" stroke={C.ink} strokeWidth={6} /></svg>
          <Note x={1320} y={820} start={at(p, 'plenty') - from} text="a few sell a lot, most sell little (illustration)" size={40} color={C.inkSoft} />
          <Layer><Host from={from} to={to} x={400} /></Layer>
        </Paper>
      );
    }, {way: 6});
  }
  meter(14, 6, [1, 5, 5], ['almost free', 'slow', 'huge'], ['almost free', 'slow', 'ceiling'], 'Building in secret for a whole year.', 'the trap', 'Share early. Then build.', 'share early');

  // ================= bridge (15)
  {
    const [a, b] = P(15);
    add(a, b, (from) => (
      <>
        <Board done={7} rowHi={useCurrentFrame() + from >= at(15, 'now we flip') ? 2 : undefined} popAt={-30} />
        <Shout x={960} y={950 - 120} start={at(15, 'money works') - from} text="NOW MONEY WORKS FOR YOU" size={84} color={C.money} stroke={C.ink} rot={-2} />
      </>
    ), {dir: 'zoom'});
  }

  // ================= WAY 8: interest (16) + meter (17)
  {
    const p = 16; const [, b] = P(p);
    const z = zoomIn(p, 7, 7, 'you lend');
    const c1 = at(p, 'guess'), c2 = at(p, 'small'), c3 = at(p, 'and the next'), c4 = at(p, 'interest is the');
    add(z, c1, (from, to) => <VoxPlate src="stik/money/vox/bank.png" dur={to - from}><Tag text="YOU LEND YOUR MONEY" at={4} x={1080} y={170} bg="#7FD6A4" /><Tag text="THE BANK USES IT" at={at(p, 'bank uses') - from} x={1140} y={330} /><Tag text="AND PAYS YOU A LITTLE" at={at(p, 'pays you') - from} x={1080} y={490} bg={C.gold} /></VoxPlate>, {way: 7});
    const g = gapsIn(p)[0];
    if (g) add(c1, c2, (from) => <GuessScene from={from} q="$1,000 in an account paying 4% a year. How much do you earn in a year?" opts={['$4', '$40', '$400']} answer={1} gap={g} optsAt={at(p, 'how much') - from} sub="$1,000 × 4% = $40" />, {way: 7, dir: 'up'});
    add(c2, c3, (from, to) => <Talk from={from} to={to} notes={[{t: 'small? sure.', at: at(p, 'small'), y: 260, size: 80}, {t: 'effort: zero', at: at(p, 'lift a finger'), y: 420, size: 90, marker: true}]} keys={[{f: 0, pose: 'shrug'}, {f: at(p, 'lift a finger') - from, pose: 'arms', dur: 8}]} eyes="happy" />, {way: 7});
    add(c3, c4, (from) => <Paper><BrowserShot src="stik/money/web/investor-compound.png" imgW={1920} imgH={1950} url="investor.gov/introduction-investing/investing-basics/glossary/compound-interest" source="Investor.gov (U.S. Securities and Exchange Commission)" start={2} focusAt={16} focus={[640, 440, 760, 180]} markAt={30} marks={[[678, 556, 640, 44]]} x={240} y={70} w={1440} h={720} /><Shout x={1500} y={830} start={at(p, 'snowball') - from} text="= A SNOWBALL" size={80} color={C.sky} stroke={C.ink} rot={-3} /></Paper>, {way: 7, dir: 'up'});
    add(c4, b, (from) => {
      const vals = SIM(1000, 0.04, 10);
      return (
        <Paper tint="#FFF7E3">
          <CoinStacks3D values={vals} start={2} />
          <Shout x={960} y={110} start={4} text="GIVE YOUR MONEY A JOB" size={90} color={C.ink} />
          <Note x={960} y={800} start={12} text={`$1,000 at 4%: ${usd(vals[0])} after 1 year → ${usd(vals[9])} after 10 (example)`} size={44} color={C.inkSoft} rot={0} />
        </Paper>
      );
    }, {way: 7});
  }
  meter(17, 7, [3, 1, 3], ['some money', 'from day one', 'how much & how long'], ['you need', 'day one', 'ceiling'], 'Leaving savings in an account that pays almost nothing.', 'biggest mistake', 'Compare rates. It takes 10 minutes.', 'compare');

  // ================= WAY 9: dividends (18) + meter (19)
  {
    const p = 18; const [, b] = P(p);
    const z = zoomIn(p, 8, 8, 'imagine');
    const c1 = at(p, 'when the stand'), c2 = at(p, "that's what");
    add(z, c1, (from, to) => <VoxPlate src="stik/money/vox/lemonade.png" dur={to - from}><Tag text="PROFIT: $10,000 / YEAR" at={at(p, '$10') - from} x={1080} y={180} bg={C.gold} /><Tag text="YOU BUY 1%" at={at(p, 'you buy') - from} x={1200} y={340} bg="#9AE0B4" size={70} /></VoxPlate>, {way: 8});
    add(c1, c2, (from, to) => {
      const f = useCurrentFrame() + from;
      const half = at(p, 'half');
      const a1 = interpolate(f, [half, half + 15], [0, 180], clamp);
      return (
        <Paper>
          <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
            <circle cx={520} cy={430} r={250} fill="#FFF1B8" stroke={C.ink} strokeWidth={PEN} />
            {a1 > 0 ? <path d={`M520 430 L520 180 A250 250 0 ${a1 > 179 ? 1 : 0} 1 ${520 + 250 * Math.sin((a1 * Math.PI) / 180)} ${430 - 250 * Math.cos((a1 * Math.PI) / 180)} Z`} fill={C.gold} stroke={C.ink} strokeWidth={6} /> : null}
            <text x={520} y={720} textAnchor="middle" fontFamily={F.hand} fontSize={44} fill={C.ink}>the stand's $10,000 profit</text>
          </svg>
          <CalcCard title="YOUR SLICE" rows={[{l: 'yearly profit', r: '$10,000', at: 4}, {l: 'half is shared', r: '$5,000', at: half - from, tone: 'plus'}, {l: 'your 1%', r: '$50', at: at(p, '$50') - from, tone: 'total'}]} x={1000} y={150} w={760} />
        </Paper>
      );
    }, {way: 8, dir: 'up'});
    add(c2, b, (from) => <Paper><BrowserShot src="stik/money/web/investor-stocks.png" imgW={1920} imgH={1950} url="investor.gov/introduction-investing/investing-basics/investment-products/stocks" source="Investor.gov (U.S. Securities and Exchange Commission)" start={2} focusAt={14} focus={[660, 410, 1060, 190]} markAt={at(p, 'dividends are') - from} marks={[[676, 420, 900, 26], [700, 540, 950, 26], [700, 564, 300, 26]]} x={240} y={70} w={1440} h={720} /><Shout x={1450} y={830} start={at(p, 'tiny slice') - from} text="A TINY SLICE OF A REAL BUSINESS" size={56} color={C.ink} rot={-2} /></Paper>, {way: 8});
  }
  meter(19, 8, [2, 4, 4], ['a small amount', 'slowly', 'grows with time'], ['small amount', 'slowly', 'ceiling'], 'Chasing the biggest payout.', 'mistake', 'A huge dividend can be a warning sign.', 'a huge');

  // ================= WAY 10: capital gains (20) + meter (21)
  {
    const p = 20; const [, b] = P(p);
    const z = zoomIn(p, 9, 9, 'you buy');
    const c1 = at(p, "but here's"), c2 = at(p, "that's why");
    const path = (n: number, up: boolean) => Array.from({length: n}).map((_, k) => {
      const t = k / (n - 1);
      const base = up ? 1000 + 500 * t : 1000 + 300 * Math.sin(t * 3) - 700 * Math.max(0, t - 0.55);
      return [180 + t * 1100, 760 - ((base + Math.sin(k * 1.9) * 60 + Math.sin(k * 0.7) * 40 - 400) / 1400) * 560] as [number, number];
    });
    add(z, c1, (from, to) => <Paper><Layer><DrawLine pts={[[180, 180], [180, 760], [1320, 760]]} start={0} dur={8} /><DrawLine pts={path(30, true)} start={at(p, 'you buy') - from} dur={90} color={C.money} width={12} seed={70} /></Layer><Tag text="buy: $1,000" at={at(p, '$1') - from} x={200} y={620} bg={C.white} size={48} /><Tag text="sell: $1,500" at={at(p, '$1', 2) - from} x={1000} y={150} bg={C.white} size={48} /><Shout x={1600} y={420} start={at(p, 'gain') - from} text="+$500" size={150} color={C.money} stroke={C.ink} rot={-4} /></Paper>, {way: 9});
    add(c1, c2, (from, to) => <Paper tint="#FFECEC"><Layer><DrawLine pts={[[180, 180], [180, 760], [1320, 760]]} start={0} dur={8} /><DrawLine pts={path(30, false)} start={4} dur={70} color={C.loss} width={12} seed={80} /><Host from={from} to={to} x={1600} eyes="wide" /></Layer><Shout x={900} y={140} start={at(p, 'go down') - from} text="PRICES GO DOWN TOO" size={90} color={C.loss} stroke={C.ink} rot={-2} /><Note x={760} y={820} start={6} text="illustration, not real data" size={36} color={C.inkSoft} /></Paper>, {way: 9, dir: 'up'});
    add(c2, b, (from, to) => <Talk from={from} to={to} notes={[{t: '1. spread across many businesses', at: at(p, 'spread'), x: 1200, y: 240, size: 56}, {t: '2. wait years, not weeks', at: at(p, 'wait years'), x: 1200, y: 400, size: 56}, {t: "3. don't panic when it drops", at: at(p, 'panic'), x: 1200, y: 560, size: 56, marker: true}]} shouts={[{t: '3 RULES', at: at(p, "that's why"), x: 1200, y: 110, size: 90, color: C.ink}]} />, {way: 9});
  }
  meter(21, 9, [1, 4, 5], ['easy', 'slow', 'big (but bumpy)'], ['easy to start', 'slow to grow', 'big ceiling'], 'Buying on excitement, selling in fear.', 'classic mistake', "That's buying high and selling low.", "that's buying");

  // ================= WAY 11: rent (22) + meter (23)
  {
    const p = 22; const [, b] = P(p);
    const z = zoomIn(p, 10, 10, 'own something');
    const c1 = at(p, 'buy a camera'), c2 = at(p, 'rent is ownership'), c3 = at(p, 'but owning');
    add(z, c1, (from, to) => <Talk from={from} to={to} notes={[{t: 'an apartment', at: at(p, 'apartment'), y: 220}, {t: 'a parking spot', at: at(p, 'parking'), y: 340}, {t: 'a camera', at: at(p, 'a camera'), y: 460}, {t: 'a tool', at: at(p, 'a tool'), y: 580}]} shouts={[{t: 'THEY PAY TO USE IT', at: at(p, 'pay you to use'), y: 760, size: 80, color: C.money}]} />, {way: 10});
    add(c1, c2, (from, to) => {
      const f = useCurrentFrame() + from;
      const days = at(p, 'ten days');
      return (
        <Paper>
          <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
            {Array.from({length: 30}).map((_, k) => { const on = [1, 4, 6, 9, 12, 15, 19, 22, 25, 28].includes(k) && f >= days + k; return <g key={k}><rect x={130 + (k % 7) * 110} y={200 + Math.floor(k / 7) * 110} width={96} height={96} rx={10} fill={on ? C.money : C.white} stroke={C.ink} strokeWidth={5} /><text x={178 + (k % 7) * 110} y={262 + Math.floor(k / 7) * 110} textAnchor="middle" fontFamily={F.hand} fontSize={34} fill={on ? C.white : C.inkSoft}>{on ? '$60' : k + 1}</text></g>; })}
          </svg>
          <CalcCard title="THE CAMERA KIT" rows={[{l: 'you buy it', r: '−$3,000', at: at(p, 'buy a camera') - from, tone: 'minus'}, {l: 'rent per day', r: '$60', at: at(p, '$60') - from}, {l: 'days per month', r: '× 10', at: days - from}, {l: 'per month', r: '$600', at: at(p, '$600') - from, tone: 'total'}]} x={1020} y={140} w={760} />
          <Note x={1400} y={820} start={at(p, 'repairs') - from} text="before repairs & empty days" size={44} color={C.loss} />
        </Paper>
      );
    }, {way: 10, dir: 'up'});
    add(c2, c3, (from, to) => <Talk from={from} to={to} shouts={[{t: 'OWNERSHIP THAT', at: at(p, 'rent is ownership'), y: 300, size: 100, color: C.ink}, {t: 'PAYS EVERY MONTH', at: at(p, 'every month'), y: 450, size: 110, color: C.money}]} eyes="happy" />, {way: 10});
    add(c3, b, (from) => <TwistLine from={from} lines={[{t: 'OWNING STUFF', at: 4, size: 110}, {t: 'ALSO MEANS', at: 10, size: 90}, {t: 'FIXING STUFF.', at: at(p, 'fixing') - from, color: C.scarf, size: 150}]} />, {noCaps: true, dir: 'up'});
  }
  meter(23, 10, [4, 2, 4], ['real money', 'pays monthly', 'grows as you own more'], ['real money', 'every month', 'ceiling'], 'Forgetting things break, sit empty and lose value.', 'the mistake', 'Keep money aside for repairs.', 'always keep');

  // ================= WAY 12: the multiplier (24)
  {
    const p = 24; const [a, b] = P(p);
    const c1 = at(p, "it's not a job"), c2 = at(p, 'leverage means'), c3 = at(p, 'remember');
    add(a, c1, (from, to) => <Board done={11} focus={11} zoomTo={11} zoomAt={to - from - 14} popAt={-30} />, {dir: 'zoom'});
    add(c1, c2, (from, to) => {
      const f = useCurrentFrame() + from;
      const rev = at(p, 'leverage');
      return (
        <Paper tint={f >= rev ? '#FFF3D6' : C.paper}>
          <Note x={960} y={200} start={at(p, "it's not a job") - from} text="not a job ✗" size={80} color={C.inkSoft} />
          <Note x={960} y={320} start={at(p, 'not a product') - from} text="not a product ✗" size={80} color={C.inkSoft} />
          {f >= rev ? <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}><g transform={`translate(960 560) scale(${2.2 * spring({frame: f - rev, fps: 30, config: {damping: 9, stiffness: 160}})})`}><circle r={78} fill={C.gold} stroke={C.ink} strokeWidth={8} /><path d="M-46 22 L46 -18" stroke={C.ink} strokeWidth={10} strokeLinecap="round" /><path d="M-8 30 L4 6 L16 30 Z" fill={C.ink} /><circle cx={40} cy={-34} r={14} fill={C.white} stroke={C.ink} strokeWidth={5} /></g></svg> : null}
          <Shout x={960} y={800} start={rev - from} text="LEVERAGE!" size={170} color={C.scarf} stroke={C.ink} rot={-3} />
        </Paper>
      );
    }, {dir: 'zoom'});
    add(c2, c3, (from, to) => <VoxPlate src="stik/money/vox/lever.png" dur={to - from}><Tag text="MULTIPLIES YOUR EFFORT" at={at(p, 'multiplies') - from} x={1050} y={110} bg={C.gold} size={54} /><Tag text="① OTHER PEOPLE'S TIME" at={at(p, "other people's") - from} x={1080} y={260} size={52} /><Tag text="② MONEY" at={at(p, 'money', 1) - from} x={1080} y={400} bg="#7FD6A4" size={52} /><Tag text="③ COPIES (apps, videos)" at={at(p, 'copies') - from} x={1080} y={540} bg="#8BB6FF" size={52} /></VoxPlate>);
    add(c3, b, (from) => (
      <Paper tint="#1E2140">
        <Layer><g transform="translate(640 700) scale(1.6) translate(-640 -700)"><Bed x={700} y={760} /><g transform="translate(925 692) rotate(-90)"><Stik x={0} y={0} scale={0.8} hat="none" eyes="closed" mouth="smile" pose={{lean: 0, head: 0, aL: -10, eL: 5, aR: 10, eR: -5, lL: -4, kL: 0, lR: 4, kR: 0, dy: 0, lookX: 0, lookY: 0}} /></g></g></Layer>
        <Shout x={1380} y={300} start={at(p, 'their secret') - from} text="THEIR SECRET:" size={100} color={C.white} />
        <Shout x={1380} y={460} start={at(p, 'multiplier', 2) - from} text="A WAY + A MULTIPLIER" size={90} color={C.gold} stroke={C.ink} />
      </Paper>
    ), {dir: 'up'});
  }

  // ================= board + recap (25)
  {
    const p = 25; const [a, b] = P(p);
    const r1 = at(p, 'quick recap');
    add(a, r1, (from) => {
      const f = useCurrentFrame() + from;
      const hi = f >= at(p, 'bottom row') ? 2 : f >= at(p, 'middle row') ? 1 : f >= at(p, 'top row') ? 0 : undefined;
      return <Board done={12} reveal12 rowHi={f >= at(p, 'keep climbing') ? undefined : hi} climb={at(p, 'keep climbing') - from} popAt={-30} />;
    }, {dir: 'zoom'});
    add(r1, b, (from, to) => {
      const cards: [string, string][] = [['1', 'A job sells your time. Time has a ceiling.'], ['2', 'You get paid for hard-to-replace work.'], ['3', 'Own things, and your money works for you.']];
      const ats = [at(p, 'one'), at(p, 'two'), at(p, 'three')];
      const f = useCurrentFrame();
      return (
        <Paper tint="#FFF3D6">
          <Shout x={1200} y={110} start={2} text="QUICK RECAP" size={100} color={C.ink} />
          {cards.map(([n, t], k) => { const s = spring({frame: f - (ats[k] - from), fps: 30, config: {damping: 12, stiffness: 180}}); return f >= ats[k] - from ? <div key={k} style={{position: 'absolute', left: 800, top: 220 + k * 190, width: 1020, display: 'flex', gap: 24, alignItems: 'center', transform: `translateX(${(1 - s) * 120}px)`, opacity: Math.min(1, s * 1.5)}}><div style={{width: 120, height: 120, borderRadius: 60, background: C.scarf, border: `${PEN}px solid ${C.ink}`, fontFamily: F.title, fontSize: 70, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{n}</div><div style={{fontFamily: F.hand, fontSize: 56, color: C.ink, lineHeight: 1.1}}>{t}</div></div> : null; })}
          <Layer><Host from={from} to={to} x={380} /></Layer>
        </Paper>
      );
    }, {dir: 'up'});
  }

  // ================= starter plan + pop quiz (26)
  {
    const p = 26; const [a, b] = P(p);
    const q0 = at(p, 'okay pop');
    add(a, q0, (from, to) => {
      const f = useCurrentFrame() + from;
      const prof: [string, string, string, number][] = [['STUDENT, NO MONEY', 'Way 2: learn a skill, sell it small', '#FFC85C', at(p, 'student')], ['FIRST JOB', 'Way 1 + a slice of every pay to Way 8', '#9AE0B4', at(p, 'first job')], ['SOME SAVINGS', 'Ways 9 & 10: slowly, spread out, patient', '#8BB6FF', at(p, 'some savings')]];
      const cur = prof.reduce((acc, x, k) => (f >= x[3] ? k : acc), -1);
      return (
        <Paper>
          <Shout x={1210} y={100} start={2} text="YOUR STARTER PLAN" size={90} color={C.ink} />
          {prof.map(([h, t, col, s], k) => f >= s - 4 ? <div key={k} style={{position: 'absolute', left: 760, top: 190 + k * 205, width: 1080, background: col, border: `${PEN}px solid ${C.ink}`, borderRadius: 18, padding: '16px 28px', transform: `scale(${k === cur ? 1.03 : 0.97})`, opacity: k === cur ? 1 : 0.6, boxShadow: k === cur ? `12px 12px 0 ${C.ink}` : 'none'}}><div style={{fontFamily: F.title, fontSize: 46, color: C.ink}}>IF YOU'RE: {h}</div><div style={{fontFamily: F.hand, fontSize: 50, color: C.ink}}>{t}</div></div> : null)}
          <Layer><Host from={from} to={to} x={370} /></Layer>
        </Paper>
      );
    }, {dir: 'up'});
    const G = gapsIn(p);
    const qs: {q: string; ans: string; sub?: string}[] = [{q: "What's the ceiling of a job?", ans: 'YOUR TIME!'}, {q: 'Sell for $100. It cost $60, shipping $10. Profit?', ans: '$30!', sub: '$100 − $60 − $10'}, {q: 'Which row of the Money Board can earn while you sleep?', ans: 'OWN THINGS!'}];
    const starts = [q0, at(p, 'question two'), at(p, 'question three')];
    starts.forEach((s, k) => {
      const e = k < 2 ? starts[k + 1] : at(p, 'if you got');
      const g = G[k];
      add(s, e, (from) => {
        const f = useCurrentFrame();
        const rv = g ? g.at + g.len - from : 9999;
        const left = g ? Math.max(0, Math.ceil((g.at + g.len - from - f) / 30)) : 0;
        return (
          <Paper tint="#EAF3FF">
            <Shout x={960} y={110} start={2} text={`POP QUIZ ${k + 1}/3`} size={90} color={C.scarf} stroke={C.ink} rot={-2} />
            <div style={{position: 'absolute', left: 160, right: 160, top: 260, textAlign: 'center', fontFamily: F.hand, fontSize: 76, color: C.ink, lineHeight: 1.15}}>{qs[k].q}</div>
            {qs[k].sub ? <div style={{position: 'absolute', left: 0, right: 0, top: 470, textAlign: 'center', fontFamily: F.hand, fontSize: 44, color: C.inkSoft}}>{qs[k].sub}</div> : null}
            {g && f >= g.at - from && f < rv ? <div style={{position: 'absolute', left: 900, top: 560, width: 120, height: 120, borderRadius: 60, background: C.white, border: `${PEN}px solid ${C.ink}`, fontFamily: F.title, fontSize: 70, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{left}</div> : null}
            <Shout x={960} y={640} start={rv} text={qs[k].ans} size={150} color={C.money} stroke={C.ink} rot={-3} />
          </Paper>
        );
      }, {dir: k === 0 ? 'up' : 'left'});
    });
    const w = at(p, 'if you got');
    add(w, b, (from, to) => <Talk from={from} to={to} shouts={[{t: '3/3?', at: w, y: 300, size: 200, color: C.money}, {t: 'MORE THAN SCHOOL TAUGHT YOU', at: at(p, 'more about'), y: 520, size: 64, color: C.ink}]} keys={[{f: 0, pose: 'celebrate'}]} eyes="happy" />);
  }

  // ================= CTA (27)
  {
    const p = 27; const [a] = P(p);
    add(a, EP_FRAMES, (from, to) => {
      const f = useCurrentFrame() + from;
      const nx = at(p, 'next episode');
      return (
        <Paper tint="#FFF3D6">
          <Shout x={1230} y={170} start={4} text="WHICH NUMBER ARE YOU ON?" size={78} color={C.ink} />
          <Note x={1230} y={300} start={at(p, 'comments') - from} text="drop it in the comments!" size={64} marker />
          {f >= nx - 6 ? <div style={{position: 'absolute', left: 860, top: 420, width: 760, background: C.white, border: `${PEN}px solid ${C.ink}`, borderRadius: 20, padding: '22px 30px', boxShadow: `14px 14px 0 ${C.scarf}`, transform: `rotate(-1.5deg) scale(${spring({frame: f - nx + 6, fps: 30, config: {damping: 12, stiffness: 180}})})`}}><div style={{fontFamily: F.hand, fontSize: 40, color: C.inkSoft}}>next episode · Learn with Stik</div><div style={{fontFamily: F.title, fontSize: 70, color: C.ink, lineHeight: 1.05}}>WHAT IS MONEY, REALLY?</div></div> : null}
          <Note x={1230} y={820} start={30} text="educational only · not financial advice · rules differ by country" size={34} color={C.inkSoft} />
          <Layer><Host from={from} to={to} x={400} keys={[{f: 0, pose: 'explain'}, {f: nx - from, pose: 'pointUp', dur: 8}, {f: at(p, 'see you') - from, pose: 'wave', dur: 8}]} eyes="happy" /></Layer>
        </Paper>
      );
    }, {dir: 'up'});
  }
  S.sort((x, y) => x.from - y.from);
  // no holes: a shot lasts until the next one starts (the pauses between voice pieces)
  for (let i = 0; i < S.length - 1; i++) S[i].to = Math.max(S[i].to, S[i + 1].from);
  if (S.length) S[0].dir = 'none';
  return S;
};

// ---------------------------------------------------------------- sound design
const WHOOSH = ['whoosh/whoosh_0453066f.wav', 'whoosh/whoosh_34ba7605.wav', 'whoosh/whoosh_416a411f.wav', 'whoosh/whoosh_7150994d.wav', 'swish/swish_176d7ceb.wav', 'swish/swish_19731735.wav', 'swish/swish_2aeffeb3.wav', 'swish/swish_45227812.wav'];

export const MoneyEpisode: React.FC<{bare?: boolean}> = ({bare}) => {
  const shots = React.useMemo(buildShots, []);
  const noCaps = shots.filter((s) => s.noCaps).map((s) => [s.from + 4, s.to]);
  const music = [{src: 'stik/money/musicA.mp3', len: 210}, {src: 'stik/money/musicB.mp3', len: 210}];
  const sfx: {at: number; f: string; v: number}[] = [];
  shots.forEach((s, i) => sfx.push({at: s.from, f: WHOOSH[i % WHOOSH.length], v: 0.28}));
  GAPS_SFX(sfx);
  return (
    <AbsoluteFill style={{background: C.paper}}>
      {shots.map((s, i) => (
        <Sequence key={i} from={s.from} durationInFrames={Math.max(1, s.to - s.from + OVER)}>
          <Push dir={s.dir ?? (i % 2 ? 'left' : 'up')}><ShotBody el={s.el} from={s.from} to={s.to} /></Push>
        </Sequence>
      ))}
      {wayRuns(shots).map((r, i) => (
        <Sequence key={'h' + i} from={r.from} durationInFrames={r.to - r.from}><WayHeader i={r.way} /></Sequence>
      ))}
      {bare ? null : <Captions words={CAP_WORDS} hideFrom={noCaps} />}
      <Audio src={staticFile('stik/money/vo.wav')} />
      {Array.from({length: Math.ceil(EP_FRAMES / (210 * 30))}).map((_, k) => (
        <Sequence key={k} from={k * 210 * 30} durationInFrames={210 * 30}>
          <Audio src={staticFile(music[k % 2].src)} volume={(fr) => interpolate(fr, [0, 30, 210 * 30 - 60, 210 * 30], [k === 0 ? 0 : 0.11, 0.11, 0.11, 0], clamp) * (k * 210 * 30 + fr > EP_FRAMES - 90 ? Math.max(0, (EP_FRAMES - k * 210 * 30 - fr) / 90) : 1)} />
        </Sequence>
      ))}
      {sfx.map((s, i) => <Sequence key={'s' + i} from={s.at} durationInFrames={90}><Audio src={staticFile(`sfx/library/${s.f}`)} volume={s.v} /></Sequence>)}
    </AbsoluteFill>
  );
};

/** Countdown ticks in every gap, and a chime when the answer lands. */
function GAPS_SFX(out: {at: number; f: string; v: number}[]) {
  const gaps = PIECES.flatMap((_, i) => gapsIn(i));
  const seen = new Set<number>();
  for (const g of gaps) {
    if (seen.has(g.at)) continue; seen.add(g.at);
    for (let k = 0; k < Math.floor(g.len / 30); k++) out.push({at: g.at + k * 30, f: 'click/click_6dd06274.wav', v: 0.5});
    out.push({at: g.at + g.len + 2, f: 'chime/chime_05f7d9b6.wav', v: 0.45});
  }
}

/** Renders a shot inside its Sequence, so useCurrentFrame() in the shot is local to it. */
const ShotBody: React.FC<{el: Shot['el']; from: number; to: number}> = ({el, from, to}) => <>{el(from, to)}</>;

/** Contiguous runs of shots that belong to the same way: the header stays on screen across them. */
const wayRuns = (shots: Shot[]) => {
  const runs: {way: number; from: number; to: number}[] = [];
  for (const s of shots) {
    if (s.way === undefined) continue;
    const last = runs[runs.length - 1];
    if (last && last.way === s.way && s.from - last.to < 3) last.to = s.to + OVER;
    else runs.push({way: s.way, from: s.from + OVER, to: s.to + OVER});
  }
  return runs;
};

export const MONEY_WAYS = WAYS;
