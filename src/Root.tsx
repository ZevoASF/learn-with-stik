import React from 'react';
import {Composition} from 'remotion';
import {STYLE_TEST_FRAMES, StikThumb, StyleTest} from './stik/StyleTest';
import {SEG1_FRAMES, Segment1} from './stik/s1e01/Segment1';
import {PoseSheet} from './stik/PoseSheet';
import {StikAvatar, StikBanner, StikCover, StikWatermark} from './stik/Brand';
import {EP_FRAMES as MONEY_FRAMES, MoneyEpisode} from './stik/money/Episode';
import {MoneyThumb} from './stik/money/Thumb';
import {MoneyShort, SHORTS, shortFrames} from './stik/money/Shorts';
import {EP_FRAMES as WIM_FRAMES, WhatIsMoneyEpisode} from './stik/whatismoney/Episode';
import {WhatIsMoneyThumb} from './stik/whatismoney/Thumb';
import {SHORTS as WIM_SHORTS, WhatIsMoneyShort, shortFrames as wimShortFrames} from './stik/whatismoney/Shorts';

export const RemotionRoot: React.FC = () => (
  <>
      <Composition id="stik-style-test" component={StyleTest} durationInFrames={STYLE_TEST_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="stik-s1e01-seg1" component={Segment1} durationInFrames={SEG1_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="stik-poses" component={PoseSheet} durationInFrames={60} fps={30} width={1920} height={1080} />
      <Composition id="stik-s1e01-money" component={MoneyEpisode} durationInFrames={MONEY_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="stik-s1e02-money-what" component={WhatIsMoneyEpisode} durationInFrames={WIM_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="stik-s1e02-money-what-thumb" component={WhatIsMoneyThumb} durationInFrames={1} fps={30} width={1280} height={720} />
      {WIM_SHORTS.map((s) => <Composition key={s.id} id={s.id} component={WhatIsMoneyShort} durationInFrames={wimShortFrames(s)} fps={30} width={1080} height={1920} defaultProps={{spec: s}} />)}
      <Composition id="stik-s1e01-money-thumb" component={MoneyThumb} durationInFrames={1} fps={30} width={1280} height={720} />
      {SHORTS.map((s) => <Composition key={s.id} id={s.id} component={MoneyShort} durationInFrames={shortFrames(s)} fps={30} width={1080} height={1920} defaultProps={{spec: s}} />)}
      <Composition id="stik-avatar" component={StikAvatar} durationInFrames={1} fps={30} width={800} height={800} />
      <Composition id="stik-yt-banner" component={StikBanner} durationInFrames={1} fps={30} width={2560} height={1440} />
      <Composition id="stik-fb-cover" component={StikCover} durationInFrames={1} fps={30} width={1640} height={624} />
      <Composition id="stik-watermark" component={StikWatermark} durationInFrames={1} fps={30} width={150} height={150} />
      <Composition id="stik-thumb" component={StikThumb} durationInFrames={1} fps={30} width={1280} height={720} />
  </>
);
