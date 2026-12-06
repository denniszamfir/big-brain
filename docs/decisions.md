# Deciziile de produs

Toate deciziile luate cu utilizatorul, cu data lor când o știm. `CLAUDE.md` are doar rezumatul;
lista completă e aici. O decizie nouă se scrie aici (și, dacă schimbă ecranele, în `docs/design/flow.md`).

## Prima versiune

**Prima versiune e gata când:** Sof alege un set, rezolvă exerciții de matematică din
programa clasei a II-a (adunări, scăderi, înmulțiri etc., amestecate), câștigă piese și
termină de construit setul.

## Decizii luate

- Unitatea de recompensă = un **pas de construcție** din instrucțiuni (~2–3 pași/exercițiu).
- **Serie = 8 exerciții; Casa modernă = 32 de exerciții (4 serii)**, ca o casă să dureze ~30 de minute
  (decizia utilizatorului, 06.12.2026, după sesiunea cu Sof: 80 de exerciții au durat o oră și jumătate,
  „pur și simplu sunt multe”; înainte: serii de 20, casa de 80). Numărul de exerciții și lungimea seriei
  sunt setări ale setului (`exercises`, `seriesLength` în `catalog.js`). Casa începută înainte și-a păstrat
  proporția (40 din 80 → 16 din 32), cu surprizele, casele terminate și scorurile neschimbate.
  „Toate subiectele” cu 8 exerciții: câte unul din 8 subiecte diferite, alese la întâmplare.
  **Seturile mari** (de făcut la „Mai multe seturi”): o sesiune ≈ 30 de minute (~30 de exerciții), iar un
  set mare se împarte în mai multe sesiuni. Seturi de 600–1000 de piese.
- Fără limită zilnică: Sof poate termina un set într-o zi dacă vrea.
- Răspuns: tastatură fizică **sau** numpad pe ecran pentru calcule; 4 variante pentru ceas/figuri.
  **Cifrele în orice ordine** (decizia utilizatorului, 05.12.2026, după sesiunea cu Sof): răspunsul cu
  numere are câte o căsuță pentru fiecare cifră (S Z U, câte cifre are răspunsul), la toate
  exercițiile cu numere. Fără nicio alegere, scrie de la stânga, ca înainte. Apăsând pe căsuța
  unităților, scrie spre stânga (de la unități, ca pe coloane); poate apăsa oricând pe orice căsuță,
  iar săgețile ← → mută căsuța activă. „Verifică” merge cu toate căsuțele pline.
- Greșeală: animație blândă („încearcă din nou”) + indiciu pe ecran + încă o încercare.
  Fără „vieți”. Răspuns corect din prima = piesă strălucitoare.
- Fără mascotă și fără personaje ilustrate. Stil gamificat inspirat **doar de Duolingo**
  (via Mobbin): preluăm tipare, structură și animații (`docs/design/duolingo-patterns.md`),
  dar **paleta de culori e proprie**, nu verdele/albastrul Duolingo. Ilustrațiile vin mai târziu.
- Panou părinți pe același laptop, fără PIN: scor per skill, unde a greșit, unde merge bine
  (`docs/design/flow.md`). Scor = % din prima, fără procent sub 5 exerciții; niveluri Nou / În lucru
  (sub 60%) / Bine (60–84%) / Stăpânit (de la 85%). Radar cu o axă pentru fiecare capitol (9 de la 05.12.2026). Apar doar subiectele
  deblocate. Se păstrează ultimele 5 greșeli per skill. **Istoricul pe zile** (05.12.2026): ultimele
  14 zile din calendar, bare cu exerciții + linie cu % din prima (de la 5 exerciții pe zi), fără
  exercițiile sărite cu `=`; „Resetează statisticile” îl șterge și pe el.
- **Design system: „Curcubeu de cărămizi”** (`docs/design/design-system.md`): indigo, pepene și
  galben, fonturi Baloo 2 ExtraBold + Nunito, butoane-cărămidă. Text alb doar pe nuanțele `-strong`.
  Orice font nou trebuie să aibă ă, ș, ț (vezi `src/styles/fonts.test.js`).
