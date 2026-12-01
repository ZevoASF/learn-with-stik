# Lecții — Learn with Stik

Learn with Stik (30.11.2026):
- Stik e un schelet cu unghiuri (`src/stik/poses.ts`), umerii la 24 px sub gât. Brațul ridicat peste ~130° trece prin cap și se vede doar mâna, ca o antenă: mâinile sus merg în V (aR ~118–125 cu cotul îndoit), nu drept în sus.
- Clipitul pornește decalat (`(frame + 40) % period`): la cadrul 0 (miniaturi, still-uri) Stik nu are voie să aibă ochii închiși.
- Remotion trebuie să aibă toate pachetele `@remotion/*` la aceeași versiune: `npm install @remotion/three` a adus remotion 4.0.543, iar three a rămas pe 4.0.539 („Version mismatch”). Instalează cu versiunea exactă a lui remotion.
- Wikipedia blochează Chrome-ul headless (429). Pentru capturi ca dovadă folosim surse oficiale (CFPB etc.), cu user-agent de browser și profil gol în scratchpad.
- Pe fundal de cerneală, Stik (linii negre) dispare: pune-l pe un disc de hârtie sau schimbă fundalul.
- În `simulate()` și în `at()` (timpii pe cuvinte) cifrele de pe ecran vin din cod și din voce, nu se scriu de mână: așa nu se pot desincroniza.
- Generările ElevenLabs (creative) cer credite: vocea ~1.700 / 100 s (2 variante), muzica ~900 / 2 variante, Gemini 3 Pro ~1.200 / imagine (4 variante implicit). Planul de 10.000 s-a terminat după voce; muzica a eșuat cu „Insufficient funds” fără să consume.
- Episod lung (30.11.2026): dacă scenele se termină la capătul bucății de voce, cele 0,45 s de pauză dintre bucăți rămân ecran gol. Fiecare scenă ține până începe următoarea.
- Prima scenă a episodului nu are tranziție de intrare: cu „zoom”/fade, cadrul 0 iese gol.
- faster-whisper pe GPU cere `cublas64_12.dll`, care lipsește pe acest calculator: rulăm pe CPU (`int8`, 12 fire); 12 minute de voce ≈ 10 minute de transcriere.
- Whisper scrie „Stick” pentru Stik: corectăm la subtitrare (`data.ts`), nu în voce.
- Cheia Gemini fără facturare dă 429 pe toate modelele de imagine; până atunci imaginile merg prin conectorul ElevenLabs (~1.200 credite/imagine Gemini 3 Pro, chiar și cu o singură variantă).
- Picioarele lui Stik pornesc din două șolduri (±9 px) și au o distanță minimă între tălpi; mersul e „din față” (genunchii se ridică pe rând), nu pași laterali care se încrucișează.
- S1E2 (1.12.2026): Whisper „medium” a sărit 3 fraze întregi la timpi (de ex. „After ten days? $1,024”), fără goluri mari care să le trădeze. După `stik_assemble.py`, compară cuvintele din `words_cache.json` cu scenariul (difflib) și re-transcrie doar fereastra lipsă; altfel subtitrarea pierde fraze și o tăietură poate cădea în mijlocul unui cuvânt.
- Capturile cu banner de cookies semitransparent (Bank of England) ies întunecate cu 50%: se refac înmulțind pixelii cu 255/valoarea fundalului alb, fără să accepți cookies.

