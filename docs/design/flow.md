# Flow-ul aplicației big-brain

**Definit:** 29.11.2026, împreună cu utilizatorul. Ecranele, în ordine, și ce se întâmplă între ele.

```
Prima vizită:  ① Clasa → ② Setul → ③ Subiectul → ④ Exerciții
Revenire:      Continuă ───────────────────────→ ④ Exerciții     (link „Schimbă” → ③ sau ②)

④ Exerciții (o serie = 20):
     răspuns corect → piese în cutie → „Construiește!” → piesele aterizează pe casă
După 20, 40, 60:  ⑤ Surpriză (full screen) → „Pune-o în casă” → ⑥ Rezumatul seriei
După 80:          ⑦ Casa terminată → Continuă („Casa e gata!”: Vezi casa / Construiește-o din nou)
```

## ① Clasa

- 4 carduri mari: Clasa 1, 2, 3, 4. Doar **clasa a II-a** e disponibilă; celelalte au lacăt și „În curând”.
- Alegerea se ține minte.
- Un link discret **„Pentru părinți”** (și pe Continuă) deschide panoul părinților.
- Lângă el, linkul de limbă: **„English”** / **„Română”** (scris în limba spre care duce; și pe Continuă).
  Alegerea se ține minte; la prima vizită, limba e cea a browserului.

## ② Setul

- **Casa modernă** (31153) disponibilă, cu progresul: „Exercițiul 34 din 80” și imaginea casei.
- 2–3 seturi „În curând”, cu **siluete proprii**, nu imagini oficiale ale seturilor.

## ③ Subiectul

- Maximum **3 carduri pe rând** (2 rânduri pline).
- Primul: **„Toate subiectele”** (cărămida galbenă „Tot”): fiecare serie de 8 are câte un exercițiu
  din 8 subiecte diferite, alese la întâmplare, deci cele 32 de exerciții ale casei le acoperă pe toate cele 9.
- Apoi cele **5 capitole** din programa clasei a II-a, cu număr, în ordinea de la școală:
  Numerele și calculele 0–100 · Numerele și calculele 100–1000 ·
  Scăderea cu împrumut, numărul necunoscut, probleme · Înmulțirea · Împărțirea.
- Apoi **viața de zi cu zi**, cu iconiță în loc de număr: Ceasul · Banii · Măsurători · Calendarul.
- Sub ele, cu lacăt, **„În curând”**, doar dacă e vreun subiect care urmează (acum nu e niciunul).
- Cu un capitol ales, seria amestecă ~60% capitolul și ~40% recapitulare din capitolele anterioare.
  Un subiect de viață de zi cu zi are doar exerciții din el (fără recapitulare).
- **Casa crește la fel, indiferent de subiect**: progresul ține de set, nu de subiect.

## Continuă (de la a doua vizită)

- „Bună, Sof!”, imaginea casei în starea de acum, progresul și un buton mare **Continuă**.
- **Înapoi** în bara de sus (→ ① Alege clasa).
- Linkuri mici: **Schimbă subiectul** (→ ③) și **Schimbă setul** (→ ②).
- Scopul: primul exercițiu la un singur clic distanță, în fiecare zi.
- **Casa gata** (32/32): „Casa e gata!” (+ „Ai terminat-o de N ori” de la a doua oară),
  butonul **Vezi casa** (→ ⑦) și linkul **Construiește-o din nou** (cu confirmare: casa pornește
  de la zero; skill-urile și numărul de case terminate rămân). Pe o casă gata nu mai pornesc
  serii noi; doar o serie deja deschisă (ex. ultimul exercițiu rezolvat, fără „Continuă”) se termină.

## ④ Exerciții

Layout pe laptop: **exercițiul în stânga, casa 3D în dreapta** (vezi `design-system.md`).

- Numpad pe ecran **și** tastatura; 2–4 variante pentru exercițiile cu alegere.
- Răspunsul cu numere se scrie în **căsuțe** (S Z U): de la stânga, implicit, sau de la unități, dacă
  Sof apasă pe căsuța din dreapta; poate apăsa oricând pe orice căsuță (și săgețile ← →).
- Greșeală: animație blândă + **indiciile apar pe rând** (prima greșeală: primul pas; a doua:
  toată rezolvarea) + încă o încercare. Fără „vieți”. **Nu treci mai departe până nu răspunzi
  corect**, deci casa se termină după exact 32 de exerciții (4 serii de 8).
- „N la rând” crește doar la răspunsuri corecte din prima, fără indiciu (★ în cutie).
- Răspuns corect: sunet + piesele câștigate „zboară” într-o **cutie cu piese** sub casă.
- Butonul **„Construiește!”** (sau tasta **B**) pune piesele pe casă, cu animația de cădere și
  click de cărămidă. Sof alege: după fiecare exercițiu sau mai multe deodată. Butonul pulsează
  discret cât timp sunt piese în cutie. Piesele câștigate din prima **strălucesc auriu** la
  aterizare, cu scântei. Camera se apropie de piesele construite și se depărtează lin pe măsură
  ce casa crește.
- La finalul seriei, piesele rămase în cutie se pun automat (cad pe casă odată cu surpriza).
- **✕ Ieșire:** „Vrei să te oprești? Seria rămâne salvată.” Seria se reia exact de unde a rămas.
- Butonul de **sunet** e vizibil pe toate ecranele.

## ⑤ Surpriza (după seriile 1–3)

