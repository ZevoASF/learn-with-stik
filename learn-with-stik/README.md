# Learn with Stik — biblia canalului

Canal YouTube internațional, în engleză. Gazda e **Stik**, un stickman-profesor. Canalul merge pe **sezoane de 10–15 episoade**; după un sezon se schimbă complet subiectul (S1 bani, apoi altceva: istorie, știință, psihologie…). Episoade de **12–15 minute**, 16:9 (1920x1080, 30 fps), animate din cod (Remotion, `src/stik/`).

Documente: [research.md](research.md) (canale, politică, bani) · [lectii.md](lectii.md) (banca de 54 de lecții și tehnicile canalelor de finanțe) · [referinta-every-x.md](referinta-every-x.md) (analiza clipului „Every Drug Explained”) · [sezon-1.md](sezon-1.md) · [pipeline.md](pipeline.md) (cum se face un episod, unelte, conectări).

## Poziționare
**„Școala de 15 minute cu un stickman: înveți un subiect întreg, pe bune, și te distrezi.”**
- **Curriculum, nu feed.** Fiecare sezon e un curs numerotat cu progres vizibil. Nimeni din finanțe nu face asta (toți publică după trenduri).
- **Calm și de încredere.** Hiturile din finanțe trăiesc din frică („crash”, „BREAKING”). Noi: evergreen, cifre calculate pe ecran, surse arătate („bonul” sursei).
- **Global.** Întâi principiul, apoi „verifică regulile din țara ta”. Exemplele merg în India, UK, SUA, Europa.
- **Unic vizual:** Stik desenat de mână + capturi web reale + grafică 3D + colaj VOX, în același clip. Canalele mari folosesc un singur stil.
- **Diferența de nișă:** stickmanii singuri nu sunt un avantaj („Finance With Stickman” are ~800 de vizualizări). Avantajul e **sistemul de predare**.

## Audiența
- **Primară:** 18–30 de ani, vorbitori de engleză (inclusiv nenativi: India, Filipine, Europa, Africa, SUA/UK), primul salariu sau student, „nimeni nu m-a învățat asta la școală”.
- **Secundară:** 30–45, care vor să recupereze; părinți care le arată copiilor.
- **Ce vor:** să înțeleagă repede, fără jargon, fără să fie judecați; un lucru concret de făcut azi.
- Engleză clară, propoziții scurte, fără idiomuri greu de tradus.

## Personajele
- **Stik** (gazda): cap rotund, fular portocaliu (semnătura canalului). Recuzită pe sezon: vizieră verde (bani), cască de explorator (istorie) etc.
- **Bob** (elevul fictiv, S1): are salariu, un card de credit și zero economii. **Panoul lui Bob** se actualizează în fiecare episod (cazul-fir al sezonului, după modelul „audit” al lui Caleb Hammer, dar fictiv).
- **Fee Goblin** (antagonistul): taxe, dobânzi, capcane. **Future Stik** (Stik bătrân, cu baston): consecințele pe termen lung.
- Regula de politică YouTube: nimeni nu ajunge de fiecare dată în aceeași situație, cu același rezultat.

## Formatul episodului (fără carduri de capitol)
Capitolele **nu apar pe ecran** ca planșe. Structura există, dar trecerile sunt făcute de poveste:
- **Formatul „Every X Explained”** (din clipul de referință, 5,5M vizualizări): un **meniu cu toate punctele episodului** (grilă de iconițe) apare la început și revine între puncte, cu punctul terminat bifat. Privitorul vede cât a rămas și așteaptă „punctul lui”. E bara noastră de progres.
- Fiecare punct are același arc: **ce e → cum te prinde → momentul „ghicește” → cifra/revelația → fraza de răsturnare → ce faci**.
- **Cold open** cu Stik în primele 3 s, promisiunea și o **buclă deschisă** („ultimul îi prinde pe aproape toți”).
- Re-cârlig la 2–3 min (segmentele scurte țin atenția: studiul edX, Guo et al. 2014, arată scăderi după ~6 min).
- Final: recapitulare în 3 puncte, **un singur îndemn** (episodul următor), temă în comentariu fixat.

## Tehnici de interactivitate (în fiecare episod)
1. **Ghicește înainte de răspuns** (pauză + 3 variante + numărătoare de 5 s). Întrebările puse înainte cresc reținerea (cercetare pe pre-questions).
2. **Mini-test cu numărătoare** la mijloc; sub 10 s, ca să nu scadă retenția.
3. **Comentează A, B sau C** (cerere precisă, nu „lasă un comentariu”).
4. **Scor-te singur**: listă de verificare („un punct pentru fiecare…”).
5. **Calculator pe ecran**: aceeași sumă, două decizii, cifre calculate exact din cod.
6. **Mit → test → BUSTED/TRUE** (ștampilă).
7. **Temă în comentariul fixat** + sondaj în Community pentru episodul următor.
8. **Ecran final cu două drumuri** („Bob ia împrumutul” / „Bob refuză”).

## Cele patru registre vizuale (se amestecă în fiecare episod)
| Registru | Când | Cum |
|---|---|---|
| **Stik** (desen pe hârtie de caiet) | povestea, emoția, gagurile, ghicitorile | `src/stik/Stik.tsx` + kit |
| **Capturi web reale** | dovada: o pagină oficială, un articol, un regulament | Chrome separat, fără cont; cadru de browser, marker galben pe fraza citată, sursa scrisă jos |
| **Grafică 3D** | obiectul-cheie al punctului (card, monedă, casă, grafic în spațiu) | `@remotion/three`, desenat din cod |
| **Colaj VOX** | contextul și istoria („de unde vine asta”) | planșe generate (Gemini/GPT), decupaje cu margine de hârtie, halftone, cercuri de marker |
Fiecare registru are o culoare de cadru proprie, dar același „stilou” și aceleași fonturi (Luckiest Guy + Patrick Hand), ca totul să pară un singur canal.

## Ambalaj
- Titluri cu **răufăcător / secret / „cum te păcălesc”** sau formatul **„Every X Explained in N Minutes”**. Lungimea câștigătoare e 8–25 min.
- Miniatură fixă: Stik mare, o emoție, un obiect, 1–3 cuvinte, culoarea sezonului.
- Shorts: 3–5 tăieturi verticale per episod (fiecare „ghicește” e un Short gata făcut).

## Reguli de conținut și politică
- Nicio cifră neverificată: sumele de exemplu sunt marcate „example”, calculele se fac în cod, datele externe au sursă pe ecran și în descriere.
- Educație, nu sfaturi personalizate: „Educational only — not financial advice. Rules differ by country.”
- Vocea e sintetică și fictivă (ElevenLabs), nu clona unei persoane reale; bifăm „altered or synthetic content”.
- Ritm: un episod la 1–2 săptămâni. Monetizare: 1.000 abonați + 4.000 ore (8.000 ore de la 1.02.2027).
