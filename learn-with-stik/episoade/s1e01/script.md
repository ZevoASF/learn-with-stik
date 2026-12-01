# S1E1 — Every Money Trap Explained in 15 Minutes

**Learn with Stik · Season 1: Money · Episode 1.** Format „Every X Explained” (vezi `../../referinta-every-x.md`): meniul cu 12 capcane deschide clipul și revine după fiecare capcană, cu bifă. Fără carduri de capitol.

Ciorna veche („Why Earning More Won't Make You Rich”) e păstrată în `ciorna-lifestyle-creep.md` și devine capcana 4.

## Meniul (12 capcane, ~65 s fiecare + deschiderea + finalul ≈ 14–15 min)
1. Minimum Payment ✅ (segmentul 1) · 2. Subscriptions · 3. Buy Now, Pay Later · 4. Lifestyle Creep · 5. The Car Loan · 6. Fake Sales · 7. Keeping Up · 8. Betting Apps · 9. "Guaranteed" Returns · 10. Hidden Fees · 11. Payday Loans · 12. ??? (amânarea, „I'll start next year”: cea care îi prinde pe toți; se dezvăluie la final, cu calculul a ce pierzi dacă începi cu 10 ani mai târziu)

## Segmentul 1 (0:00–1:42): deschiderea + capcana 1
Voce: ElevenLabs `eleven_v4`, vocea „Todd – Clear, Engaging and Educational”. Muzică: ElevenLabs Music v2.5, varianta A. Cod: `src/stik/s1e01/Segment1.tsx`, compoziția `stik-s1e01-seg1`.

| Timp | Registru | Ce se vede | Vocea |
|---|---|---|---|
| 0:00 | Stik | capcană de șoareci cu o monedă; Stik întinde mâna; SNAP! | Every money trap ever invented has one thing in common. It feels like a good deal... right up until it isn't. |
| 0:07 | meniu | grila cu 12 capcane; „???” tremură la „the very end”; zoom în capcana 1 | I'm Stik, and today I'm walking you through twelve of them… Let's go. |
| 0:22 | 3D | „TRAP #1 THE MINIMUM PAYMENT”, cardul 3D zboară și se învârte | Trap number one: the minimum payment. You've got a credit card, and you spent two thousand dollars on it. |
| 0:28 | web | pagina CFPB reală, camera merge pe paragraf, marker galben | The statement arrives, and right there, in a friendly little box… |
| 0:32 | Stik | extrasul, „Minimum payment due $60.00” încercuit; Stik ridică din umeri | …minimum payment due, sixty dollars. Sixty bucks? That's nothing. Easy! |
| 0:37 | interactiv | GUESS FIRST: ipotezele, A 1 an / B 3 ani / C 12 ani, **numărătoare de 4 s** (pauză în voce), „comment your answer” | But here's a question… One year? Three years? Or twelve years? |
| 0:54 | interactiv | C se face verde | Got your answer? It's twelve. Almost twelve years. |
| 0:58 | grafic | soldul (albastru) scade, dobânda (roșu) urcă peste linia de $2,000 | …nearly two thousand nine hundred dollars in interest. That's more than the stuff you bought. |
| 1:04 | VOX | colaj anii '50; $60 → $40 dobândă + $20 datorie; DEBT $2,000 → $1,980 | How? The minimum is built to cover the interest, plus a tiny slice… |
| 1:14 | grafic | cursa: $100 fix (verde, 26 luni) vs. minimul (roșu, 143 luni) | Now watch what happens if you pay a fixed one hundred dollars a month… One decision. |
| 1:25 | tipografie | „IT'S THERE TO KEEP YOU PAYING.” pe cerneală | The minimum payment isn't there to help you pay off your card. It's there to keep you paying. |
| 1:30 | Stik | THE FIX: 3 bife + comutatorul AUTOPAY | The fix: pick a fixed amount… put it on autopay. |
| 1:36 | meniu | capcana 1 bifată; telefonul (capcana 2) tremură | Trap one, done. And trap number two? It's hiding in your phone right now. |

## Cifrele (calculate în cod, `simulate()` din `Segment1.tsx`)
- Exemplu: $2,000 pe card, 24% pe an (2% pe lună), minimul = 3% din sold, cel puțin $25.
- Doar minimul: **143 de luni (~11,9 ani)**, dobândă totală **$2,887**.
- Fix $100/lună: **26 de luni**, dobândă **$580**.
- Luna 1: $2,000 × 24% ÷ 12 = **$40 dobândă**, deci din $60 doar **$20** scad datoria.
- Formula minimului diferă de la bancă la bancă și de la țară la țară; pe ecran scrie „example numbers”.

## Surse
- CFPB, „A box on my credit card bill says that I will pay off the balance in three years…” (captura): https://www.consumerfinance.gov/ask-cfpb/a-box-on-my-credit-card-bill-says-that-i-will-pay-off-the-balance-in-three-years-if-i-pay-a-certain-amount-what-does-that-mean-do-i-have-to-pay-that-much-if-i-pay-that-much-and-make-new-purchases-will-i-still-owe-nothing-after-three-years-en-36/
- Regulation Z §1026.7 (cerința de pe extras): https://www.consumerfinance.gov/rules-policy/regulations/1026/7/