- Full screen, fundal întunecat, **confetti**, animație fină.
- Surpriza **în 3D, rotindu-se**: seria 1 femeia, seria 2 papagalul, seria 3 bărbatul.
- Mesaj: „Ai deblocat: Papagalul!” + sunet de sclipici.
- **Numele:** sub surpriză, „Cum o / îl cheamă?” și un câmp de text (cel mult 20 de caractere).
  Butonul de mai jos merge **doar după ce e scris un nume**; numele nu se mai schimbă. Apoi titlul
  devine „Ana se mută în casă!”. Numele apare doar aici. La „Construiește-o din nou”, Sof alege
  nume noi. Dacă pagina se închide înainte de nume, surpriza rămâne fără nume.
- Butonul **„Pune-o / Pune-l în casă”**: surpriza zboară la locul ei pe model; dacă acolo încă
  nu e construit, stă pe cea mai înaltă piesă de sub locul ei (sau pe sol) și urcă singură când
  casa crește. Apoi **„Continuă”** → ⑥.
- Surpriza se salvează în momentul în care se termină seria: un reload pe ecranul ăsta duce la
  „Continuă”, iar surpriza e deja în casă.
- După seria 4 nu e surpriză: se merge direct la ⑦ (fără rezumatul seriei 4).

## ⑥ Rezumatul seriei

- Titlu după cât a rezolvat din prima (mereu încurajator: „Perfect!”, „Ești în formă!”,
  „Foarte bine!”, „Ai reușit!”), fanfară, confetti dacă n-a fost surpriză înainte.
- 3 carduri cu count-up: **pași câștigați**, **% din prima**, **timp de lucru**
  (timpul dintre acțiuni; o pauză contează cel mult 2 minute).
- **Încă o serie** sau **Gata pe azi**.

## ⑦ Casa terminată (după 32 de exerciții)

- Casa completă, cu toate surprizele la locurile lor, **rotire de sărbătoare**, confetti și
  sunet de sărbătoare (fanfara + sclipici). Casa în stânga, restul în dreapta.
- „Ai construit Casa modernă!” și 3 carduri cu count-up pe **tot setul**: **piese** (numărul real
  din model), **% din prima**, **timp de lucru** (în ore și minute peste o oră).
- **„Vezi cum ai construit-o”**: reluarea construcției în ~10 secunde, cu camera fixă pe casa
  completă; fiecare surpriză zboară în casă când reluarea ajunge la finalul seriei ei.
- **Gata** → Continuă. ⑦ se poate redeschide oricând din Continuă („Vezi casa”).
- **„Diploma ta”** → diploma de constructor (card modern cu medalie): numele, setul, câte exerciții,
  data terminării, % din prima și piesele; pe panoul indigo, **poza casei lui Sof făcută din modelul
  3D** (cu surprizele), cu o medalie; jos, ștampila „Big Brain”. **„Printează”** deschide dialogul
  de print (A4 orizontal; de acolo și „Salvează ca PDF”). „Înapoi” → ⑦.

## Panoul pentru părinți

Se deschide din linkul „Pentru părinți” (Clasa și Continuă), fără PIN; „Înapoi” duce la ecranul
de unde ai venit. Apar **doar subiectele deblocate**. Calculele sunt în `src/skills/scores.js`.

- **Scorul** unui skill = % exerciții rezolvate din prima. Sub 5 exerciții nu are procent
  („prea puține exerciții”). Niveluri: **Nou** (0) · **În lucru** (sub 60%) · **Bine** (60–84%) ·
  **Stăpânit** (de la 85%), fiecare cu iconiță și text. Capitolele, domeniile, materia și copilul
  au scorul ponderat cu numărul de exerciții.
- De sus în jos: data și **scorul general**; 4 carduri (exerciții rezolvate, din prima, timp de
  lucru, case terminate); **matricea**: barele pe domenii și **radarul cu 5 axe** (câte una pe
  capitol, linii drepte, procentul scris la fiecare axă, bulă la hover); **Merge bine / De exersat**
  (câte 3 skill-uri); **Progres în timp**: ultimele 14 zile din calendar, două grafice pe aceleași
  zile (bare = exerciții rezolvate, linie = % din prima, de la 5 exerciții pe zi), zilele libere
  rămân goale, bulă la hover / focus; istoricul se adună de la 05.12.2026, fără exercițiile sărite cu „=”;
  **toate skill-urile** pe capitole, cu **ultimele 5 greșeli** (cerința, exercițiul, ce a răspuns
  Sof, răspunsul corect, data).
- Jos, **Resetează statisticile** (cu confirmare): șterge scorurile pe skill-uri, greșelile și istoricul pe zile;
  casa, piesele, surprizele, timpul și casele terminate rămân.

## Ordinea de construire (PR-uri)

| PR | Ecrane |
|---|---|
| A ✅ | ①, ②, ③, Continuă (+ ecran temporar în locul exercițiilor) |
| B ✅ | ④ Exerciții, cutia cu piese, sunete, ieșirea din serie (+ final de serie temporar) |
| C ✅ | ⑤ Surpriza, ⑥ Rezumatul seriei (+ camera pe piesele construite, strălucirea pieselor din prima) |
| D ✅ | ⑦ Casa terminată, Continuă pentru casa gata („Construiește-o din nou”) |
| Panou 1 ✅ | Greșelile concrete salvate, scorurile (`skills/scores.js`) |
| Panou 2 ✅ | Panoul pentru părinți (ecranul, radarul, barele, lista de skill-uri) |
| Diplomă ✅ | Diploma de constructor după casa terminată (poza 3D, print A4) |
| Engleză | Interfața și exercițiile în engleză, linkul de limbă |