- **Layout pe laptop:** exercițiul în stânga, casa 3D în dreapta (recompensă imediată).
- **Primul set: 31153 Modern House.** Surprize la final de serie: femeia → papagalul →
  bărbatul → casa completă.
  Sof dă un nume fiecărei surprize înainte s-o pună în casă (obligatoriu, cel mult 20 de caractere,
  nu se schimbă, apare doar pe ecranul surprizei; nume noi la „Construiește-o din nou”; 05.12.2026).
- **Limba** (decizia utilizatorului, 30.11.2026): română și engleză britanică, cu tot cu exercițiile.
  Link discret „English” / „Română” jos, pe Clasa și Continuă. Un vizitator nou pornește în limba
  browserului (română doar dacă browserul o are); progresul salvat înainte de engleză rămâne în română.
- **Diploma** (după casa terminată, din ⑦): card modern cu medalie, poza casei lui Sof din modelul 3D,
  ștampila „Big Brain”, buton „Printează” (A4 orizontal / PDF din dialogul de print), fără bibliotecă
  (decizia utilizatorului, 30.11.2026).
- **Sunete** scurte și blânde (corect, mai încearcă, click de cărămidă, combo, final, surpriză),
  cu buton de oprire mereu vizibil, fără muzică de fundal.
- **Tasta secretă =** (doar pentru părinte, mereu pornită, fără nimic pe ecran): pe ecranul de
  exerciții sare exercițiul curent (contează pentru casă, nu și în statisticile pe skill-uri), ca să
  ajungi repede la surpriză/rezumat/casa terminată. Codul: acțiunea `skip` din `session.js`.
  Decizia utilizatorului (29.11.2026), știind că `=` stă lângă Backspace.

- **Viață de zi cu zi** (decizia utilizatorului, 05.12.2026): patru subiecte noi, separate, fiecare cu
  cărămida lui (cu iconiță, nu cu număr) și cu axa lui pe radar: **Ceasul** (ore fixe, jumătăți,
  sferturi; „ce oră va fi peste…”), **Banii** (lei și bani de numărat, restul), **Măsurători**
  (cm, m, l, kg; calcule cu unități; metri și centimetri), **Calendarul** (zilele, lunile, unitățile
  de timp). Ceasul și banii nu mai au lacăt (înlocuiește decizia din 30.11). Intră în „Toate
  subiectele” (cu 9 subiecte, câte 2–3 exerciții din fiecare); o serie dintr-un subiect nou n-are
  recapitulare. Banii sunt desene simple, în culorile noastre, nu imagini ale banilor reali.
  Cărămida „Toate subiectele” scrie „Tot” în loc de „1–5”. Fără înmulțire nicăieri: „3 săptămâni”
  sau „3 m” se fac prin adunare (7 + 7 + 7, 100 + 100 + 100).

- **Înmulțirea, împărțirea și capitolele comasate** (decizia utilizatorului, 05.12.2026): înmulțirea
  și împărțirea se deschid acum (înlocuiește decizia din 30.11), ca două subiecte separate din programă
  (cu număr și cu recapitulare), fiecare cu tabla până la 10 × 10, numărul necunoscut, probleme cu o
  operație și „de n ori mai mult / mai puțin”. Împărțirea se scrie „:” în română și „÷” în engleză.
  Capitolele 1+2 și 3+4 s-au comasat în „Numerele și calculele de la 0 la 100” și „… de la 100 la
  1000”; scăderea cu împrumut rămâne separată. Progresul salvat cu capitolele vechi trece singur pe
  cele noi (`RENAMED_CHAPTERS`), fără să se piardă subiectul ales sau seria începută.

## Mai târziu

Mai târziu (nu în prima versiune): mai multe seturi de ales, subiecte Comper 2025-2026
(etapa 1, 2, națională, din PDF-uri), clasele 1/3/4, română, engleză, versiune de telefon.
