# Design system big-brain: „Curcubeu de cărămizi”

**Ales:** 29.11.2026, varianta C din 3.
**Specimen interactiv:** https://claude.ai/artifact/SeAr4wW1QZ66Gx4cEdCudc (privat)
**Bazat pe:** `docs/design/duolingo-patterns.md` (tipare), cu identitate vizuală proprie.

Caracter: **de joc, energic, contrast mare**. Litere groase, culori ca ale pieselor, butoane
care se apasă ca niște cărămizi. Fără mascotă, fără personaje ilustrate.

## Culori

Toate culorile se folosesc prin tokeni (variabile CSS), niciodată ca valori scrise direct.

| Token | Valoare | Folosire |
|---|---|---|
| `--bg` | `#F2F4FF` | fundalul aplicației |
| `--surface` | `#FFFFFF` | carduri, taste, panouri |
| `--ink` | `#1B1D3A` | text principal |
| `--muted` | `#646A8C` | text secundar, etichete |
| `--line` | `#DDE1F5` | contururi, șina barelor de progres, umbra tastelor |
| `--primary` | `#5338F5` | butonul principal, răspunsul scris, nodul seriei curente |
| `--primary-dark` | `#3720C9` | „marginea” de jos a butonului principal |
| `--on-primary` | `#FFFFFF` | text pe `--primary` |
| `--secondary` | `#FF4D6D` | combo („N la rând”), al doilea capăt al gradientului de progres |
| `--secondary-strong` | `#D52A4C` | butoane cu text alb pe culoarea secundară |
| `--accent` | `#FFD23F` | progresul setului, eticheta „+N pași”, becul de indiciu |
| `--accent-dark` | `#D6A900` | marginea de jos a elementelor accent |
| `--success` | `#0FA87A` | iconița ✓, nodurile de serie terminate |
| `--success-strong` | `#0A7D5A` | butonul „Continuă” după răspuns corect (text alb) |
| `--success-bg` | `#D7F5EA` | fundalul panoului „Corect” |
| `--success-ink` | `#07644A` | textul din panoul „Corect” |
| `--retry` | `#F2871E` | iconița ↻ „mai încearcă” |
| `--retry-strong` | `#B4560A` | butonul „Încearcă din nou” (text alb) |
| `--retry-bg` | `#FFEED9` | fundalul panoului „Mai încearcă” |
| `--retry-ink` | `#8C480A` | textul din panoul „Mai încearcă” |
| `--stage` | `#E6E9FF` | fundalul zonei 3D (casa) |
| `--stage-ground` | `#D3D8F5` | discul de sol de sub casă, în scena 3D |
| `--night` | `#14162E` | fundalul ecranului surprizei (text alb) |
| `--night-muted` | `#B9BDE6` | text secundar pe `--night` |
| `--night-ground` | `#2C2F57` | discul de sol de sub casă, pe ecranul surprizei |

**Regula textului alb:** text alb doar pe `--primary`, `--success-strong`, `--retry-strong`,
`--secondary-strong`. Culorile vii (`--success`, `--retry`, `--secondary`) sunt pentru
iconițe, contururi și umpleri, nu pentru fundal sub text mic.

Contrast verificat (WCAG): text pe fundal 14,9 · alb pe principală 6,5 · alb pe
`--success-strong` 5,1 · alb pe `--retry-strong` 4,9 · alb pe `--secondary-strong` 4,9 ·
text pe accent 11,3 · text secundar pe fundal 4,8 · alb pe `--night` 17,7 ·
`--night-muted` pe `--night` 9,7. Toate ≥ 4,5 (AA).

## Fonturi

| Rol | Font | Grosimi | Folosire |
|---|---|---|---|
| Titluri și cifre mari | **Baloo 2 ExtraBold** | 800 | instrucțiunea exercițiului, ecuația, titluri, statistici |
| Text și interfață | **Nunito** | 500, 700, 800 | indicii, etichete, butoane (800, majuscule) |

Ambele sunt găzduite local prin `@fontsource` (fără cereri către Google), cu fallback
`system-ui, sans-serif`.

**De ce nu Lilita One** (alegerea inițială): nu are literele românești ă, ș, ț („sc□derea”).
Înlocuit pe 29.11.2026 cu Baloo 2 ExtraBold, ales de utilizator dintre 4 fonturi verificate.
Testul `src/styles/fonts.test.js` verifică diacriticele în fișierele fonturilor.

Scară: ecuația `3.2rem` · titlu mare `2rem` · titlu `1.35–1.5rem` · text `1rem` ·
etichete `0.75rem` majuscule, cu spațiere `0.06em`. Cifrele aliniate folosesc `tabular-nums`.

## Forme

- Raze: **14px** butoane și taste · **20px** carduri · pastile `999px`.
- **Butonul-cărămidă:** dedesubt are o „margine” de 4–5px în nuanța `-dark` (`box-shadow: 0 5px 0`).
  La apăsare coboară exact cât e marginea, iar marginea dispare.
- **Știftul:** tastele numpad-ului au un cerc mic (8px) în colțul dreapta-sus, ca o cărămidă 1×1.
  Bara de progres a seriei are știfturi albe pe umplere.
