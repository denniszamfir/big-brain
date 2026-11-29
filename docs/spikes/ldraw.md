# Spike: construcție LDraw 3D pas cu pas în browser

**Data:** 29.11.2026 · **Branch:** `spike/ldraw-viewer` · **Cod:** `src/spike/`

## Întrebarea

Putem afișa în browser, pe laptop, un set de ~1000 de piese și îl putem construi pas cu pas,
cu animație, în ritmul a ~80 de exerciții? Și cât de greu obținem modelul unui set?

## Verdict: ✅ merge

Toate criteriile de succes au fost atinse, cu marjă mare. Construcția 3D poate fi
mecanica centrală a big-brain. Riscul rămas nu e tehnic, ci de **conținut**:
să existe (sau să facem) modelul LDraw pentru setul ales.

## Măsurători

Laptopul de dezvoltare, Chrome (panoul de browser din aplicație), **build de producție**
(`npm run build` + `npm run preview`).

| Model | Piese | Pași | Pași / exercițiu (80) | Încărcare | FPS | Afișare pas nou |
|---|---|---|---|---|---|---|
| 10174 AT-ST UCS | 1065 | 329 | 4,1 | 0,97 – 1,09 s | 60 | ~1 ms |
| 7140 X-wing | 290 | 101 | 1,3 | 0,46 – 0,54 s | 60 | ~1 ms |

| Criteriu | Țintă | Rezultat |
|---|---|---|
| Încărcare model ~1000 piese | < 5 s | ✅ ~1 s |
| Fluiditate | ≥ 30 FPS | ✅ 60 FPS (maximul ecranului; scena e redesenată continuu) |
| Pas nou + animație | instant | ✅ ~1 ms pentru actualizare, animația pornește imediat |
| Pași suficient de fini | ≥ ~150 pentru 80 de exerciții | ✅ AT-ST: 329 · ⚠️ X-wing: 101 (set mic, 290 piese) |

Notă: în modul de dezvoltare (`npm run dev`) încărcarea AT-ST a durat 2,2 – 5,2 s,
pentru că acolo codul nu e optimizat. Contează cifrele din producție.

## Ce am învățat

1. **three.js `LDrawLoader` face aproape tot.** Fiecare grup primește `userData.buildingStep`,
   modelul primește `userData.numBuildingSteps`. Construcția = arăți grupurile cu
   `buildingStep <= pasul curent`.
2. **Sub-modelele se construiesc și ele pas cu pas.** Riscul din plan (un picior care apare
   dintr-o dată) nu există: `computeBuildingSteps` numără pașii și în interiorul sub-modelelor.
3. **Animația „cădere + pop” funcționează** (450 ms, piesele în cascadă). Poziția de start se
   calculează în coordonatele lumii și se convertește în cele ale părintelui, pentru că
   modelul și sub-modelele sunt rotite.

   | În aer | Aterizat |
   |---|---|
   | ![piese în aer](img/ldraw-animatie-in-aer.jpg) | ![piese la locul lor](img/ldraw-animatie-aterizat.jpg) |

4. **Materialele sunt partajate între piese** de aceeași culoare, deci nu putem face fade
   sau „strălucire” pe o singură piesă fără să-i clonăm materialul. Pentru aplicație:
   clonăm materialul doar pentru piesele animate, apoi îl readucem pe cel comun.
5. **Pachetul JavaScript are 816 KB (218 KB comprimat)** din cauza three.js. În aplicație,
   viewer-ul 3D se încarcă separat (`import()` dinamic), ca ecranele simple să pornească repede.
6. **Seturile mici au prea puțini pași** (X-wing: 1,3 pași/exercițiu). Pentru seturi de
   600–1000 de piese ne așteptăm la ~150–350 de pași, ceea ce e în regulă.

## Idei pentru aplicația reală

- **Camera urmărește piesele noi**: după un răspuns corect, camera se apropie lin de zona
  unde au apărut piesele, apoi revine. Copilul vede exact ce a câștigat.
- **Împărțirea pe exerciții după numărul de piese, nu de pași**: pașii au mărimi foarte
  diferite (1 piesă vs 20). De măsurat distribuția și ales varianta mai „dreaptă”.
- **Piesa strălucitoare** (răspuns corect din prima) = material clonat cu emisie/sclipire.

## Ce rămâne: Partea B — modelul pentru setul nostru

Pentru setul ales cu Sof (600–1000 piese):

1. Căutăm un fișier al setului: LDraw OMR, Rebrickable sau fișiere BrickLink Studio (`.io`).
2. Dacă e `.io`: îl deschidem în BrickLink Studio și îl exportăm ca `.mpd` (cu pași).
3. Îl „împachetăm” cu `three/utils/packLDrawModel.mjs`; are nevoie de biblioteca oficială
   de piese LDraw (descărcare de pe ldraw.org; cer acordul înainte).
4. Îl încărcăm în viewer și repetăm măsurătorile de mai sus.

Dacă setul nu are model, opțiunea de rezervă e construirea lui manuală în Studio
(zile de muncă pentru ~800 piese) sau alegerea altui set.

## Sursa modelelor

Modelele de test vin din repository-ul three.js (r187), licență CC BY 2.0. Vezi
`public/models/ATTRIBUTION.md`.
