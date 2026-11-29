# Tipare Duolingo → big-brain (web)

Sursă: Duolingo (iOS), studiat pe Mobbin, în special **cursul de Math**.
Scop: preluăm **tipare, structură și animații**, nu identitatea vizuală.

| Preluăm | Nu preluăm |
|---|---|
| Structura ecranului de exercițiu | Culorile Duolingo (verdele `#58CC02`, albastrul `#1CB0F6` ca primare) |
| Numpad + indiciu, butoane „apăsabile” | Mascota și personajele ilustrate din exerciții |
| Feedback în panou care urcă de jos | „Vieți” care se pierd la greșeli |
| Combo / „N la rând” | Monede, magazin, clasamente |
| Ecranul de final cu statistici | |
| Progres vizibil pe un obiect mare | |

Referințe Mobbin:
- [Duolingo — Math (23 de ecrane)](https://mobbin.com/flows/f6d8fdb3-666e-44e7-b064-d4d8d83385af?tab=screens)
- [Duolingo — o lecție completă de Math (40 de ecrane)](https://mobbin.com/flows/b3b90a43-d8f8-417a-b2b8-049174989b2a?tab=screens)
- [Duolingo — „Learning the letters”](https://mobbin.com/flows/ecf771ac-5086-47d5-a3b8-55d2378e1e72?tab=screens)

---

## Ideea principală pentru web: recompensa imediată

Duolingo dă recompensa **la final** de lecție. Pe ecranul lat de laptop putem s-o dăm
**la fiecare răspuns corect**:

```
┌──────────────────────────────┬──────────────────────────────┐
│ ✕   ████████░░░░░  4 la rând │                              │
│                              │                              │
│  Cât face?                   │        model 3D al setului   │
│                              │     (piesele aterizează aici │
│        47 + 28 = ?           │      la fiecare răspuns      │
│                              │      corect)                 │
│     ┌──┬──┬──┐               │                              │
│     │ 1│ 2│ 3│  numpad       │                              │
│     ├──┼──┼──┤               │   Exercițiul 12 / 80         │
│     │ …│ …│ …│               │   ███████░░░░░░░░░░░░        │
│                              │                              │
│  💡   [      VERIFICĂ      ] │                              │
└──────────────────────────────┴──────────────────────────────┘
```

- **Stânga:** coloana de exercițiu, în stil Duolingo, lățime maximă ~560 px.
- **Dreapta:** viewer-ul 3D (din spike-ul LDraw), cu progresul setului.
- **Telefon (mai târziu):** modelul se strânge într-o fereastră mică deasupra exercițiului.

*Status: **decis** (29.11.2026).*

---

## 1. Ecranul de exercițiu

Structură, de sus în jos:
1. **✕** (ieșire, colț stânga-sus) + **bara de progres** a seriei (20 de exerciții).
2. **Instrucțiunea** ca titlu scurt, la imperativ („Completează”, „Cât face?”).
3. **Exercițiul** în centru, cu text mare.
4. **Zona de răspuns**: numpad / variante.
5. **Un singur buton principal**, lat, jos: **VERIFICĂ** → după verificare devine **CONTINUĂ**.
   Butonul e dezactivat (gri) până există un răspuns.

Regula de aur: **o singură acțiune principală pe ecran.**

## 2. Introducerea răspunsului

- **Numpad pe ecran** (1–9, 0, ștergere), plus **tastatura fizică** în paralel (cifre, Backspace, Enter = Verifică).
  [Exemplu Duolingo: numpad + bec de indiciu](https://mobbin.com/screens/ef9d6413-1e91-4f2c-8317-25d63ceee5bf)
- **4 variante** ca „plăci” mari, pentru ceas și figuri geometrice. Varianta aleasă e evidențiată
  (fundal deschis + contur colorat).
- **Butoane „apăsabile”**: margine de jos mai groasă (3–4 px) în aceeași culoare, mai închisă.
  La apăsare, butonul coboară cu 2–3 px și marginea dispare: arată ca o tastă sau o cărămidă.
  Se potrivește cu tema de construcție.
- **💡 Indiciul** stă lângă butonul principal, ca buton secundar mic.

## 3. Verificare și feedback

Feedback-ul apare într-un **panou care urcă de jos** (peste butonul principal), cu iconiță,
mesaj scurt și butonul CONTINUĂ.

| | Corect | Greșit (versiunea big-brain) |
|---|---|---|
| Panou | culoarea „succes”, ✓ + mesaj („Bravo!”, „Exact!”) | culoare caldă, **nu roșu agresiv** |
| Mișcare | piesele aterizează pe model (dreapta) | câmpul de răspuns face un scurt „shake” |
| Text | mesaj variat, scurt | încurajare („Aproape! Mai încearcă o dată.”) + **indiciul** |
| Buton | CONTINUĂ | ÎNCEARCĂ DIN NOU |
| Recompensă | piesă **strălucitoare** dacă a fost din prima | piesa se câștigă oricum după răspunsul corect |

Corect/greșit nu se transmit doar prin culoare: mereu iconiță + text + mișcare.

## 4. Combo („N la rând”)

Deasupra barei de progres apare **„3 la rând”, „4 la rând”…** când copilul răspunde
corect consecutiv; bara își schimbă culoarea (gradient) cât ține seria.
La o greșeală, combo-ul dispare discret, fără mesaj negativ.

Idee big-brain: la 5 la rând → un **pas bonus** de construcție.

## 5. Matematică vizuală

Duolingo arată înmulțirea ca **grupuri de pătrățele** („Follow the pattern”).
La noi, natural: **cărămizi**. `3 × 2` = trei cărămizi de câte 2 știfturi; adunarea cu trecere
peste ordin = 10 cărămizi mici care se „lipesc” într-o bară de 10. Bun pentru indicii vizuale.

## 6. Finalul seriei (20 de exerciții)

- Titlu mare + o propoziție („20 din 20! Ești în formă.”).
- **3 carduri de statistici**: exerciții corecte din prima (%), timp, pași construiți.
  Cifrele apar cu animație de numărare (count-up).
- Un singur buton mare: **CONTINUĂ CONSTRUCȚIA** / **GATA PE AZI**.
- Dacă seria deblochează o surpriză (ex. o minifigurină din set), ea vine pe un ecran separat,
  înaintea statisticilor.
  [Exemplu Duolingo: final de lecție cu 3 carduri](https://mobbin.com/screens/fe966528-929c-475b-b917-9b342e3868a5)

## 7. Progres vizibil pe un obiect mare

Duolingo arată progresul unui „quest” pe o ilustrație mare cu bară „5/15”
([exemplu](https://mobbin.com/screens/75eb49d6-36de-47cd-85e2-d4a821a546d0)).
La noi, obiectul e **chiar setul în construcție**: pe ecranul de start, modelul 3D în starea
curentă + „Exercițiul 34 / 80”.

## 8. Ecranul de start (traseul)

Duolingo are un **traseu vertical** de noduri (lecții), cu cufere între ele.
Adaptare big-brain: traseul unui set = **seriile lui** (ex. 4 noduri × 20 de exerciții), iar între
ele, surprizele (o minifigurină, o parte spectaculoasă a modelului).

---

## Animații

| Moment | Animație | Durată |
|---|---|---|
| Apăsare buton | coboară 2–3 px, marginea de jos dispare | 80–100 ms |
| Selectare variantă | contur + fundal, mic „pop” de scală | 150 ms |
| Panou feedback | urcă de jos (slide-up) | 200–250 ms, ease-out |
| Răspuns greșit | shake orizontal al câmpului | ~300 ms |
| Bara de progres | se umple lin | 400 ms, ease-out |
| Combo | eticheta „N la rând” pulsează o dată | 300 ms |
| Piese noi pe model | cădere + „pop”, în cascadă (implementat în spike) | 450 ms |
| Final de serie | confetti + count-up la statistici | 1–1,5 s |

Respectăm `prefers-reduced-motion`: animațiile mari devin simple fade-uri.

## Recompense 3D posibile (din spike-ul LDraw)

Detalii tehnice: `docs/spikes/ldraw.md`. Fiecare piesă și sub-model e un obiect separat, deci:

- **Mișcare**: cădere (există), săritură, rotire, zbor în spirală.
- **Strălucire**: piesa strălucitoare (material clonat cu emisie), contur pe piesele noi.
- **Particule**: sclipici/confetti 3D unde aterizează piesele.
- **Cameră**: se apropie lin de piesele noi; rotire de sărbătoare la setul terminat.
- **Reluare**: time-lapse cu toată construcția la final.
- **„Planul”**: silueta transparentă a pieselor care urmează.
- **Minifigurine**: în modelele LDraw sunt sub-modele separate, cu nume (ex. X-wing 7140 are
  `Minifig - Luke Skywalker`, din 9 piese: picioare, șold, tors, brațe, mâini, cap, cască).
  Le putem păstra ca **surpriză la final de serie**, le putem anima (face cu mâna, sare)
  și le putem aduna într-o **vitrină**. De verificat: punctele de articulație ale pieselor.

Limite: nu inventăm ce nu e în model (dar putem compune minifigurine din biblioteca LDraw);
fără fizică realistă; efectele multe costă performanță (atenție pe telefon); aspect de
„jucărie 3D”, nu fotorealist.

## Culori: principii (paleta se alege la design system)

- **Paletă proprie**, care să nu amintească de Duolingo: fără verdele/albastrul lor ca primare.
- Modelul 3D e foarte colorat, deci interfața are o **bază calmă** (fundal deschis, neutru-cald)
  și **1–2 culori de accent** vii. Altfel interfața și setul „se bat”.
- Culori separate pentru **succes**, **„mai încearcă”** (cald, nu roșu) și **strălucire / bonus**.
- Contrast suficient pentru text (WCAG AA).
- 2–3 variante de paletă, din care alege utilizatorul.

## Decizii (29.11.2026)

- **Layout:** două coloane, exercițiul în stânga, casa 3D în dreapta.
- **Surprize între serii** (Modern House): femeia → papagalul → bărbatul → casa completă.
- **Sunete:** da, scurte și blânde, cu buton de oprire vizibil; detalii în
  `docs/design/design-system.md`.
- **Paleta:** „Curcubeu de cărămizi”, în `docs/design/design-system.md`.
