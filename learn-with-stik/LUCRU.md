# Learn with Stik — starea lucrului (citește întâi asta într-o sesiune nouă)

Actualizat: 30.11.2026. Răspunde utilizatorului în română; videoclipurile sunt în engleză.

## Ce cere utilizatorul (decizii luate)
- Canal YouTube internațional „Learn with Stik”: stickman-profesor, **sezoane de 10–15 episoade**, apoi subiect complet nou. S1 = bani.
- Episoade de **minim 12–13 min**, **fără carduri de capitol** pe ecran, foarte **entuziaste**, interactive, educative, cu un **hook foarte bun**.
- Pentru FIECARE episod se livrează: **video lung + thumbnail + 2 Shorts** de tip trailer (verticale, trimit spre clipul lung).
- Stiluri amestecate: scene cu Stik, capturi web reale (surse oficiale), grafică 3D, colaj VOX (planșe generate). Referință de format: „Every Drug & It's Effect Explained in 17 Minutes” (meniu cu iconițe care revine, arc fix pe punct) — `referinta-every-x.md`.
- **Subtitrări mari, foarte vizibile**, cuvânt cu cuvânt.
- **Rig-ul lui Stik trebuie să arate bine**: fără picioare încrucișate, cap la locul lui (reparat; vezi lecțiile din `lessons.md`).
- Utilizatorul a spus despre S1E1 „Every Way to Make Money”: „este perfect, mi-a plăcut tot”. **Păstrează exact acest stil și ritm** la episoadele următoare.
- Când contextul unei conversații se umple, continuăm într-un chat nou pornind de la fișierul acesta.

## Ce e gata
| Livrabil | Fișier | Compoziție |
|---|---|---|
| S1E1 „Every Way to Make Money Explained” (12:03, -14,5 LUFS) | `out/stik/stik-s1e01-money.mp4` | `stik-s1e01-money` |
| Thumbnail S1E1 | `out/stik/stik-s1e01-money-thumb.png` | `stik-s1e01-money-thumb` |
| Short 1 (hook + Money Board, ~44 s) | `out/stik/stik-s1e01-short1.mp4` | `stik-s1e01-short1` |
| Short 2 (calea 1 + „guess”, ~58 s) | `out/stik/stik-s1e01-short2.mp4` | `stik-s1e01-short2` |
| S1E2 „What Is Money, Really? Every Kind of Money Explained” (13:39, -14,6 LUFS) | `out/stik/stik-s1e02-money-what.mp4` | `stik-s1e02-money-what` |
| Thumbnail S1E2 („WORTH $100?!” + 11¢) | `out/stik/stik-s1e02-money-what-thumb.png` | `stik-s1e02-money-what-thumb` |
| S1E2 Short 1 (hook + Money Timeline) | `out/stik/stik-s1e02-short1.mp4` | `stik-s1e02-short1` |
| S1E2 Short 2 (exponatul 12 + „guess” 3 din 100) | `out/stik/stik-s1e02-short2.mp4` | `stik-s1e02-short2` |
| Segmentul vechi „Every Money Trap” (doar capcana 1, test) | `out/stik/stik-s1e01-seg1-final.mp4` | `stik-s1e01-seg1` — NEFOLOSIT; ideea „12 capcane” poate deveni alt episod |
Proiectul are repo propriu (privat, ZevoASF/learn-with-stik), separat de Reel Studio.

