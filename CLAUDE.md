# Learn with Stik

Canal YouTube internațional (în engleză) cu **Stik**, un stickman-profesor: episoade lungi de 12–15 min în formatul „Every X Explained”, randate din cod cu Remotion, plus thumbnail și 2 Shorts per episod.

Răspunde utilizatorului în română. La începutul fiecărei sesiuni citește `learn-with-stik/LUCRU.md` (starea, ID-urile) și `lessons.md`.

**Rețeta completă a unui episod e skill-ul `.claude/skills/learn-with-stik-episode/`.** Urmează-l pas cu pas; S1E1 (`src/stik/money/`) și S1E2 (`src/stik/whatismoney/`) sunt modelele de stil aprobate de utilizator.

## Reguli
- Nu genera voce, muzică sau imagini (credite ElevenLabs) fără acordul utilizatorului pe scenariu și cost.
- Nicio cifră neverificată: calcule în cod sau surse oficiale arătate pe ecran. Educație, nu sfat financiar.
- Contract Remotion: fiecare cadru e funcție de `useCurrentFrame()`; fără animații CSS, `Math.random()` fără seed (`prand`), `Date.now()`.
- Tot ce e generat sau descărcat se trece în `licenses.md`.
- Commit doar la cerere.

## Structura
- `learn-with-stik/`: biblia canalului (`README.md`), research, banca de lecții, planul sezonului, `pipeline.md`, `LUCRU.md`, `episoade/<id>/` (scenariu, `episode.json`, bucățile de voce, prompturile planșelor).
- `src/stik/`: rig-ul lui Stik și kit-ul comun; un folder per episod. `src/Root.tsx` înregistrează compozițiile.
- `public/stik/<ep>/`: muzică, planșe VOX, capturi web, CTA-uri, thumbnail. `public/sfx/library/`: efectele CC0 folosite.
- `scripts/`: lipirea vocii (`stik_assemble.py`), verificări (`stik_check_anchors.py`, `stik_word_gaps.py`, `stik_compare_takes.py`), timpi pentru o bucată (`stik_vo.py`), imagini Gemini (`gemini_image.py`).
