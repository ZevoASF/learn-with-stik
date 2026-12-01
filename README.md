# Learn with Stik

Long-form YouTube explainers (12–15 min, English) hosted by **Stik**, a hand-drawn stickman teacher, in the "Every X Explained" format: a board of 12 points that returns between points, guess-first countdowns, an on-screen rating after every point, a 3-question quiz and a call to the next episode. Everything is rendered from code with [Remotion](https://www.remotion.dev/).

Each episode ships as: the long video (1920x1080), a thumbnail (1280x720) and two vertical trailer Shorts (1080x1920).

| Episode | Composition |
|---|---|
| S1E1 Every Way to Make Money Explained | `stik-s1e01-money` (+ `-thumb`, `stik-s1e01-short1/2`) |
| S1E2 What Is Money, Really? | `stik-s1e02-money-what` (+ `-thumb`, `stik-s1e02-short1/2`) |

## Setup
```
npm install
pip install faster-whisper numpy pillow
```
ffmpeg and Chrome must be on the machine.

The assembled voice tracks (`public/stik/<ep>/vo.wav`) are not in git. Rebuild them from the voice parts:
```
python scripts/stik_assemble.py learn-with-stik/episoade/s1e01-money/episode.json
python scripts/stik_assemble.py learn-with-stik/episoade/s1e02-what-is-money/episode.json
```

## Render
```
npx remotion studio
npx remotion render src/index.ts stik-s1e02-money-what out/stik-s1e02.mp4 --gl=angle
```
Then normalise loudness: `ffmpeg -i in.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac out.mp4`.

## Making a new episode
Follow `.claude/skills/learn-with-stik-episode/SKILL.md` (also used automatically by Claude Code). Channel bible: `learn-with-stik/README.md`; current state: `learn-with-stik/LUCRU.md`.

Voices, music and collage plates were generated with ElevenLabs on the owner's account; sound effects are CC0 (see `licenses.md` and `public/sfx/library/CREDITS.md`).
