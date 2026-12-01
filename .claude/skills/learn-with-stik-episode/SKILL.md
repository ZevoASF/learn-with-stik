---
name: learn-with-stik-episode
description: Make a full "Learn with Stik" YouTube episode (stickman teacher, English, 12–15 min, "Every X Explained" format) plus its thumbnail and 2 vertical trailer Shorts, end to end - script, ElevenLabs voice (Todd), music, VOX collage plates, official web captures, Remotion scenes, render. Use when the user asks for a new Stik episode, the next episode of the season, a Stik thumbnail or Stik Shorts, or wants to continue the Learn with Stik channel.
---

# Learn with Stik: un episod complet

Răspunde utilizatorului în română; episoadele sunt în engleză. Starea curentă a canalului e în `learn-with-stik/LUCRU.md`: citește-l întâi, apoi `lessons.md` (secțiunea Learn with Stik), `learn-with-stik/README.md` (biblia) și `learn-with-stik/pipeline.md`.

**Modelul de urmat:** S1E1 (`src/stik/money/`, „perfect” după utilizator) și S1E2 (`src/stik/whatismoney/`, același stil). Un episod nou copiază tiparul lor, nu se inventează alt stil.

## Livrabile per episod
1. Video lung 1920x1080, 30 fps, minim 12–13 min, -14 LUFS.
2. Thumbnail 1280x720: Stik mare, o emoție, un obiect, 1–3 cuvinte.
3. 2 Shorts 1080x1920 (≤ 60 s): o bucată din episod într-o fereastră + CTA nou spre clipul lung.

## Reguli fixe (utilizatorul le-a cerut)
- **Fără carduri de capitol.** Formatul „Every X Explained”: o **tablă/meniu cu 12 puncte pe 3 rânduri** (S1E1 Money Board, S1E2 Money Timeline) apare după hook, revine înaintea fiecărui punct (zoom în insignă, bife) și are al 12-lea ascuns („???”) până la final.
- **Hook foarte puternic** în primele 3 s, cu Stik pe ecran și o buclă deschisă rezolvată la punctul 12.
- Pe fiecare punct: ce e → poveste/calcul pe ecran → fraza de răsturnare (ecran negru `TwistLine`) → ce faci.
- După fiecare punct, un **„meter”** (S1E1 Money Meter, S1E2 Money Test TRADE/KEEP/COUNT) cu eticheta „Stik's rating (an opinion, not a statistic)” + **greșeala clasică / mitul / lecția**.
- **GUESS FIRST** de ~4 ori, cu numărătoare de 3,5 s (pauză inserată în voce) și 3 variante A/B/C (componenta `Quiz` are loc pentru 3).
- Final: recapitulare în 3 → plan de start pe 3 profiluri → **quiz de 3 întrebări** (numărătoare 3 s) → CTA cu episodul următor.
- Subtitrări mari, cuvânt cu cuvânt (`captions.tsx`), în banda y 900–1060; conținutul scenei stă deasupra lui y 870.
- **Nicio cifră neverificată:** calcule în cod (constante numite + formula) sau surse oficiale capturate pe ecran. Pe ecran: „example numbers · educational only · not financial advice”.
- Stik arată bine: fără brațe drept în sus prin cap, fără picioare încrucișate (vezi lecțiile din `lessons.md`).

## Pașii

### 1. Scenariu + plan, apoi STOP pentru aprobare
- Scrie `learn-with-stik/episoade/<id>/script.md` după modelul `s1e02-what-is-money/script.md`: tabla (12 puncte, 3 rânduri), dispozitivele, textul vocii pe 6 bucăți (A: hook + 1–4, B: 5–8, C: 9–11, D: 12 + recap + CTA, E: meter + greșeala pentru 1–11, F: plan + quiz), tabelul de cifre cu surse, scenele pe registre (Stik / web / 3D / VOX), livrabilele.
- ~2.300 de cuvinte ≈ 13 min la vocea lui Todd (2.107 cuvinte = 11:57 cu 7 pauze). Numără cu un script, nu din ochi.
- Verifică fiecare fapt (WebSearch, surse oficiale). Formulează prudent ce e anecdotă („the story goes”).
- Estimează costul ElevenLabs (vezi tabelul de mai jos) și **așteaptă acordul utilizatorului** înainte de orice generare.

