import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {clamp} from '../../engine/util';
import {C, F, PEN} from '../theme';
import {Stik} from '../Stik';
import {Coin, Layer, Note, Paper, Shout} from '../kit';
import {BrowserShot} from '../web';
import {Quiz} from '../quiz';
import {Captions} from '../captions';
import {PoseKey} from '../poses';
import {CalcCard, Tag, VoxPlate} from '../money/kit';
import {CAP_WORDS, EP_FRAMES, PIECES, at, gapsIn, gestures, pEnd, pStart, talkAt} from './data';
import {EXHIBITS, ExBadge, ExGlyph, ExHeader, FLOOR, MoneyTest, Stamp, Timeline, TwistLine, Verdict} from './kit';

export {EP_FRAMES};
const OVER = 9;
const SRC_WM = 'example numbers · educational only · not financial advice';

// ---------------------------------------------------------------- shot plumbing (same as S1E1)
type Shot = {from: number; to: number; el: (from: number, to: number) => React.ReactNode; dir?: 'left' | 'up' | 'zoom' | 'none'; noCaps?: boolean; way?: number};
const Push: React.FC<{dir: 'left' | 'up' | 'zoom' | 'none'; children: React.ReactNode}> = ({dir, children}) => {
  const f = useCurrentFrame();
  if (dir === 'none') return <AbsoluteFill>{children}</AbsoluteFill>;
  const t = interpolate(f, [0, OVER], [1, 0], {...clamp, easing: Easing.bezier(0.6, 0, 0.2, 1)});
  const tr = dir === 'left' ? `translateX(${t * 1920}px)` : dir === 'up' ? `translateY(${t * 1080}px)` : `scale(${1 + t * 0.25})`;
  return <AbsoluteFill style={{transform: tr, opacity: dir === 'zoom' ? 1 - t : 1, boxShadow: t > 0 && dir !== 'zoom' ? '-30px 0 60px rgba(0,0,0,0.25)' : undefined}}>{children}</AbsoluteFill>;
};

const Host: React.FC<{from: number; to: number; x: number; y?: number; scale?: number; keys?: PoseKey[]; eyes?: 'open' | 'happy' | 'wide' | 'side' | 'angry'; mouth?: 'smile' | 'grin' | 'o' | 'smirk' | 'frown'; flip?: boolean; hat?: 'visor' | 'none' | 'crown' | 'grad'; hold?: React.ReactNode; seed?: number}> = ({from, to, x, y = FLOOR, scale = 1.15, keys, eyes = 'open', mouth = 'smile', flip, hat = 'visor', hold, seed = 0}) => {
  const f = useCurrentFrame();
  const k = React.useMemo(() => keys ?? gestures(from, to, seed), [keys, from, to, seed]);
  return <Stik x={x} y={y} scale={scale} hat={hat} talk={talkAt(f + from)} keys={k} eyes={eyes} mouth={mouth} flip={flip} hold={hold} seed={seed + 1} />;
};

const BoardZoom = (ex: number, done: number) => (from: number, to: number) => <Timeline done={done} focus={ex} zoomTo={ex} zoomAt={to - from - 14} popAt={-30} />;

const GuessScene: React.FC<{from: number; q: string; opts: [string, string, string]; answer: number; gap: {at: number; len: number}; optsAt: number; sub?: string; after?: React.ReactNode}> = ({from, q, opts, answer, gap, optsAt, sub, after}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: f, fps, config: {damping: 10, stiffness: 200}});
  const rv = gap.at + gap.len - from + 2;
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
      {sub ? <div style={{position: 'absolute', left: 95, top: 520, width: 560, fontFamily: F.hand, fontSize: 38, color: C.inkSoft}}>{sub}</div> : null}
      <Quiz options={opts.map((t, i) => ({key: 'ABC'[i], text: t, at: optsAt + i * 7}))} answer={answer} countFrom={gap.at - from} countLen={gap.len} revealAt={rv} />
      <Layer><Stik x={810} y={FLOOR} scale={0.8} hat="visor" talk={talkAt(f + from)} eyes={thinking ? 'side' : f >= rv ? 'wide' : 'open'} mouth={thinking ? 'smirk' : f >= rv ? 'grin' : 'smile'} keys={[{f: 0, pose: 'explain'}, {f: gap.at - from, pose: 'think', dur: 10}, {f: rv, pose: 'hype', dur: 6}]} /></Layer>
      {thinking ? <Note x={1340} y={835} start={gap.at - from + 3} text="comment your answer: A, B or C!" size={44} color={C.inkSoft} rot={-1} /> : null}
      {f >= rv ? after : null}
    </Paper>
  );
};

type N = {t: string; at: number; x?: number; y?: number; size?: number; marker?: boolean; color?: string; rot?: number};
const Talk: React.FC<{from: number; to: number; notes?: N[]; shouts?: N[]; tint?: string; stikX?: number; children?: React.ReactNode; keys?: PoseKey[]; eyes?: 'open' | 'happy' | 'wide'; hat?: 'visor' | 'crown' | 'grad' | 'none'}> = ({from, to, notes = [], shouts = [], tint, stikX = 420, children, keys, eyes, hat}) => (
  <Paper tint={tint}>
    {children}
    {notes.map((n, i) => <Note key={i} x={n.x ?? 1250} y={n.y ?? 250 + i * 130} start={n.at - from} text={n.t} size={n.size ?? 74} marker={n.marker} color={n.color} rot={n.rot ?? (i % 2 ? 2 : -2)} />)}
    {shouts.map((n, i) => <Shout key={i} x={n.x ?? 1250} y={n.y ?? 300} start={n.at - from} text={n.t} size={n.size ?? 120} color={n.color ?? C.scarf} stroke={C.ink} rot={n.rot ?? -3} />)}
    <Layer><Host from={from} to={to} x={stikX} keys={keys} eyes={eyes} hat={hat} /></Layer>
  </Paper>
);

// ---------------------------------------------------------------- drawn props
const Banknote: React.FC<{x: number; y: number; s?: number; rot?: number; label?: string; fill?: string}> = ({x, y, s = 1, rot = 0, label = '100', fill = '#CFEBD6'}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-180} y={-80} width={360} height={160} rx={12} fill={fill} stroke={C.ink} strokeWidth={PEN} />
    <rect x={-160} y={-62} width={320} height={124} rx={8} fill="none" stroke={C.ink} strokeWidth={3} strokeDasharray="10 8" />
    <circle cx={0} cy={0} r={46} fill="#E9F7EC" stroke={C.ink} strokeWidth={5} />
    <text x={-150} y={-30} fontFamily={F.title} fontSize={34} fill={C.ink}>{label}</text>
    <text x={150} y={58} textAnchor="end" fontFamily={F.title} fontSize={34} fill={C.ink}>{label}</text>
  </g>
);
const Bread: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-110 30 C-120 -40 -60 -70 0 -70 C60 -70 120 -40 110 30 Z" fill="#E8B26A" stroke={C.ink} strokeWidth={PEN} />
    <path d="M-50 -40 L-30 -10 M0 -48 L18 -16 M48 -40 L66 -10" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
  </g>
);
const Fish: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-70 0 C-40 -40 40 -40 60 0 C40 40 -40 40 -70 0 Z" fill="#9CC9F0" stroke={C.ink} strokeWidth={7} />
    <path d="M60 0 L100 -28 L100 28 Z" fill="#9CC9F0" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
    <circle cx={-40} cy={-6} r={6} fill={C.ink} />
  </g>
);
const StoneWheel: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 150}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#D9D2C2" stroke={C.ink} strokeWidth={PEN} />
    <circle r={r * 0.28} fill={C.paper} stroke={C.ink} strokeWidth={PEN} />
    <path d={`M${-r * 0.7} ${-r * 0.3} Q${-r * 0.5} ${-r * 0.5} ${-r * 0.3} ${-r * 0.62} M${r * 0.4} ${r * 0.5} Q${r * 0.6} ${r * 0.3} ${r * 0.7} ${r * 0.1}`} stroke={C.inkSoft} strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);
const GoldBar: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-60 30 L-40 -14 H40 L60 30 Z" fill={C.gold} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-40 -14 L-30 -30 H30 L40 -14" fill="#FFE08A" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
  </g>
);
const Phone: React.FC<{x: number; y: number; s?: number; children?: React.ReactNode}> = ({x, y, s = 1, children}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-110} y={-210} width={220} height={420} rx={30} fill={C.white} stroke={C.ink} strokeWidth={PEN} />
    <rect x={-92} y={-176} width={184} height={340} rx={10} fill="#EEF3FF" stroke={C.ink} strokeWidth={4} />
    <circle cx={0} cy={188} r={10} fill="none" stroke={C.ink} strokeWidth={4} />
    {children}
  </g>
);
const TallyStick: React.FC<{split: number}> = ({split}) => {
  const notches = [0, 1, 2, 3, 4, 5, 6].map((k) => -230 + k * 70);
  const half = (dy: number, flip: number) => (
    <g transform={`translate(0 ${dy})`}>
      <rect x={-300} y={flip > 0 ? 0 : -26} width={600} height={26} rx={6} fill="#D9A55B" stroke={C.ink} strokeWidth={6} />
      {notches.map((n, k) => <path key={k} d={`M${n} ${flip > 0 ? 0 : 0} l10 ${flip > 0 ? 14 : -14} l10 ${flip > 0 ? -14 : 14}`} stroke={C.ink} strokeWidth={5} fill="none" />)}
    </g>
  );
  return <g>{half(-split, -1)}{half(split, 1)}</g>;
};

