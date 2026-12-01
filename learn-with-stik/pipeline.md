# Pipeline: cum se face un episod Learn with Stik

Un episod de 12–15 min se face **pe segmente** (un punct din meniu = un segment de ~1–2 min). Fiecare segment trece prin pașii de mai jos și se aprobă înainte de următorul; la final se lipesc.

## 1. Scenariu (`learn-with-stik/episoade/<id>/script.md`)
- Arcul pe punct: ce e → cum te prinde → **ghicește** → revelația cu cifra → **fraza de răsturnare** → ce faci → tachinarea punctului următor.
- Engleză simplă, propoziții scurte, persoana a doua. ~150 cuvinte/min.
- Lângă fiecare frază: registrul vizual (Stik / web / 3D / VOX) și ce se mișcă.
- Fiecare cifră: calculată în cod (cu ipotezele scrise pe ecran) sau cu sursă.

## 2. Voce (ElevenLabs, conectorul „creative”)
- Vocea lui Stik: **Todd – Clear, Engaging and Educational** (`g14YnDYCsy3k7XLlcKlO`), model `eleven_v4`, cu taguri de regie (`[warm, playful…, brisk pace]`, `[slower, serious]`).
- Câte un segment pe generare (~100 s ≈ 1.700 credite pentru 2 variante). Se alege varianta, se descarcă în `episoade/<id>/segN/`.
- `python scripts/stik_vo.py take.mp3 src/stik/<id>/wordsN.json public/stik/<id>/voN.mp3` → timpi pe cuvinte (faster-whisper) + anvelopa pentru gura lui Stik.

## 3. Muzică (ElevenLabs Music v2.5)
- O pistă pe segment (~900 credite / 2 variante), instrumentală, cu o pauză de tensiune unde e „ghicește”. Sub voce cu ~18–20 dB.

## 4. Imagini
- **Capturi web:** Chrome separat (`--headless=old`, user-agent de browser, profil gol în scratchpad, fără contul nimănui), 1280 px lățime, scale 1,5. Wikipedia blochează Chrome-ul automat: folosim surse oficiale (CFPB, bănci centrale, OECD) sau o captură făcută de mână. Se pun în `public/stik/<id>/web/`, iar în scenă primesc cadru de browser + marker pe fraza citată + sursa jos.
- **Planșe VOX și obiecte:** generate prin conectorul ElevenLabs (are `gemini-3-pro-image` = Nano Banana Pro, `gpt-image-2`, Seedream, Flux). ~1.200 credite pe 4 variante cu Gemini 3 Pro. Fără text, fără logouri, fără fețe reale. Obiectele se decupează local cu `rembg` (BiRefNet).
- **Higgsfield** e conectat, dar contul are 2 credite (plan gratuit): nu se folosește până nu se încarcă.

## 4b. Lipirea vocii (episoade lungi)
- Vocea se generează pe 4–6 bucăți; `episode.json` spune ordinea (poți intercala bucăți, ex. „Money Meter” după fiecare cale) și unde se pun pauzele de numărătoare („guess”).
- `python scripts/stik_assemble.py <episod>/episode.json` → o singură pistă WAV + `words.json` (cuvinte, bucăți, pauze) + anvelopa pentru gură. Transcrierile se păstrează în `words_cache.json`, deci rularea a doua oară durează secunde.
- Whisper scrie cifrele cu cifre („$1,000” în loc de „a thousand”): ancorele din cod și din `episode.json` se scriu la fel.
- `python scripts/stik_check_anchors.py src/stik/<ep>/Episode.tsx src/stik/<ep>/words.json` arată ancorele care nu se găsesc (altfel scena pornește la începutul bucății).

## 5. Scene (Remotion, `src/stik/`)
- Subtitrările (`captions.tsx`): o linie de max. ~30 de caractere, cuvântul spus sare în galben; stau în banda y 900–1060, deci tot ce contează în scenă stă deasupra lui y 870 (`FLOOR`). Pe scenele cu fraza-cheie scrisă mare, subtitrarea se ascunde.
- Stik gesticulează singur (`gestures()` din `data.ts`): o ipostază nouă la fiecare propoziție, cu excepții pe cuvinte („guess” → gândește, „but/careful” → stop).
- Kitul comun: `Stik`, `Note`, `Shout`, `Coin`, `DrawLine`, `Drift`, plus `web.tsx` (browser), `three.tsx` (3D), `vox.tsx` (colaj), `menu.tsx` (grila de capcane), `quiz.tsx` (ghicitoarea cu numărătoare).
- Scenele se leagă de cuvintele din voce (`at('twelve')` → cadrul în care se spune).
- Cadre de probă la fiecare tăietură (`npx remotion still …`), P0/P1/P2, reparat P0.

## 6. Sunet și randare
- Efecte reale din `public/sfx/library/` (procedura `proceduri/03`), 6–10 dB sub voce.
- Randare: `npx remotion render src/index.ts <id> out/stik/<id>.mp4` (3D cu `--gl=angle`).
- Verificare finală: `scripts/review_audio.py` (transcriere + volum).

## Conectări pentru mai multe modele de imagine (opțional)
Azi totul merge prin **ElevenLabs** (vocea, muzica și imaginile cu Gemini 3 Pro / GPT Image 2), deci nu e nevoie de altceva. Dacă vrei să plătești direct la sursă (de obicei mai ieftin pe imagine):
- **OpenAI (GPT Image):** cheie API din platform.openai.com → API keys. O pui ca variabilă de mediu Windows: `setx OPENAI_API_KEY "sk-..."` într-un terminal al tău, apoi repornești aplicația. Eu scriu scriptul care o citește; cheia nu ajunge în repo.
- **Google Gemini (Nano Banana):** cheia e pusă (30.11.2026), dar proiectul Google nu are facturarea activă, iar modelele de imagine răspund 429 („quota exceeded”). Activează Billing în Google AI Studio pentru proiectul cheii; scriptul `scripts/gemini_image.py` e gata.
- **Higgsfield:** e deja conectat; trebuie doar credite (plan plătit) ca să meargă generarea de imagini și video.
Cheile se introduc de tine, nu de mine.