### 2. Voce (ElevenLabs, conectorul „creative”)
- `creative_generate_speech`, `model_id: eleven_v4`, vocea **Todd `g14YnDYCsy3k7XLlcKlO`**, `flow_id: b7XJwscgFGv5NuWgLvlN`, 2 variante (implicit).
- Tag la începutul fiecărei bucăți: `[excited, energetic YouTube host, fast and punchy, big smile in the voice]`; `[short pause]` după fiecare întrebare „guess”.
- Cifrele scrise în litere în text („eleven cents”), anii cu cifre („1834”).
- Fă întâi `estimate_only` pe o bucată. Nu apela de două ori ca „retry”: fiecare apel costă.
- Descarcă variantele cu `creative_get_generations` + `curl` în `episoade/<id>/vo/takes/`, alege cu `python scripts/stik_compare_takes.py <episod> A1.mp3 A2.mp3 …` (Whisper small: durată + potrivire cu scenariul), confirmă îndoielile cu modelul medium pe fereastra suspectă. Copiază alegerile în `vo/A.mp3` … `F.mp3`.

### 3. Lipirea vocii
- `episode.json`: ordinea bucăților (E intercalat după fiecare punct), `gaps` (fraza după care vine pauza + lungimea), `pad: 0.45`, ieșirile `public/stik/<ep>/vo.wav` și `src/stik/<ep>/words.json`. Model: `episoade/s1e02-what-is-money/episode.json`.
- Rulează întâi cu ordine liniară ca să ai transcrierile (`words_cache.json`), citește textul și alege ancore unice; apoi ordinea finală. `python scripts/stik_assemble.py episode.json` (CPU, ~10 min prima dată, apoi secunde).
- **Obligatoriu:** `python scripts/stik_word_gaps.py episoade/<id>` compară cuvintele transcrise cu scenariul. Whisper sare uneori fraze întregi; re-transcrie fereastra lipsă și pune cuvintele în `words_cache.json`, apoi relipește.

### 4. Muzică și planșe (cu acordul pentru credite)
- Muzica: `creative_generate_in_flow`, `node_type: music`, `model_id: eleven_music_v2_5`, 2 variante = piesele A și B (3:30, funk-pop 112 BPM, fără voce). Ies la ~-13 LUFS → volum 0,11 în cod.
- Planșe VOX: `creative_generate_image`, `gemini-3-pro-image`, `generations_count: 1`, ~1.218 credite/planșă, 1376x768. Stilul + prompturile în `episoade/<id>/img/prompts.json` (fără text, fără logouri, fără persoane reale; dreapta 40% liberă pentru etichete). Uită-te la fiecare planșă înainte de a o folosi.
- Trece tot în `licenses.md`.

### 5. Capturi web oficiale
- Chrome headless separat, fără niciun cont: `chrome --headless=old --disable-gpu --hide-scrollbars --user-data-dir=<scratchpad>/chrome-prof --user-agent="<UA de desktop>" --window-size=1280,1300 --force-device-scale-factor=1.5 --virtual-time-budget=8000 --screenshot=<out>.png <url>` → 1920x1950.
- Taie bannerele de cookies (nu le accepta). Un overlay semitransparent se repară înmulțind pixelii (vezi lecțiile). Wikipedia blochează: folosește surse oficiale.
- Coordonatele `focus`/`marks` din `BrowserShot` sunt în pixelii capturii: desenează o grilă peste captură și citește-le de acolo.