## Unde e totul
- Biblia, research, lecții, sezon, pipeline: `learn-with-stik/` (`README.md`, `research.md`, `lectii.md`, `sezon-1.md`, `pipeline.md`, `referinta-every-x.md`).
- Episodul 1: `learn-with-stik/episoade/s1e01-money/` (`script.md` cu toate cifrele, `episode.json` = ordinea bucăților de voce + pauzele „guess”, `vo/A–F.mp3`, `vo/ctaA|ctaB.mp3`, `img/prompts.json`).
- Cod comun: `src/stik/` — `Stik.tsx` (rig), `poses.ts` (ipostaze, mers din față, `energize`), `kit.tsx`, `captions.tsx`, `web.tsx` (BrowserShot), `three.tsx` (Card3D, CoinStacks3D), `quiz.tsx`, `rough.ts`, `theme.ts`, `PoseSheet.tsx` (compoziția `stik-poses` pentru verificarea rigului).
- Cod episod: `src/stik/money/` — `data.ts` (timpi, `at(piece, phrase)`, gesturi automate, `CAP_WORDS`), `kit.tsx` (Money Board, WayHeader, CalcCard, VoxPlate, Tag, MoneyMeter, TwistLine, Crowd), `Episode.tsx` (toate scenele; `bare` = fără subtitrări), `Thumb.tsx`, `Shorts.tsx` (`SHORTS` = intervalele din episod + CTA).
- Asset-uri: `public/stik/money/` (vo.wav, musicA/B.mp3, vox/*.png, web/*.png, thumb.png, ctaA/B.mp3).
- Scripturi: `scripts/stik_assemble.py` (lipește vocea + words.json + pauze), `scripts/stik_check_anchors.py`, `scripts/stik_vo.py` (o singură bucată), `scripts/gemini_image.py`.

## Rețeta unui episod nou (exact cum s-a făcut S1E1)
1. Scenariu în `learn-with-stik/episoade/<id>/script.md`: hook „someone… / someone else… same 24 hours… it's HOW”, meniu/tablă cu N puncte, pe fiecare punct: ce e → calcul pe ecran → GUESS FIRST (la ~4 puncte) → fraza de răsturnare → „your move”; după fiecare punct un „meter” + greșeala clasică; final: recapitulare în 3, plan de start pe 3 profiluri, quiz de 3 întrebări, CTA cu episodul următor. ~1.900–2.100 cuvinte → ~12 min la vocea energică.
2. Voce: ElevenLabs conector „creative” (`mcp__9d8147ee-…__creative_generate_speech`), `eleven_v4`, vocea **Todd** `g14YnDYCsy3k7XLlcKlO`, tag `[excited, energetic YouTube host, fast and punchy, big smile in the voice]`, `[short pause]` după întrebările „guess”. Bucăți de ~2–3 min. Flow-ul ElevenLabs folosit: `b7XJwscgFGv5NuWgLvlN`.
3. `episode.json` + `python scripts/stik_assemble.py …/episode.json` (CPU; Whisper scrie cifre: „$1,000”, „10”). Apoi `python scripts/stik_check_anchors.py src/stik/<ep>/Episode.tsx src/stik/<ep>/words.json` → 0 lipsă.
4. Muzică: ElevenLabs Music v2.5 (`creative_generate_in_flow`, node `music`), 2 piese de 3:30, funk-pop 112 BPM, alternate; volum 0,11.
5. Imagini VOX: `creative_generate_image` cu `gemini-3-pro-image`, `generations_count: 1` (~1.200 credite/imagine). Prompturile și stilul în `img/prompts.json`. **Cheia Gemini directă** (variabila de utilizator `GEMINI_API_KEY`) dă 429 până când utilizatorul activează facturarea în Google AI Studio; atunci `scripts/gemini_image.py` merge direct.
6. Capturi web: Chrome headless cu user-agent de browser, profil gol în scratchpad (vezi `pipeline.md`); surse oficiale (CFPB, Investor.gov/SEC…); Wikipedia blochează.
7. Scene în `src/stik/<ep>/` copiind tiparul din `money/Episode.tsx`; conținutul stă deasupra lui y 870, subtitrările în banda 900–1060.
8. Cadre-mostră: `npx remotion render src/index.ts <id> out/stik/<id>-frames --sequence --image-format=jpeg --every-nth-frame=450 --scale=0.25 --gl=angle`, contact sheet, P0 reparate.
9. Randare: `npx remotion render … --gl=angle` (~25 min pentru 12 min), apoi `ffmpeg … -af loudnorm=I=-14:TP=-1.5:LRA=11`.
10. Thumbnail (Stik mare + 1 emoție + 1–3 cuvinte + insignele) și 2 Shorts (`Shorts.tsx`: interval din episod + CTA nou de ~5 s, ~120–150 credite).

## Credite (30.11.2026)
- ElevenLabs: S1E1 a costat ~35.000 credite (voce ~25k, muzică ~3,6k, imagini ~7,3k) + CTA ~270. Utilizatorul a reîncărcat contul o dată; verifică înainte de un episod nou (generarea eșuează cu „Insufficient funds” fără să consume).
- Higgsfield: 2 credite (plan gratuit) — nefolosit.

## S1E2 (gata, 1.12.2026)
- Cod: `src/stik/whatismoney/` (`data.ts` = copia din money + corecturi de subtitrare IOUs/rai/whose; `kit.tsx` = Money Timeline, ExHeader, MoneyTest TRADE/KEEP/COUNT, TwistLine, Stamp; `Episode.tsx`; `Thumb.tsx`; `Shorts.tsx`). Asset-uri: `public/stik/whatismoney/` (vo.wav, musicA/B, vox/6, web/5 capturi: Fed FAQ, Fed History 1971, parliament.uk, BoE 2014 (luminozitate refăcută după bannerul de cookies), FDIC).
- Vocea: `episoade/s1e02-what-is-money/` (`episode.json`, `vo/`, `words_cache.json` cu 3 corecturi de mână: „being money”, „After 10 days $1,024”, „stone money of Yap in a computer”, pe care Whisper le sărise). Lecție: după lipire, compară cuvintele cu scenariul (difflib), nu doar golurile mari.
- Cost total S1E2: ~36.500 credite ElevenLabs (voce 26.700, muzică 1.800, planșe 7.300, CTA 680).
- Neverificat de utilizator: ascultarea muzicii și vizionarea completă.

## Următorul pas propus
S1E3 „Where Does Your Paycheck Go?” (anunțat în CTA-ul S1E2; planșa VOX `paycheck.png` e deja făcută și poate fi refolosită). Aceeași rețetă; întâi scenariul și planul, cu acordul utilizatorului înainte de credite.