// ---------------------------------------------------------------- the episode
const usd = (n: number) => '$' + Math.round(n).toLocaleString('en-US');
const COST_100 = 0.113; // Federal Reserve FAQ, 2025 budget: 11.3 cents per $100 note
const DOUBLE_DAYS = 10;
const ZEROS = String(100 * 10 ** 12).length - 1; // 100 trillion = 1 followed by 14 zeros
const UK_CASH = 3; // Bank of England QB 2014 Q1: 97% of money held by the public is bank deposits

const buildShots = (): Shot[] => {
  const S: Shot[] = [];
  const add = (from: number, to: number, el: Shot['el'], extra: Partial<Shot> = {}) => { if (to - from > 4) S.push({from, to, el, ...extra}); };
  const P = (i: number) => [pStart(i), pEnd(i)] as const;
  const zoomIn = (piece: number, ex: number, done: number, until: string) => {
    const a = pStart(piece);
    const z = Math.max(a + 30, at(piece, until));
    add(a, z, BoardZoom(ex, done), {dir: 'zoom'});
    return z;
  };
  type A = string | [string, number];
  const atA = (p: number, x: A) => (typeof x === 'string' ? at(p, x) : at(p, x[0], x[1]));
  const test = (p: number, i: number, v: [Verdict, Verdict, Verdict], notes: [string, string, string], anchors: [A, A, A], kind: 'CLASSIC MISTAKE' | 'THE MYTH' | 'THE LESSON' | 'THE CATCH', text: string, tA: A, fix?: string, fA?: A) => {
    const [a, b] = P(p);
    add(a, b, (from) => <MoneyTest i={i} v={v} notes={notes} at={anchors.map((x) => atA(p, x) - from) as [number, number, number]} kind={kind} text={text} textAt={atA(p, tA) - from} fix={fix} fixAt={fA ? atA(p, fA) - from : undefined} from={from} />, {dir: 'up', way: i});
  };

  // ================= INTRO (piece 0)
  {
    const p = 0; const [a, b] = P(p);
    const s1 = at(p, 'on a tiny'), s2 = at(p, 'and right now'), s3 = at(p, 'so what is'), s4 = at(p, "i've put"), s5 = at(p, "i'm stik");
    add(a, s1, (from, to) => {
      const f = useCurrentFrame() + from;
      const c = at(p, '11 cents');
      return (
        <Paper tint="#EAF6EC">
          <Layer><Banknote x={1250} y={380} s={2} rot={-6} /><Host from={from} to={to} x={430} keys={[{f: 0, pose: 'present'}, {f: c - from, pose: 'point', dur: 8}, {f: at(p, 'whole day') - from, pose: 'shrug', dur: 8}]} eyes={f >= c ? 'wide' : 'open'} /></Layer>
          <Tag text="COST TO MAKE: ~11¢" at={c - from} x={1000} y={620} bg={C.gold} size={64} rot={3} />
          <Note x={1270} y={800} start={at(p, 'whole day') - from} text="...and people work a whole day for it" size={52} marker />
        </Paper>
      );
    }, {dir: 'none'});
    add(s1, s2, (from, to) => <VoxPlate src="stik/whatismoney/vox/yap.png" dur={to - from}><Tag text="GIANT STONE WHEELS" at={at(p, 'giant') - from} x={1180} y={170} bg="#E7E1D3" /><Tag text="ONE SANK TO THE SEA FLOOR" at={at(p, 'sank') - from} x={1080} y={330} bg="#A9C8FF" size={52} /><Tag text="...AND STILL COUNTED" at={at(p, 'still counted') - from} x={1180} y={480} bg={C.gold} /></VoxPlate>);
    add(s2, s3, (from) => {
      const np = at(p, 'never printed');
      return (
        <Paper>
          <div style={{position: 'absolute', left: 160, top: 150, width: 760, background: C.white, border: `${PEN}px solid ${C.ink}`, borderRadius: 20, boxShadow: `14px 14px 0 ${C.ink}`, overflow: 'hidden'}}>
            <div style={{background: C.sky, padding: '14px 26px', fontFamily: F.title, fontSize: 40, color: C.white}}>MY BANK ACCOUNT</div>
            <div style={{padding: '26px 30px', fontFamily: F.hand, fontSize: 42, color: C.inkSoft}}>balance (example)</div>
            <div style={{padding: '0 30px 30px', fontFamily: F.title, fontSize: 120, color: C.ink}}>$1,250.00</div>
          </div>
          <Stamp text="NEVER PRINTED" at={np - from} x={540} y={600} color={C.loss} size={90} />
          <Shout x={1450} y={220} start={at(p, 'paper stone') - from} text="PAPER." size={110} color={C.money} stroke={C.ink} />
          <Shout x={1450} y={400} start={at(p, 'stone numbers') - from} text="STONE." size={110} color={C.inkSoft} stroke={C.ink} rot={2} />
          <Shout x={1450} y={600} start={at(p, 'numbers on') - from} text="NUMBERS ON A SCREEN." size={74} color={C.sky} stroke={C.ink} rot={-2} />
        </Paper>
      );
    });
    add(s3, s4, (from, to) => <Talk from={from} to={to} notes={[{t: 'paper? ✗', at: at(p, "it's not paper"), y: 230, color: C.inkSoft, size: 80}, {t: 'gold? ✗', at: at(p, 'not gold'), y: 360, color: C.inkSoft, size: 80}]} shouts={[{t: 'SOMETHING STRANGER', at: at(p, 'stranger'), y: 560, size: 110, color: C.scarf}]} />, {dir: 'up'});
    add(s4, s5, (from) => <Timeline popAt={4} focus={useCurrentFrame() + from >= at(p, 'the last one') ? 11 : undefined} arrowAt={20} />, {dir: 'zoom'});
    add(s5, b, (from, to) => <Talk from={from} to={to} tint="#FFF3D6" shouts={[{t: 'THE MONEY TIMELINE', at: at(p, 'money timeline'), y: 330, size: 110, color: C.ink, rot: -2}, {t: "LET'S GO!", at: at(p, "let's go"), y: 560, size: 150, color: C.scarf}]} keys={[{f: 0, pose: 'wave'}, {f: at(p, 'money timeline') - from, pose: 'present', dur: 8}, {f: at(p, "let's go") - from, pose: 'hype', dur: 6}]} eyes="happy" />);
  }

  // ================= EXHIBIT 1: barter (1) + test (2)
  {
    const p = 1; const [, b] = P(p);
    const z = zoomIn(p, 0, 0, 'you have fish');
    const c1 = at(p, "but there's a"), c2 = at(p, "and here's the twist"), c3 = at(p, 'so if money');
    add(z, c1, (from, to) => {
      const f = useCurrentFrame() + from;
      const sw = interpolate(f, [at(p, 'we swap'), at(p, 'we swap') + 20], [0, 1], clamp);
      return (
        <Paper>
          <Layer>
            <Stik x={460} y={FLOOR} scale={1} hat="none" talk={0} keys={[{f: 0, pose: 'present'}]} />
            <Host from={from} to={to} x={1460} flip />
            <Fish x={640 + sw * 640} y={480 - Math.sin(sw * Math.PI) * 120} s={1} />
            <Bread x={1280 - sw * 640} y={480 + Math.sin(sw * Math.PI) * 120} s={0.8} />
          </Layer>
          <Note x={960} y={170} start={at(p, 'every school') - from} text="the school-book story: barter → money" size={60} marker />
        </Paper>
      );
    }, {way: 0});
    add(c1, c2, (from, to) => (
      <Paper>
        <Layer>
          <Stik x={460} y={FLOOR} scale={1} hat="none" keys={[{f: 0, pose: 'present'}]} />
          <Fish x={640} y={560} />
          <Host from={from} to={to} x={1460} flip />
          <circle cx={1180} cy={230} r={110} fill={C.white} stroke={C.ink} strokeWidth={6} /><circle cx={1300} cy={380} r={18} fill={C.white} stroke={C.ink} strokeWidth={5} />
          <g transform="translate(1180 230) scale(0.9)"><path d="M-60 20 H60 L50 -10 H-10 L-30 -30 H-60 Z" fill="#B98A5A" stroke={C.ink} strokeWidth={6} /></g>
        </Layer>
        <Note x={1180} y={380} start={at(p, 'exact moment') - from} text="he wants shoes, not fish" size={44} color={C.inkSoft} />
        <Shout x={960} y={180} start={at(p, 'no deal') - from} text="NO DEAL!" size={140} color={C.loss} stroke={C.ink} rot={-4} />
      </Paper>
    ), {way: 0, dir: 'up'});
    add(c2, c3, (from, to) => (
      <Talk from={from} to={to} notes={[{t: 'barter between strangers: yes', at: at(p, 'between strangers'), y: 240, size: 64}, {t: 'a whole economy of barter: never found', at: at(p, 'whole economy'), y: 380, size: 60, marker: true}, {t: 'anthropology: C. Humphrey (1985) and others', at: at(p, 'never found') + 10, y: 820, size: 36, color: C.inkSoft}]}>
        <Stamp text="MYTH?" at={at(p, 'never found') - from} x={1280} y={600} size={130} />
      </Talk>
    ), {way: 0});
    add(c3, b, (from) => <TwistLine from={from} lines={[{t: 'IF NOT FROM BARTER...', at: 4, size: 100}, {t: 'WHERE DID MONEY', at: at(p, 'where did') - from, size: 110, color: C.gold}, {t: 'COME FROM?', at: at(p, 'come from') - from, size: 130, color: C.gold}]} />, {noCaps: true, dir: 'up'});
  }
  test(2, 0, ['fail', 'fail', 'fail'], ['only if we want the same things at the same time', 'fish go bad', '1 fish = 2 loaves? 3?'], ['trade', 'keep', 'count'], 'THE MYTH', 'Barter came first.', 'classic myth', 'It probably didn\'t. Trust did.', 'trust did');

  // ================= EXHIBIT 2: IOUs (3) + test (4)
  {
    const p = 3; const [, b] = P(p);
    const z = zoomIn(p, 1, 1, 'i owe you');
    const c1 = at(p, 'in england'), c2 = at(p, 'and in 1834'), c3 = at(p, "so here's the first");
    add(z, c1, (from, to) => <VoxPlate src="stik/whatismoney/vox/ledger.png" dur={to - from}><Tag text="I OWE YOU" at={4} x={1200} y={150} bg={C.gold} size={70} /><Tag text="MESOPOTAMIA · 5,000+ YEARS AGO" at={at(p, 'mesopotamia') - from} x={1000} y={310} size={48} /><Tag text="CLAY TABLETS: WHO OWES WHAT" at={at(p, 'clay tablets') - from} x={1040} y={440} bg="#E6D3A3" size={48} /><Tag text="GRAIN NOW, REPAY AT HARVEST" at={at(p, 'grain now') - from} x={1000} y={570} bg="#9AE0B4" size={48} /></VoxPlate>, {way: 1});
    add(c1, c2, (from, to) => {
      const f = useCurrentFrame() + from;
      const sp = interpolate(f, [at(p, 'split in half'), at(p, 'split in half') + 15], [0, 70], clamp);
      return (
        <Paper>
          <Layer><g transform="translate(1180 420)"><TallyStick split={sp} /></g><Host from={from} to={to} x={380} /></Layer>
          <Shout x={1180} y={170} start={at(p, 'wooden sticks') - from} text="WOODEN TALLY STICKS" size={84} color={C.ink} />
          <Note x={1180} y={280} start={at(p, 'notched') - from} text="notches = the amount owed" size={50} color={C.inkSoft} />
          <Tag text="YOUR HALF" at={at(p, 'one half for you') - from} x={900} y={540} bg={C.white} size={52} />
          <Tag text="THEIR HALF" at={at(p, 'for them') - from} x={1260} y={540} bg={C.gold} size={52} rot={2} />
        </Paper>
      );
    }, {way: 1, dir: 'up'});
    add(c2, c3, (from) => <Paper><BrowserShot src="stik/whatismoney/web/parl-tally.png" imgW={1920} imgH={1570} url="parliament.uk/about/living-heritage/.../fire-of-westminster/tallysticks" source="UK Parliament · Living Heritage: Tally Sticks" start={2} focusAt={14} focus={[150, 520, 940, 320]} markAt={at(p, 'burn the old') - from} marks={[[156, 650, 720, 34], [156, 758, 880, 34], [156, 796, 110, 34]]} x={240} y={70} w={1440} h={720} /><Shout x={1450} y={830} start={at(p, 'burned down') - from} text="PARLIAMENT BURNED DOWN!" size={70} color={C.loss} stroke={C.ink} rot={-3} /></Paper>, {way: 1});
    add(c3, b, (from) => <TwistLine from={from} lines={[{t: 'MONEY STARTED AS A MEMORY', at: 4, size: 90}, {t: 'OF WHO OWES WHO.', at: at(p, 'who owes') - from, size: 100}, {t: 'BEFORE IT WAS A THING,', at: at(p, 'before money') - from, size: 90, color: C.gold}, {t: 'IT WAS A PROMISE.', at: at(p, 'a promise') - from, size: 130, color: C.scarf}]} />, {noCaps: true, dir: 'up'});
  }
  test(4, 1, ['meh', 'meh', 'pass'], ['only with people who know you', 'only if they are honest', 'every debt has a number'], ['trade', 'keep', 'count'], 'THE LESSON', "Every debt is somebody's promise.", 'the lesson', 'Know whose promise you hold.', 'know');

  // ================= EXHIBIT 3: shells & salt (5) + test (6)
  {
    const p = 5; const [, b] = P(p);
    const z = zoomIn(p, 2, 2, 'guess first');
    const c1 = at(p, 'cowrie'), c2 = at(p, 'in chinese'), c3 = at(p, 'why shells');
    const g = gapsIn(p)[0];
    if (g) add(z, c1, (from) => <GuessScene from={from} q="Which of these was once used as money?" opts={['salt', 'seashells', 'all of them!']} answer={2} gap={g} optsAt={at(p, 'salt seashells') - from} sub="(salt · seashells · cattle...)" />, {way: 2, dir: 'up'});
    add(c1, c2, (from, to) => {
      const f = useCurrentFrame();
      return (
        <Paper tint="#FFF1EA">
          <Layer>{Array.from({length: 26}).map((_, k) => { const s = spring({frame: f - 4 - k * 2, fps: 30, config: {damping: 12, stiffness: 200}}); return <g key={k} transform={`translate(${900 + (k % 7) * 130 + ((Math.floor(k / 7) % 2) * 60)} ${230 + Math.floor(k / 7) * 130}) rotate(${(k * 37) % 60 - 30}) scale(${s * 0.9})`}><g transform="translate(-50 -50)"><ExGlyph icon="shell" /></g></g>; })}<Host from={from} to={to} x={400} /></Layer>
          <Tag text="AFRICA" at={at(p, 'africa') - from} x={940} y={740} bg={C.gold} size={56} />
          <Tag text="ASIA" at={at(p, 'asia') - from} x={1300} y={740} bg="#9AE0B4" size={56} rot={2} />
          <Shout x={1300} y={130} start={4} text="COWRIE SHELLS" size={90} color={C.ink} />
        </Paper>
      );
    }, {way: 2});
    add(c2, c3, (from, to) => (
      <Paper>
        <div style={{position: 'absolute', left: 820, top: 110, width: 520, height: 520, background: C.white, border: `${PEN}px solid ${C.ink}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '"Microsoft YaHei", "SimSun", "Noto Sans CJK SC", serif', fontSize: 380, color: C.ink, boxShadow: `14px 14px 0 ${C.scarf}`}}>貝</div>
        <Note x={1080} y={700} start={8} text="貝 = shell" size={70} marker />
        <Note x={1620} y={300} start={at(p, 'money and value') - from} text="財 wealth" size={60} />
        <Note x={1620} y={420} start={at(p, 'money and value') - from + 6} text="貨 goods" size={60} />
        <Note x={1620} y={540} start={at(p, 'money and value') - from + 12} text="買 buy" size={60} />
        <Note x={1620} y={650} start={at(p, 'little shell') - from} text="(see the shell inside?)" size={40} color={C.inkSoft} />
        <Layer><Host from={from} to={to} x={380} /></Layer>
      </Paper>
    ), {way: 2, dir: 'up'});
    add(c3, b, (from, to) => <Talk from={from} to={to} notes={[{t: '✔ hard to fake', at: at(p, 'hard to fake'), y: 220}, {t: '✔ easy to carry', at: at(p, 'easy to carry'), y: 340}, {t: '✔ you can count them', at: at(p, 'count them'), y: 460}]} shouts={[{t: 'EVERY MONEY GETS TESTED', at: at(p, 'tested'), y: 680, size: 84, color: C.money}]} />, {way: 2});
  }
  test(6, 2, ['pass', 'pass', 'pass'], ['easy to trade', 'they last for years', 'you can count them'], ['easy to trade', 'last for years', 'count them'], 'THE CATCH', 'Someone finds a beach full of new shells...', 'the catch', 'Too much money → each piece buys less.', 'too much');

  // ================= EXHIBIT 4: stone money (7) + test (8)
  {
    const p = 7; const [, b] = P(p);
    const z = zoomIn(p, 3, 3, 'on the island');
    const c1 = at(p, 'when a stone'), c2 = at(p, 'and the stone'), c3 = at(p, 'because the money');
    add(z, c1, (from, to) => <VoxPlate src="stik/whatismoney/vox/yap.png" dur={to - from} dir={-1}><Tag text="THE ISLAND OF YAP" at={at(p, 'yap') - from} x={1180} y={160} bg="#A9C8FF" /><Tag text="RAI STONES" at={at(p, 'called') - from} x={1250} y={310} bg="#E7E1D3" size={64} /><Tag text="TOO HEAVY TO MOVE" at={at(p, 'too heavy') - from} x={1160} y={460} bg={C.gold} /></VoxPlate>, {way: 3});
    add(c1, c2, (from, to) => {
      const f = useCurrentFrame() + from;
      const ch = at(p, 'changed owners');
      const t = interpolate(f, [ch, ch + 20], [0, 1], clamp);
      return (
        <Paper tint="#FFF7E3">
          <Layer>
            <StoneWheel x={960} y={420} r={210} />
            <Stik x={320} y={FLOOR} scale={0.9} hat="none" keys={[{f: 0, pose: 'present'}]} seed={3} />
            <Stik x={1600} y={FLOOR} scale={0.9} hat="none" flip keys={[{f: 0, pose: t > 0.5 ? 'hype' : 'idle'}]} seed={4} />
            <path d={`M${interpolate(t, [0, 1], [430, 1490])} 300 L960 300`} stroke={C.scarf} strokeWidth={10} strokeDasharray="20 14" />
          </Layer>
          <Tag text={t < 0.5 ? 'OWNER: HER' : 'OWNER: HIM'} at={0} x={800} y={130} bg={C.gold} size={58} />
          <Note x={960} y={720} start={at(p, 'stayed exactly') - from} text="the stone never moves" size={56} />
          <Note x={960} y={810} start={at(p, 'remembered') - from} text="everybody just remembers" size={56} marker />
        </Paper>
      );
    }, {way: 3, dir: 'up'});
    add(c2, c3, (from) => {
      const f = useCurrentFrame() + from;
      const cut = at(p, 'cut it loose');
      const sink = interpolate(f, [cut, cut + 60], [0, 330], clamp);
      return (
        <Paper tint="#DDEBFF">
          <Layer>
            <rect x={0} y={380} width={1920} height={700} fill="#7FA8E8" />
            {Array.from({length: 9}).map((_, k) => <path key={k} d={`M${k * 240 - 60 + Math.sin((f + k * 20) / 8) * 20} 380 q60 -30 120 0 t120 0`} stroke={C.ink} strokeWidth={6} fill="none" />)}
            <g transform={`translate(0 ${Math.sin(f / 6) * 6})`}><rect x={320} y={350} width={300} height={30} rx={6} fill="#B98A5A" stroke={C.ink} strokeWidth={6} /></g>
            <g opacity={1 - sink / 600}><StoneWheel x={470 + sink * 0.3} y={270 + sink * 1.4} r={90} /></g>
          </Layer>
          <Shout x={1350} y={180} start={at(p, 'storm hit') - from} text="A STORM!" size={110} color={C.white} stroke={C.ink} rot={-3} />
          <Shout x={1350} y={560} start={at(p, 'still counted') - from} text="STILL COUNTED!" size={110} color={C.gold} stroke={C.ink} rot={2} />
          <Note x={1350} y={720} start={at(p, 'nobody could see') - from} text="nobody could see it or touch it" size={50} color={C.white} />
          <Note x={1350} y={810} start={8} text="the story, as told by W. H. Furness (1910)" size={34} color={C.white} />
        </Paper>
      );
    }, {way: 3});
    add(c3, b, (from) => <TwistLine from={from} lines={[{t: 'THE MONEY WAS NEVER', at: 4, size: 100}, {t: 'THE STONE.', at: at(p, 'the stone', 1) - from + 4, size: 120, color: C.inkSoft}, {t: 'IT WAS WHAT EVERYBODY', at: at(p, 'what everybody') - from, size: 90}, {t: 'AGREED ON.', at: at(p, 'agreed about') - from, size: 140, color: C.scarf}]} />, {noCaps: true, dir: 'up'});
  }
  test(8, 3, ['pass', 'pass', 'meh'], ['no need to even move it', 'stones last forever', 'each stone has a known story & value'], ['trade', 'keep', 'count'], 'THE MYTH', 'Money has to be something you can hold.', 'the myth', 'It has to be something everyone agrees on.', 'it has to');

  // ================= EXHIBIT 5: coins (9) + test (10)
  {
    const p = 9; const [, b] = P(p);
    const z = zoomIn(p, 4, 4, 'more than');
    const c1 = at(p, "that's a coin"), c2 = at(p, 'and the king');
    add(z, c1, (from, to) => <VoxPlate src="stik/whatismoney/vox/lydia.png" dur={to - from}><Tag text="2,600+ YEARS AGO" at={6} x={1250} y={130} bg={C.gold} /><Tag text="LYDIA (TODAY'S TURKEY)" at={at(p, 'lydia') - from} x={1120} y={270} size={52} /><Tag text="GOLD + SILVER" at={at(p, 'gold and silver') - from} x={1260} y={410} bg="#FFD966" /><Tag text="+ THE KING'S STAMP" at={at(p, 'stamp it') - from} x={1180} y={550} bg="#FF9C9C" /></VoxPlate>, {way: 4});
    add(c1, c2, (from, to) => {
      const f = useCurrentFrame() + from;
      const hit = at(p, 'the stamp was');
      const press = interpolate(f, [hit - 10, hit, hit + 8], [-160, 0, -60], clamp);
      return (
        <Paper>
          <Layer>
            <g transform={`translate(1200 ${200 + press})`}><rect x={-40} y={-200} width={80} height={180} rx={10} fill="#9AA0AA" stroke={C.ink} strokeWidth={PEN} /><rect x={-70} y={-30} width={140} height={40} rx={8} fill="#7D838E" stroke={C.ink} strokeWidth={PEN} /></g>
            <Coin x={1200} y={440} r={190} seed={9} label={f >= hit ? '♛' : ''} />
            <Host from={from} to={to} x={400} />
          </Layer>
          <Shout x={1200} y={720} start={hit - from} text="THE STAMP WAS THE INVENTION" size={74} color={C.scarf} stroke={C.ink} rot={-2} />
          <Note x={1200} y={820} start={at(p, 'trust into') - from} text="trust you can hold in your hand" size={50} marker />
        </Paper>
      );
    }, {way: 4, dir: 'up'});
    add(c2, b, (from, to) => <Talk from={from} to={to} hat="crown" shouts={[{t: 'THE KING DECIDES', at: at(p, 'decide'), y: 330, size: 120, color: C.gold}, {t: 'WHAT COUNTS AS MONEY', at: at(p, 'counted as money'), y: 490, size: 84, color: C.ink}]} notes={[{t: 'kings have loved that power ever since', at: at(p, 'loved'), y: 680, size: 52, color: C.inkSoft}]} />, {way: 4});
  }
  test(10, 4, ['pass', 'pass', 'pass'], ['easy to carry', 'gold & silver hold value', 'easy to count'], ['easy to carry', 'hold their value', 'easy to count'], 'CLASSIC MISTAKE', 'Kings mixed cheap metal into the coins and kept the difference.', 'the mistake', 'People noticed. Prices went up.', 'people noticed');

  // ================= EXHIBIT 6: paper money (11) + test (12)
  {
    const p = 11; const [, b] = P(p);
    const z = zoomIn(p, 5, 5, 'about');
    const c1 = at(p, 'soon the government'), c2 = at(p, 'paper money is');
    add(z, c1, (from, to) => <VoxPlate src="stik/whatismoney/vox/song.png" dur={to - from}><Tag text="CHINA · ~1,000 YEARS AGO" at={at(p, 'china') - from} x={1120} y={140} bg={C.gold} size={54} /><Tag text="HEAVY STRINGS OF COINS" at={at(p, 'heavy strings') - from} x={1150} y={300} size={54} /><Tag text="→ A PAPER RECEIPT" at={at(p, 'paper receipt') - from} x={1180} y={460} bg="#B9E4C9" size={60} /></VoxPlate>, {way: 5});
    add(c1, c2, (from, to) => <Talk from={from} to={to} notes={[{t: 'the government prints official paper money', at: at(p, 'government took'), y: 220, size: 56}, {t: 'travelers from Europe could barely believe it', at: at(p, 'travelers'), y: 340, size: 52, color: C.inkSoft}]} shouts={[{t: 'GOODS... FOR PAPER?!', at: at(p, 'for paper'), y: 560, size: 110, color: C.scarf}]}><Layer><Banknote x={1250} y={760} s={0.7} rot={-4} label="1" fill="#F3E6C8" /></Layer></Talk>, {way: 5});
    add(c2, b, (from) => <TwistLine from={from} lines={[{t: 'PAPER MONEY IS', at: 4, size: 100}, {t: 'A PROMISE', at: at(p, 'a promise') - from, size: 140, color: C.gold}, {t: 'YOU CAN FOLD.', at: at(p, 'fold') - from, size: 120, color: C.scarf}]} />, {noCaps: true, dir: 'up'});
  }
  test(12, 5, ['pass', 'meh', 'pass'], ['light & easy to trade', 'only while people trust the printer', 'easy to count'], ['light', 'keep', 'easy to count'], 'CLASSIC MISTAKE', 'Printing more and more paper to pay the bills.', 'the mistake', 'That story always ends the same way.', 'that story');

  // ================= EXHIBIT 7: banks & banknotes (13) + test (14)
  {
    const p = 13; const [, b] = P(p);
    const z = zoomIn(p, 6, 6, 'in europe');
    const c1 = at(p, 'and the goldsmiths'), c2 = at(p, "that's how banks"), c3 = at(p, "banks don't");
    const Vault: React.FC<{from: number; lend: number}> = ({from, lend}) => {
      const f = useCurrentFrame() + from;
      const out = lend > 0 ? interpolate(f, [lend, lend + 30], [0, 1], clamp) : 0;
      return (
        <g>
          <rect x={150} y={180} width={620} height={560} rx={24} fill="#C9CED8" stroke={C.ink} strokeWidth={PEN} />
          <circle cx={460} cy={460} r={240} fill="#AEB5C2" stroke={C.ink} strokeWidth={PEN} />
          {Array.from({length: 10}).map((_, k) => { const moving = k >= 3; const dx = moving ? out * (980 + (k % 3) * 120) : 0; return <GoldBar key={k} x={330 + (k % 4) * 90 + dx} y={360 + Math.floor(k / 4) * 90} s={0.7} />; })}
        </g>
      );
    };
    add(z, c1, (from, to) => (
      <Paper>
        <Layer><Vault from={from} lend={0} /><Host from={from} to={to} x={1600} flip /></Layer>
        <Tag text="GOLD IN" at={at(p, 'left their gold') - from} x={900} y={250} bg={C.gold} size={64} />
        <Tag text="A NOTE OUT" at={at(p, 'got a note') - from} x={900} y={400} bg="#CFEBD6" size={64} rot={2} />
        <Note x={1150} y={620} start={at(p, 'easier to trade') - from} text="trading the notes is easier!" size={56} marker />
      </Paper>
    ), {way: 6});
    add(c1, c2, (from, to) => (
      <Paper>
        <Layer><Vault from={from} lend={at(p, 'lend some')} /></Layer>
        <Note x={1320} y={200} start={at(p, 'not everyone') - from} text="not everyone comes back at once..." size={56} />
        <Tag text="LENT OUT (+ INTEREST)" at={at(p, 'lend some') - from} x={1050} y={680} bg={C.gold} size={56} />
        <Note x={1320} y={820} start={at(p, 'lend some') - from + 10} text="example: 10 bars kept, 7 lent" size={38} color={C.inkSoft} />
      </Paper>
    ), {way: 6, dir: 'up'});
    add(c2, c3, (from, to) => <Talk from={from} to={to} shouts={[{t: 'BANKS ARE BORN!', at: at(p, "that's how banks"), y: 280, size: 120, color: C.sky}]} notes={[{t: '1694: the Bank of England', at: at(p, '1694'), y: 480, size: 70, marker: true}, {t: 'its notes = money of a whole country', at: at(p, 'whole country'), y: 610, size: 54}]} />, {way: 6});
    add(c3, b, (from) => <TwistLine from={from} lines={[{t: "BANKS DON'T JUST KEEP MONEY.", at: 4, size: 84}, {t: 'THEY MOVE IT.', at: at(p, 'move it') - from, size: 100}, {t: 'LEND IT.', at: at(p, 'lend it') - from, size: 100}, {t: '...AND CREATE IT.', at: at(p, 'create it') - from, size: 130, color: C.gold}]} />, {noCaps: true, dir: 'up'});
  }
  test(14, 6, ['pass', 'meh', 'pass'], ['notes & checks: much easier', 'safe... until a bank run', 'easy to count'], ['trade', 'keep', 'bank run'], 'THE LESSON', 'A bank keeps only part of your money as cash.', 'the lesson', 'So most countries protect deposits up to a limit.', 'so most');

  // ================= EXHIBIT 8: the gold standard (15) + test (16)
  {
    const p = 15; const [, b] = P(p);
    const z = zoomIn(p, 7, 7, 'for a long');
    const c1 = at(p, 'but gold has'), c2 = at(p, 'the world slowly'), c3 = at(p, 'since that day');
    add(z, c1, (from, to) => {
      const f = useCurrentFrame() + from;
      const sw = interpolate(f, [at(p, 'bring the note'), at(p, 'gold back')], [0, 1], clamp);
      return (
        <Paper>
          <Layer><Banknote x={900 + sw * 300} y={330} s={0.9} rot={-4} /><GoldBar x={1500 - sw * 300} y={600} s={1.6} /><Host from={from} to={to} x={380} /></Layer>
          <Shout x={1200} y={130} start={at(p, 'ticket') - from} text="A NOTE = A TICKET FOR GOLD" size={74} color={C.ink} />
          <Note x={1250} y={800} start={at(p, 'felt safe') - from} text="that felt safe" size={60} marker />
        </Paper>
      );
    }, {way: 7});
    add(c1, c2, (from, to) => {
      const f = useCurrentFrame() + from;
      const g = interpolate(f, [at(p, 'economy grows'), at(p, 'economy grows') + 60], [180, 560], clamp);
      return (
        <Paper>
          <Layer>
            <rect x={800} y={740 - 180} width={220} height={180} rx={10} fill={C.gold} stroke={C.ink} strokeWidth={PEN} />
            <text x={910} y={790} textAnchor="middle" fontFamily={F.hand} fontSize={44} fill={C.ink}>gold</text>
            <rect x={1200} y={740 - g} width={220} height={g} rx={10} fill="#9AE0B4" stroke={C.ink} strokeWidth={PEN} />
            <text x={1310} y={790} textAnchor="middle" fontFamily={F.hand} fontSize={44} fill={C.ink}>the economy</text>
            <Host from={from} to={to} x={380} />
          </Layer>
          <Shout x={1110} y={130} start={at(p, 'only so much') - from} text="ONLY SO MUCH GOLD" size={90} color={C.loss} stroke={C.ink} />
          <Note x={1600} y={300} start={at(p, "isn't enough") - from} text="not enough money to go around" size={46} color={C.inkSoft} rot={3} />
        </Paper>
      );
    }, {way: 7, dir: 'up'});
    add(c2, c3, (from) => <Paper><BrowserShot src="stik/whatismoney/web/fed-1971.png" imgW={1920} imgH={1950} url="federalreservehistory.org/essays/gold-convertibility-ends" source="Federal Reserve History (Federal Reserve System)" start={2} focusAt={14} focus={[130, 380, 1250, 330]} markAt={at(p, 'stopped swapping') - from} marks={[[136, 632, 760, 34]]} x={240} y={70} w={1440} h={720} /><Tag text="AUGUST 15, 1971" at={at(p, 'august') - from} x={1250} y={760} bg={C.gold} size={64} /></Paper>, {way: 7});
    add(c3, b, (from, to) => <Talk from={from} to={to} shouts={[{t: 'NOT BACKED BY GOLD', at: at(p, 'not been backed'), y: 300, size: 100, color: C.loss}, {t: 'SO... BY WHAT?', at: at(p, 'so what is'), y: 480, size: 120, color: C.ink}]} keys={[{f: 0, pose: 'explain'}, {f: at(p, 'so what is') - from, pose: 'think', dur: 8}]} />, {way: 7});
  }
  test(16, 7, ['pass', 'pass', 'pass'], ['fine', 'gold kept its value', 'yes'], ['trade', 'keep', 'count'], 'THE MYTH', 'Gold makes money safe.', 'the myth', 'Gold prices go up and down too.', 'gold prices');

  // ================= EXHIBIT 9: fiat (17) + test (18)
  {
    const p = 17; const [, b] = P(p);
    const z = zoomIn(p, 8, 8, 'fiat is');
    const c1 = at(p, 'guess first'), c2 = at(p, "that's almost"), c3 = at(p, 'so why is'), c4 = at(p, "that's it");
    add(z, c1, (from, to) => <Talk from={from} to={to} shouts={[{t: 'FIAT = "LET IT BE"', at: at(p, 'latin'), y: 250, size: 110, color: C.scarf}]} notes={[{t: 'money because a government says so', at: at(p, 'government says'), y: 450, size: 58}, {t: '...and because we all accept it', at: at(p, 'we all accept'), y: 570, size: 58, marker: true}]} />, {way: 8});
    const g = gapsIn(p)[0];
    if (g) add(c1, c2, (from) => <GuessScene from={from} q="How much does it cost to print one $100 bill?" opts={['$10', '$1', '11 cents']} answer={2} gap={g} optsAt={at(p, 'how much') - from + 12} />, {way: 8, dir: 'up'});
    add(c2, c3, (from) => <Paper><BrowserShot src="stik/whatismoney/web/fed-cost.png" imgW={1920} imgH={1950} url="federalreserve.gov/faqs/currency_12771.htm" source="Board of Governors of the Federal Reserve System · FAQ (2025 budget)" start={2} focusAt={12} focus={[540, 980, 1290, 330]} markAt={14} marks={[[545, 1244, 1270, 32]]} x={240} y={70} w={1440} h={720} /><Shout x={1450} y={830} start={at(p, 'almost') - from} text={`$100 = ~${Math.round(100 / COST_100)}× ITS COST`} size={64} color={C.money} stroke={C.ink} rot={-3} /></Paper>, {way: 8});
    add(c3, c4, (from, to) => <Talk from={from} to={to} shouts={[{t: '3 REASONS', at: at(p, 'three reasons'), y: 130, size: 90, color: C.ink}]} notes={[{t: '1. you pay your taxes with it', at: at(p, 'taxes'), y: 290, size: 60}, {t: '2. shops have to accept it', at: at(p, 'shops'), y: 420, size: 60}, {t: '3. everybody believes everybody else will', at: at(p, 'everybody believes'), y: 550, size: 52, marker: true}]} />, {way: 8});
    add(c4, b, (from) => <TwistLine from={from} lines={[{t: "THAT'S THE WHOLE TRICK:", at: 4, size: 90}, {t: 'IT WORKS BECAUSE', at: at(p, 'a dollar is') - from, size: 100}, {t: 'WE ALL AGREE IT DOES.', at: at(p, 'agree') - from, size: 110, color: C.gold}, {t: '(LIKE THE STONE IN THE SEA)', at: at(p, 'bottom of the sea') - from, size: 64, color: C.inkSoft}]} />, {noCaps: true, dir: 'up'});
  }
  test(18, 8, ['pass', 'meh', 'pass'], ['everywhere', 'slowly, no: prices tend to rise', 'perfectly'], ['trade', 'keep', 'count'], 'CLASSIC MISTAKE', 'Savings as cash under the mattress for years.', 'the mistake', "That's a slow leak.", "that's a slow");

  // ================= EXHIBIT 10: when trust breaks (19) + test (20)
  {
    const p = 19; const [, b] = P(p);
    const z = zoomIn(p, 9, 9, 'if money is');
    const c1 = at(p, "here's an example"), c2 = at(p, 'countries have'), c3 = at(p, 'guess first'), c4 = at(p, 'and a few');
    add(z, c1, (from, to) => <Talk from={from} to={to} shouts={[{t: 'MONEY = TRUST', at: at(p, 'if money is'), y: 260, size: 120, color: C.money}, {t: 'TRUST RUNS OUT?', at: at(p, 'runs out'), y: 470, size: 110, color: C.loss}]} />, {way: 9});
    add(c1, c2, (from, to) => {
      const f = useCurrentFrame() + from;
      const s0 = at(p, 'a $1 loaf'), s1 = at(p, '$1 ,024') > s0 ? at(p, '$1 ,024') : at(p, 'after') + 25;
      const day = Math.round(interpolate(f, [s0, s1], [0, DOUBLE_DAYS], clamp));
      const price = Math.pow(2, day);
      return (
        <Paper tint="#FFF1EA">
          <Layer><Bread x={560} y={420} s={2.2} /><Host from={from} to={to} x={1640} flip /></Layer>
          <div style={{position: 'absolute', left: 950, top: 200, fontFamily: F.hand, fontSize: 56, color: C.inkSoft}}>day {day}</div>
          <div style={{position: 'absolute', left: 950, top: 280, fontFamily: F.title, fontSize: 150, color: day > 5 ? C.loss : C.ink, WebkitTextStroke: `6px ${C.ink}`, paintOrder: 'stroke fill'}}>{usd(price)}</div>
          <Note x={1180} y={600} start={at(p, 'imagine prices') - from} text="prices double every day" size={56} marker />
          <Note x={960} y={800} start={10} text="example, not real data" size={38} color={C.inkSoft} />
        </Paper>
      );
    }, {way: 9, dir: 'up'});
    add(c2, c3, (from, to) => <VoxPlate src="stik/whatismoney/vox/hyper.png" dur={to - from}><Tag text="GERMANY, 1923" at={at(p, 'germany') - from} x={1180} y={150} bg="#FF9C9C" /><Tag text="ZIMBABWE, 2008" at={at(p, 'zimbabwe in 2008') - from} x={1180} y={300} bg={C.gold} /><Tag text="2009: A $100 TRILLION NOTE" at={at(p, 'printed') - from} x={1060} y={450} size={52} /></VoxPlate>, {way: 9});
    const g = gapsIn(p)[0];
    if (g) add(c3, c4, (from) => <GuessScene from={from} q="How many zeros are on a 100 trillion dollar note?" opts={['9', '12', String(ZEROS)]} answer={2} gap={g} optsAt={at(p, 'how many zeros') - from + 8} after={<Note x={480} y={620} start={0} text={(100 * 10 ** 12).toLocaleString('en-US')} size={60} marker />} />, {way: 9, dir: 'up'});
    add(c4, b, (from) => <TwistLine from={from} lines={[{t: 'BOUGHT BACK LATER FOR', at: 4, size: 90}, {t: 'LESS THAN $1.', at: at(p, 'less than') - from, size: 120, color: C.loss}, {t: 'PRINT FASTER THAN TRUST', at: at(p, 'when a government') - from, size: 90}, {t: '→ MONEY STOPS BEING MONEY.', at: at(p, 'stops being') - from, size: 90, color: C.gold}]} />, {noCaps: true, dir: 'up'});
  }
  test(20, 9, ['fail', 'fail', 'fail'], ['people stop accepting it', 'it loses value fast', 'prices keep jumping'], [['fail', 1], ['fail', 2], ['fail', 3]], 'THE LESSON', "Money isn't a law of nature.", 'the lesson', "It's a promise. Promises can break.", 'promises can');

  // ================= EXHIBIT 11: phones, cards & crypto (21) + test (22)
  {
    const p = 21; const [, b] = P(p);
    const z = zoomIn(p, 10, 10, 'today most');
    const c1 = at(p, 'in kenya'), c2 = at(p, 'then in 2009'), c3 = at(p, 'some people love');
    add(z, c1, (from, to) => {
      const f = useCurrentFrame() + from;
      const tap = at(p, 'you tap');
      const t = interpolate(f, [tap, tap + 25], [0, 1], clamp);
      return (
        <Paper>
          <Layer>
            <rect x={760} y={300} width={300} height={190} rx={18} fill="#C3A6F5" stroke={C.ink} strokeWidth={PEN} transform={`rotate(${-8 + t * 8} 910 395)`} />
            <Phone x={1450} y={460} s={0.9}><text x={0} y={0} textAnchor="middle" fontFamily={F.title} fontSize={44} fill={C.money}>{t > 0.9 ? 'PAID ✔' : ''}</text></Phone>
            <Host from={from} to={to} x={380} />
          </Layer>
          <Note x={1100} y={150} start={at(p, 'barely touch') - from} text="barely any cash" size={60} />
          <Note x={1100} y={780} start={at(p, 'numbers move') - from} text="numbers move between accounts" size={56} marker />
        </Paper>
      );
    }, {way: 10});
    add(c1, c2, (from, to) => (
      <Paper>
        <Layer><Phone x={1250} y={450} s={1.1}><rect x={-80} y={-120} width={160} height={90} rx={14} fill={C.money} stroke={C.ink} strokeWidth={4} /><text x={0} y={-62} textAnchor="middle" fontFamily={F.title} fontSize={34} fill={C.white}>SENT ✔</text></Phone><Host from={from} to={to} x={380} /></Layer>
        <Tag text="KENYA · 2007 · M-PESA" at={at(p, 'kenya') - from} x={760} y={130} bg={C.gold} size={58} />
        <Note x={1250} y={820} start={at(p, 'no bank account') - from} text="no bank account needed" size={56} marker />
      </Paper>
    ), {way: 10, dir: 'up'});
    add(c2, c3, (from, to) => {
      const f = useCurrentFrame() + from;
      const rows = ['A → B', 'B → C', 'C → D', 'D → A', 'B → D'];
      const yap = at(p, 'stone money');
      return (
        <Paper>
          <div style={{position: 'absolute', left: 820, top: 160, width: 560, background: C.white, border: `${PEN}px solid ${C.ink}`, borderRadius: 18, padding: '18px 30px', boxShadow: `12px 12px 0 ${C.ink}`}}>
            <div style={{fontFamily: F.title, fontSize: 44, color: C.ink}}>PUBLIC RECORD</div>
            {rows.map((r, k) => (useCurrentFrame() >= 10 + k * 8 ? <div key={k} style={{fontFamily: F.hand, fontSize: 48, color: C.ink, borderTop: `3px dashed ${C.grid}`, padding: '4px 0'}}>#{k + 1} · {r}</div> : null))}
          </div>
          <Tag text="2009: BITCOIN" at={at(p, 'bitcoin') - from} x={1440} y={200} bg="#C3A6F5" size={58} rot={3} />
          <Note x={1600} y={420} start={at(p, 'no bank and') - from} text="no bank, no government" size={46} />
          {f >= yap ? <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}><g transform={`translate(1600 640) scale(${spring({frame: f - yap, fps: 30, config: {damping: 10, stiffness: 200}})})`}><StoneWheel x={0} y={0} r={90} /></g></svg> : null}
          <Note x={1600} y={790} start={yap - from} text="= Yap's stone money, in a computer" size={44} marker />
          <Layer><Host from={from} to={to} x={380} /></Layer>
        </Paper>
      );
    }, {way: 10});
    add(c3, b, (from, to) => <Talk from={from} to={to} notes={[{t: 'some people love crypto', at: at(p, 'love crypto'), y: 220, size: 60}, {t: 'some lost a lot of money on it', at: at(p, 'lost a lot'), y: 340, size: 60, color: C.loss}]} shouts={[{t: 'SAME IDEA:', at: at(p, 'same idea'), y: 520, size: 90, color: C.ink}, {t: 'A SHARED RECORD', at: at(p, 'shared record'), y: 650, size: 100, color: C.money}]} />, {way: 10});
  }
  test(22, 10, ['pass', 'meh', 'pass'], ['instantly', 'cards: like the currency · crypto: wild swings', 'easily'], ['trade', 'keep', 'count'], 'CLASSIC MISTAKE', '"New money" means easy money.', 'classic mistake', 'Guaranteed profits? Walk away.', 'if someone');

  // ================= EXHIBIT 12: bank money (23)
  {
    const p = 23; const [a, b] = P(p);
    const c0 = at(p, "it's bank money"), c1 = at(p, 'guess first'), c2 = at(p, 'the other'), c3 = at(p, "and here's the wild"), c4 = at(p, 'it types'), c5 = at(p, "that's why the money"), c6 = at(p, 'remember the clay');
    add(a, c0, (from, to) => <Timeline done={11} focus={11} zoomTo={11} zoomAt={to - from - 14} popAt={-30} />, {dir: 'zoom'});
    add(c0, c1, (from) => {
      const f = useCurrentFrame();
      const s = spring({frame: f - 2, fps: 30, config: {damping: 9, stiffness: 160}});
      return <Paper tint="#FFF3D6"><Layer><g transform={`translate(960 420) scale(${2.4 * s})`}><ExBadge i={11} r={110} reveal /></g></Layer><Shout x={960} y={760} start={4} text="BANK MONEY" size={150} color={C.scarf} stroke={C.ink} rot={-3} /></Paper>;
    }, {dir: 'zoom', way: 11});
    const g = gapsIn(p)[0];
    if (g) add(c1, c2, (from) => <GuessScene from={from} q="UK: out of every £100 people and businesses hold, how many are notes & coins?" opts={['£50', '£20', `£${UK_CASH}`]} answer={2} gap={g} optsAt={at(p, 'how many pounds') - from + 8} />, {way: 11, dir: 'up'});
    add(c2, c3, (from) => {
      const f = useCurrentFrame();
      const w = interpolate(f, [6, 30], [0, 1], clamp);
      return (
        <Paper>
          <div style={{position: 'absolute', left: 160, top: 260, width: 1600, height: 170, display: 'flex', border: `${PEN}px solid ${C.ink}`, borderRadius: 20, overflow: 'hidden', background: C.white}}>
            <div style={{width: `${UK_CASH * w}%`, background: '#CFEBD6', borderRight: `6px solid ${C.ink}`}} />
            <div style={{width: `${(100 - UK_CASH) * w}%`, background: C.sky}} />
          </div>
          <Note x={260} y={500} start={8} text={`notes & coins ≈ ${UK_CASH}%`} size={56} rot={-3} />
          <Shout x={1100} y={350} start={at(p, 'bank deposits') - from} text={`BANK DEPOSITS ≈ ${100 - UK_CASH}%`} size={90} color={C.white} stroke={C.ink} />
          <Note x={960} y={640} start={at(p, 'numbers') - from} text="= numbers in accounts" size={70} marker />
          <Note x={960} y={800} start={12} text="UK, Bank of England (Quarterly Bulletin, 2014)" size={38} color={C.inkSoft} />
        </Paper>
      );
    }, {way: 11});
    add(c3, c4, (from) => <Paper><BrowserShot src="stik/whatismoney/web/boe-money.png" imgW={1920} imgH={1440} url="bankofengland.co.uk/quarterly-bulletin/2014/q1/money-in-the-modern-economy-an-introduction" source="Bank of England · Quarterly Bulletin 2014 Q1" start={2} focusAt={12} focus={[250, 840, 1430, 250]} markAt={at(p, 'gives someone') - from} marks={[[520, 1012, 1100, 34], [250, 1052, 520, 34]]} x={240} y={70} w={1440} h={720} /></Paper>, {way: 11, dir: 'up'});
    add(c4, c5, (from, to) => {
      const f = useCurrentFrame() + from;
      const typed = interpolate(f, [c4, c4 + 30], [0, 1000], clamp);
      return (
        <Paper>
          <div style={{position: 'absolute', left: 820, top: 130, width: 900, background: C.white, border: `${PEN}px solid ${C.ink}`, borderRadius: 20, boxShadow: `14px 14px 0 ${C.ink}`, overflow: 'hidden'}}>
            <div style={{background: C.sky, padding: '12px 26px', fontFamily: F.title, fontSize: 38, color: C.white}}>BORROWER'S ACCOUNT</div>
            <div style={{padding: '18px 30px 0', fontFamily: F.hand, fontSize: 40, color: C.inkSoft}}>new loan (example)</div>
            <div style={{padding: '0 30px 24px', fontFamily: F.title, fontSize: 130, color: C.money}}>+{usd(typed)}</div>
          </div>
          <Layer>{Array.from({length: 10}).map((_, k) => { const down = Math.floor((f - c4) / 3) % 10 === k && f - c4 < 30; return <rect key={k} x={840 + k * 86} y={620 + (down ? 8 : 0)} width={72} height={64} rx={10} fill={down ? C.gold : C.white} stroke={C.ink} strokeWidth={6} />; })}<Host from={from} to={to} x={380} /></Layer>
          <Shout x={1270} y={790} start={at(p, 'new money') - from} text="NEW MONEY, ON A KEYBOARD" size={74} color={C.scarf} stroke={C.ink} rot={-2} />
        </Paper>
      );
    }, {way: 11});
    add(c5, c6, (from, to) => <Talk from={from} to={to} notes={[{t: 'a promise from your bank, written in numbers', at: at(p, 'a promise from'), y: 560, size: 54, marker: true}]}><Stamp text="NEVER PRINTED" at={at(p, 'never printed') - from} x={1250} y={300} size={110} /></Talk>, {way: 11});
    add(c6, b, (from, to) => <VoxPlate src="stik/whatismoney/vox/ledger.png" dur={to - from} dir={-1}><Tag text="FULL CIRCLE" at={at(p, 'full circle') - from} x={1250} y={170} bg={C.gold} size={80} /><Tag text="MONEY = A RECORD OF WHO OWES WHAT" at={at(p, 'still a record') - from} x={900} y={360} size={48} /></VoxPlate>, {way: 11});
  }

  // ================= timeline + recap (24)
  {
    const p = 24; const [a, b] = P(p);
    const c1 = at(p, 'shells stones'), c2 = at(p, 'money is a shared'), r1 = at(p, 'quick recap');
    add(a, c1, (from) => {
      const f = useCurrentFrame() + from;
      const hi = f >= at(p, 'bottom row') ? 2 : f >= at(p, 'middle row') ? 1 : f >= at(p, 'top row') ? 0 : undefined;
      return <Timeline done={12} reveal12 rowHi={hi} popAt={-30} arrowAt={-60} />;
    }, {dir: 'zoom'});
    add(c1, c2, (from, to) => {
      const f = useCurrentFrame() + from;
      const items: [string, string][] = [['shell', 'shells'], ['stone', 'stones'], ['coin', 'coins'], ['paper', 'paper'], ['phone', 'bits']];
      return (
        <Paper>
          <Layer>{items.map(([ic, w], k) => { const t0 = at(p, w); const s = spring({frame: f - t0, fps: 30, config: {damping: 10, stiffness: 200}}); return f >= t0 ? <g key={k} transform={`translate(${330 + k * 320} 330) scale(${2.2 * s})`}><g transform="translate(-50 -50)"><ExGlyph icon={ic as 'shell'} /></g></g> : null; })}</Layer>
          <Shout x={960} y={600} start={at(p, 'material') - from} text="THE MATERIAL CHANGES" size={90} color={C.ink} />
          <Shout x={960} y={760} start={at(p, 'idea never') - from} text="THE IDEA NEVER DOES" size={100} color={C.scarf} stroke={C.ink} rot={-2} />
        </Paper>
      );
    }, {dir: 'up'});
    add(c2, r1, (from) => <TwistLine from={from} lines={[{t: 'MONEY IS A SHARED PROMISE', at: 4, size: 90, color: C.gold}, {t: 'THAT LETS STRANGERS', at: at(p, 'lets strangers') - from, size: 100}, {t: 'TRADE.', at: at(p, 'trade with') - from, size: 150, color: C.scarf}]} />, {noCaps: true, dir: 'up'});
    add(r1, b, (from, to) => {
      const cards: [string, string][] = [['1', 'Money has 3 jobs: trade, keep value, count.'], ['2', 'Money started as a promise. It still is.'], ['3', 'Most money is numbers in banks. It runs on trust.']];
      const ats = [at(p, 'one money has'), at(p, 'two money started'), at(p, 'three most')];
      const f = useCurrentFrame();
      return (
        <Paper tint="#FFF3D6">
          <Shout x={1200} y={110} start={2} text="QUICK RECAP" size={100} color={C.ink} />
          {cards.map(([n, t], k) => { const s = spring({frame: f - (ats[k] - from), fps: 30, config: {damping: 12, stiffness: 180}}); return f >= ats[k] - from ? <div key={k} style={{position: 'absolute', left: 800, top: 220 + k * 190, width: 1020, display: 'flex', gap: 24, alignItems: 'center', transform: `translateX(${(1 - s) * 120}px)`, opacity: Math.min(1, s * 1.5)}}><div style={{width: 120, height: 120, flexShrink: 0, borderRadius: 60, background: C.scarf, border: `${PEN}px solid ${C.ink}`, fontFamily: F.title, fontSize: 70, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{n}</div><div style={{fontFamily: F.hand, fontSize: 56, color: C.ink, lineHeight: 1.1}}>{t}</div></div> : null; })}
          <Layer><Host from={from} to={to} x={380} /></Layer>
        </Paper>
      );
    }, {dir: 'up'});
  }

  // ================= starter plan + pop quiz (25)
  {
    const p = 25; const [a, b] = P(p);
    const q0 = at(p, 'pop quiz'), bank = at(p, 'in a bank'), scam = at(p, 'and if someone');
    const prof: [string, string, string, number][] = [['CASH IN A DRAWER', 'Keep a little for emergencies, not your whole future.', '#FFC85C', at(p, 'cash in a drawer')], ['MONEY IN A BANK', 'Check your deposit protection: up to how much?', '#9AE0B4', bank], ['"NEW MONEY", GUARANTEED PROFITS', 'Red flag. Real money is boring.', '#FF9C9C', scam]];
    const Plan: React.FC<{from: number; to: number}> = ({from, to}) => {
      const f = useCurrentFrame() + from;
      const cur = prof.reduce((acc, x, k) => (f >= x[3] ? k : acc), -1);
      return (
        <Paper>
          <Shout x={1210} y={100} start={2} text="WHAT THIS MEANS FOR YOU" size={80} color={C.ink} />
          {prof.map(([h, t, col, s], k) => (f >= s - 4 ? <div key={k} style={{position: 'absolute', left: 760, top: 190 + k * 205, width: 1080, background: col, border: `${PEN}px solid ${C.ink}`, borderRadius: 18, padding: '16px 28px', transform: `scale(${k === cur ? 1.03 : 0.97})`, opacity: k === cur ? 1 : 0.6, boxShadow: k === cur ? `12px 12px 0 ${C.ink}` : 'none'}}><div style={{fontFamily: F.title, fontSize: 44, color: C.ink}}>IF IT'S {h}</div><div style={{fontFamily: F.hand, fontSize: 48, color: C.ink}}>{t}</div></div> : null))}
          <Layer><Host from={from} to={to} x={370} /></Layer>
        </Paper>
      );
    };
    add(a, bank, (from, to) => <Plan from={from} to={to} />, {dir: 'up'});
    add(bank, scam, (from) => (
      <Paper>
        <BrowserShot src="stik/whatismoney/web/fdic.png" imgW={1920} imgH={1950} url="fdic.gov/resources/deposit-insurance/understanding-deposit-insurance" source="FDIC (U.S. Federal Deposit Insurance Corporation)" start={2} focusAt={12} focus={[500, 1060, 680, 400]} markAt={at(p, 'up to how much') - from} marks={[[506, 1368, 630, 34], [506, 1404, 560, 34]]} x={120} y={70} w={1100} h={720} rot={-1} />
        <div style={{position: 'absolute', left: 1290, top: 150, width: 560, background: C.white, border: `${PEN}px solid ${C.ink}`, borderRadius: 18, padding: '18px 26px', boxShadow: `12px 12px 0 ${C.money}`, transform: 'rotate(1.5deg)'}}>
          <div style={{fontFamily: F.title, fontSize: 40, color: C.ink}}>EXAMPLES (2025)</div>
          <div style={{fontFamily: F.hand, fontSize: 42, color: C.ink}}>USA: $250,000 · FDIC</div>
          <div style={{fontFamily: F.hand, fontSize: 42, color: C.ink}}>EU: €100,000</div>
          <div style={{fontFamily: F.hand, fontSize: 42, color: C.ink}}>UK: £120,000 (from Dec 2025)</div>
          <div style={{fontFamily: F.hand, fontSize: 32, color: C.inkSoft, marginTop: 8}}>per depositor, per bank · rules differ by country</div>
        </div>
        <Note x={1570} y={640} start={at(p, 'two minutes') - from} text="takes 2 minutes!" size={60} marker />
      </Paper>
    ));
    add(scam, q0, (from, to) => <Plan from={from} to={to} />);
    const G = gapsIn(p);
    const qs: {q: string; ans: string}[] = [{q: 'What are the 3 jobs of money?', ans: 'TRADE · KEEP · COUNT!'}, {q: 'What backs a dollar today: gold or trust?', ans: 'TRUST!'}, {q: 'Most money today is... cash, gold, or numbers in banks?', ans: 'NUMBERS IN BANKS!'}];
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
            {g && f >= g.at - from && f < rv ? <div style={{position: 'absolute', left: 900, top: 560, width: 120, height: 120, borderRadius: 60, background: C.white, border: `${PEN}px solid ${C.ink}`, fontFamily: F.title, fontSize: 70, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{left}</div> : null}
            <Shout x={960} y={640} start={rv} text={qs[k].ans} size={k === 0 ? 110 : 140} color={C.money} stroke={C.ink} rot={-3} />
          </Paper>
        );
      }, {dir: k === 0 ? 'up' : 'left'});
    });
    const w = at(p, 'if you got');
    add(w, b, (from, to) => <Talk from={from} to={to} shouts={[{t: '3/3?', at: w, y: 300, size: 200, color: C.money}, {t: 'BETTER THAN MOST ADULTS!', at: at(p, 'most adults'), y: 520, size: 74, color: C.ink}]} keys={[{f: 0, pose: 'celebrate'}]} eyes="happy" />);
  }

  // ================= CTA (26)
  {
    const p = 26; const [a] = P(p);
    const nx = at(p, 'next time'), ep = at(p, "that's the next");
    add(a, nx, (from, to) => (
      <Paper tint="#FFF3D6">
        <Shout x={1230} y={170} start={4} text="WHICH EXHIBIT SURPRISED YOU?" size={70} color={C.ink} />
        <Note x={1230} y={300} start={at(p, 'comments') - from} text="drop the number in the comments!" size={60} marker />
        <Layer>{EXHIBITS.map((_, i) => <g key={i} transform={`translate(${880 + (i % 6) * 120} ${470 + Math.floor(i / 6) * 150})`}><ExBadge i={i} r={48} reveal /><text x={0} y={-56} textAnchor="middle" fontFamily={F.title} fontSize={26} fill={C.ink}>{i + 1}</text></g>)}<Host from={from} to={to} x={400} /></Layer>
      </Paper>
    ), {dir: 'up'});
    add(nx, ep, (from, to) => <VoxPlate src="stik/whatismoney/vox/paycheck.png" dur={to - from}><Tag text="ONE PAYCHECK" at={at(p, 'one paycheck') - from} x={1250} y={150} bg={C.gold} /><Tag text="WHERE DOES IT GO?" at={at(p, 'where it goes') - from} x={1180} y={300} /><Tag text="WHO TAKES A SLICE?" at={at(p, 'who takes') - from} x={1200} y={450} bg="#FF9C9C" /><Tag text="WHAT LANDS IN YOUR POCKET?" at={at(p, 'lands in') - from} x={1080} y={600} bg="#9AE0B4" size={50} /></VoxPlate>);
    add(ep, EP_FRAMES, (from, to) => {
      const f = useCurrentFrame() + from;
      return (
        <Paper tint="#FFF3D6">
          <div style={{position: 'absolute', left: 860, top: 260, width: 820, background: C.white, border: `${PEN}px solid ${C.ink}`, borderRadius: 20, padding: '22px 30px', boxShadow: `14px 14px 0 ${C.scarf}`, transform: `rotate(-1.5deg) scale(${spring({frame: f - ep, fps: 30, config: {damping: 12, stiffness: 180}})})`}}><div style={{fontFamily: F.hand, fontSize: 40, color: C.inkSoft}}>next episode · Learn with Stik</div><div style={{fontFamily: F.title, fontSize: 70, color: C.ink, lineHeight: 1.05}}>WHERE DOES YOUR PAYCHECK GO?</div></div>
          <Note x={1230} y={820} start={20} text={SRC_WM + ' · rules differ by country'} size={30} color={C.inkSoft} />
          <Layer><Host from={from} to={to} x={400} keys={[{f: 0, pose: 'pointUp'}, {f: at(p, 'see you') - from, pose: 'wave', dur: 8}]} eyes="happy" /></Layer>
        </Paper>
      );
    }, {dir: 'up'});
  }

  S.sort((x, y) => x.from - y.from);
  for (let i = 0; i < S.length - 1; i++) S[i].to = Math.max(S[i].to, S[i + 1].from);
  if (S.length) S[0].dir = 'none';
  return S;
};

// ---------------------------------------------------------------- sound
const WHOOSH = ['whoosh/whoosh_0453066f.wav', 'whoosh/whoosh_34ba7605.wav', 'whoosh/whoosh_416a411f.wav', 'whoosh/whoosh_7150994d.wav', 'swish/swish_176d7ceb.wav', 'swish/swish_19731735.wav', 'swish/swish_2aeffeb3.wav', 'swish/swish_45227812.wav'];

export const WhatIsMoneyEpisode: React.FC<{bare?: boolean}> = ({bare}) => {
  const shots = React.useMemo(buildShots, []);
  const noCaps = shots.filter((s) => s.noCaps).map((s) => [s.from + 4, s.to]);
  const music = [{src: 'stik/whatismoney/musicA.mp3'}, {src: 'stik/whatismoney/musicB.mp3'}];
  const sfx: {at: number; f: string; v: number}[] = [];
  shots.forEach((s, i) => sfx.push({at: s.from, f: WHOOSH[i % WHOOSH.length], v: 0.28}));
  gapSfx(sfx);
  return (
    <AbsoluteFill style={{background: C.paper}}>
      {shots.map((s, i) => (
        <Sequence key={i} from={s.from} durationInFrames={Math.max(1, s.to - s.from + OVER)}>
          <Push dir={s.dir ?? (i % 2 ? 'left' : 'up')}><ShotBody el={s.el} from={s.from} to={s.to} /></Push>
        </Sequence>
      ))}
      {exRuns(shots).map((r, i) => (
        <Sequence key={'h' + i} from={r.from} durationInFrames={r.to - r.from}><ExHeader i={r.way} /></Sequence>
      ))}
      {bare ? null : <Captions words={CAP_WORDS} hideFrom={noCaps} />}
      <Audio src={staticFile('stik/whatismoney/vo.wav')} />
      {Array.from({length: Math.ceil(EP_FRAMES / (210 * 30))}).map((_, k) => (
        <Sequence key={k} from={k * 210 * 30} durationInFrames={210 * 30}>
          <Audio src={staticFile(music[k % 2].src)} volume={(fr) => interpolate(fr, [0, 30, 210 * 30 - 60, 210 * 30], [k === 0 ? 0 : 0.11, 0.11, 0.11, 0], clamp) * (k * 210 * 30 + fr > EP_FRAMES - 90 ? Math.max(0, (EP_FRAMES - k * 210 * 30 - fr) / 90) : 1)} />
        </Sequence>
      ))}
      {sfx.map((s, i) => <Sequence key={'s' + i} from={s.at} durationInFrames={90}><Audio src={staticFile(`sfx/library/${s.f}`)} volume={s.v} /></Sequence>)}
    </AbsoluteFill>
  );
};

function gapSfx(out: {at: number; f: string; v: number}[]) {
  const gaps = PIECES.flatMap((_, i) => gapsIn(i));
  const seen = new Set<number>();
  for (const g of gaps) {
    if (seen.has(g.at)) continue; seen.add(g.at);
    for (let k = 0; k < Math.floor(g.len / 30); k++) out.push({at: g.at + k * 30, f: 'click/click_6dd06274.wav', v: 0.5});
    out.push({at: g.at + g.len + 2, f: 'chime/chime_05f7d9b6.wav', v: 0.45});
  }
}

const ShotBody: React.FC<{el: Shot['el']; from: number; to: number}> = ({el, from, to}) => <>{el(from, to)}</>;

const exRuns = (shots: Shot[]) => {
  const runs: {way: number; from: number; to: number}[] = [];
  for (const s of shots) {
    if (s.way === undefined) continue;
    const last = runs[runs.length - 1];
    if (last && last.way === s.way && s.from - last.to < 3) last.to = s.to + OVER;
    else runs.push({way: s.way, from: s.from + OVER, to: s.to + OVER});
  }
  return runs;
};