### 6. Codul episodului (`src/stik/<ep>/`)
- `data.ts`: copie din `whatismoney/data.ts` (timpi, `at(piece, phrase)`, `gapsIn`, `gestures`, `CAP_WORDS` cu corecturile de subtitrare: Stick→Stik etc.).
- `kit.tsx`: tabla episodului (insigne + rânduri), header-ul punctului, meter-ul. Componente comune: `../kit` (Paper, Note, Shout, Coin, Layer, DrawLine), `../web` (BrowserShot), `../quiz`, `../three` (CoinStacks3D), `../money/kit` (CalcCard, VoxPlate, Tag, Crowd).
- `Episode.tsx`: un bloc per piesă de voce, scene legate de cuvinte cu `at(piece, 'phrase')`; fiecare scenă ține până începe următoarea; prima scenă fără tranziție. Indicii pieselor se citesc din `words.json` (`pieces`).
- Înregistrează în `src/Root.tsx` (doar liniile tale; alte sesiuni lucrează în același fișier). `npx tsc --noEmit -p .`
- `python scripts/stik_check_anchors.py src/stik/<ep>/Episode.tsx src/stik/<ep>/words.json` → 0 lipsă (excepție falsă: „i'm stik”, corectat în `data.ts`).

### 7. Verificare și randare
- Cadre-mostră: `npx remotion render src/index.ts <id> out/stik/<ep>-frames --sequence --image-format=jpeg --every-nth-frame=300 --scale=0.25 --gl=angle`, contact sheet cu PIL, notează P0/P1/P2, repară P0 (și P1 ieftine), re-verifică cu `npx remotion still … --frame=N`.
- Randare (în fundal, ~25 min): `npx remotion render src/index.ts <id> out/stik/<id>-raw.mp4 --gl=angle`, apoi `ffmpeg -i raw.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k out/stik/<id>.mp4`; verifică durata și LUFS (`-af ebur128`).

### 8. Thumbnail + Shorts
- `Thumb.tsx` (model `whatismoney/Thumb.tsx`), randat cu `npx remotion still`; copie în `public/stik/<ep>/thumb.png` (cardul final al Shorts).
- `Shorts.tsx`: copie din `whatismoney/Shorts.tsx`; `SHORTS` = intervale din episod (hook + tabla; un punct cu „guess”), total ≤ 60 s. Două CTA-uri de voce (~170 credite fiecare, 2 variante), transcrise cu `python scripts/stik_vo.py <cta.mp3> src/stik/<ep>/ctaA.json public/stik/<ep>/ctaA.mp3`.

### 9. Închidere
- Actualizează `learn-with-stik/LUCRU.md` (tabelul „Ce e gata”, costul, următorul pas) și `lessons.md` cu ce ai învățat.
- Nu face commit fără cerere. Fișierele mari regenerabile (`public/stik/**/vo.wav`, `vo/takes/`) nu intră în git.

## Costuri orientative (ElevenLabs, credite)
| Ce | Credite |
|---|---|
| Voce, 6 bucăți × 2 variante (~13 min) | ~26.700 (≈ 2,05 credite / caracter pentru 2 variante) |
| Muzică, 2 piese de 3:30 | ~1.800 |
| Planșă VOX Gemini 3 Pro | ~1.218 fiecare (6 → ~7.300) |
| CTA Shorts (2 × 2 variante) | ~680 |
| **Episod complet** | **~36.000** |
Generarea eșuează fără să consume dacă nu sunt credite („Insufficient funds”). Conectorul nu arată soldul: utilizatorul îl verifică.

## Unde e totul
- Documente: `learn-with-stik/` (LUCRU, README, research, lectii, sezon-1, pipeline, referinta-every-x, episoade/).
- Cod comun: `src/stik/` (Stik.tsx rig, poses.ts, kit.tsx, captions.tsx, web.tsx, three.tsx, quiz.tsx, rough.ts, theme.ts, Brand.tsx).
- Episoade: `src/stik/money/` (S1E1), `src/stik/whatismoney/` (S1E2).
- Asset-uri: `public/stik/<ep>/` (musicA/B, vox/, web/, cta*.mp3, thumb.png; vo.wav se regenerează cu `stik_assemble.py`).
- Scripturi: `scripts/stik_assemble.py`, `stik_check_anchors.py`, `stik_vo.py`, `stik_compare_takes.py`, `stik_word_gaps.py`, `gemini_image.py`.