- Folosim chenare/umbre doar unde marchează un obiect separat (card, tastă, buton), nu peste tot.

## Componente

| Componentă | Descriere scurtă |
|---|---|
| Buton principal | `--primary`, text alb, majuscule, lat cât coloana; dezactivat = gri (`--line`) |
| Buton indiciu | alb cu contur, becul galben; stă în stânga butonului principal |
| Tastă numpad | 3 coloane, `0` ocupă 2 coloane, `⌫` pentru ștergere; tastatura fizică merge în paralel |
| Căsuțele răspunsului (`AnswerBoxes`) | câte o căsuță pe cifră, cu ordinul scris mic dedesubt (S Z U / H T O); goală = contur punctat `--line`, plină = contur plin, activă = contur `--primary` și cursor care clipește (oprit la `prefers-reduced-motion`); se pot apăsa |
| Panou feedback | urcă de jos peste butoane; „Corect” (verde) sau „Mai încearcă” (portocaliu, cu indiciu) |
| Bara seriei | exercițiile seriei (8), gradient `--primary` → `--secondary`, eticheta „N la rând” deasupra |
| Progresul setului | „Exercițiul 34 din 80”, bară `--accent`, „Pasul 116 din 272” |
| Nodurile seriilor | 4 pătrate-cărămidă: terminat (verde ✓), curent (`--primary`), viitor (alb) |
| Carduri statistici | 3 carduri: pași câștigați (`--accent`), % din prima (`--success-strong`), timp (`--primary`); eticheta colorată sus, cifra cu count-up (`StatCard`) |
| Confetti | cărămizi mici (cu știft) în culorile din tokeni, doar CSS, cad o dată; ascuns la `prefers-reduced-motion` |
| Ceasul (`ClockFace`) | cadran alb cu contur `--primary`, cifre 1–12; acul mic scurt, gros, `--ink`; acul mare mai lung, subțire, `--primary` (diferă prin lungime, grosime și culoare); acele se opresc înainte de cifre |
| Banii (`MoneyPile`) | desene simple, nu bani reali: bancnote dreptunghiulare, altă culoare de tokeni pentru fiecare valoare; monede rotunde `--accent`, mai mari la valori mai mari, cea de 50 de bani argintie (`--line`); valoarea mare + „leu/lei/ban/bani” dedesubt |
| Variante de răspuns | câte 4 pe rând (semne, ore, unități); șirurile de numere câte unul pe rând; cuvintele (zile, luni) câte două pe rând |
| Iconițele subiectelor | ceas, monedă, riglă, calendar: linie `currentColor`, în locul numărului pe cărămida subiectelor de viață de zi cu zi |

## Layout (laptop)

Două coloane: **exercițiul în stânga** (~1,05 fracțiuni) și **casa 3D în dreapta** (1 fracțiune),
în cardul aplicației. Sub 860px coloanele se pun una sub alta (pregătire pentru telefon, mai târziu).

## Surprizele dintre serii (setul 31153 Modern House)

| Final de serie | Surpriză |
|---|---|
| Seria 1 | minifigurina femeie |
| Seria 2 | papagalul |
| Seria 3 | minifigurina bărbat |
| Seria 4 | casa completă + rotire de sărbătoare (ecranul ⑦, fără surpriză separată) |

**Unde stă surpriza** (decis 29.11.2026): la locul ei din model dacă acolo e construit; altfel pe
cea mai înaltă piesă construită de sub locul ei, ori pe sol (`src/build/landing.js`). Când casa
crește sub ea, urcă singură la locul ei.

**Piesele „din prima”** (răspuns corect fără greșeală și fără indiciu) strălucesc auriu (`--accent`)
~1,5 s la aterizare, cu scântei; apoi revin la culoarea lor.

## Animații

Duratele sunt în `docs/design/duolingo-patterns.md` (tabelul „Animații”). Pe scurt: apăsare
80–100 ms · panou feedback 240 ms · shake la greșeală ~300 ms · bară de progres 400 ms ·
piese noi pe casă 450 ms · „pop” al casei ~420 ms. Cu `prefers-reduced-motion`, animațiile
devin aproape instantanee.

## Sunete

Scurte și blânde, cu un **buton de oprire mereu vizibil**. Fără muzică de fundal.

| Moment | Sunet |
|---|---|
| Răspuns corect | clinchet scurt, vesel |
| Mai încearcă | „bup” blând și grav (niciodată un sunet de eroare) |
| Piesele aterizează | click de cărămidă (sunetul „semnătură” big-brain) |
| N la rând | o notă care urcă puțin la fiecare răspuns la rând |
| Final de serie | fanfară scurtă, 1–2 s |
| Casa terminată | fanfara, apoi sclipiciul (~2 s) |
| Surpriză (minifigurină) | sclipici |

Sursa: generate în cod (Web Audio API) sau pachete gratuite CC0 (ex. Kenney) pentru click-ul
de cărămidă. Fără fișiere cu licență neclară.

## Accesibilitate

- Corect/greșit = culoare **și** iconiță (✓ / ↻) **și** text **și** mișcare.
- Focus vizibil pe orice element apăsabil (contur `--secondary`, 3px).
- Text mare, butoane mari, o singură acțiune principală pe ecran.
