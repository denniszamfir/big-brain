# big-brain

Platformă web de exerciții pentru copii, gamificată, în care fiecare exercițiu rezolvat
avansează construcția digitală a unui set de cărămizi. Primul utilizator: Sof (clasa a II-a).
Fără reclame, fără monetizare, fără clasamente. Site-ul e public (link de trimis oricui, pe GitHub Pages).

## Cum lucrăm (obligatoriu)

- **Utilizatorul e începător și învață Claude Code prin acest proiect.** Explică fiecare pas
  *înainte* să-l faci: ce faci, cu ce comandă, de ce. După, rezumă ce s-a făcut.
- **Conversația e în română, dar termenii tehnici rămân în engleză**: branch, commit, push,
  merge, pull request, deploy, build, dev server, component, state etc. Nu-i traduce
  („ramură”, „împinge” sunt interzise).
- Pentru decizii de produs sau design care sunt ale utilizatorului, întreabă; nu decide singur.

## Reminder-e pe care le dai utilizatorului

1. **Commit-uri mici și dese.** Când s-a terminat o bucată logică de muncă (un generator,
   un ecran, un fix) și nu s-a făcut commit, amintește-i. Un commit = o singură idee.
2. **Structură curată.** Fișierele noi intră în folderul potrivit (vezi „Structura”);
   fără fișiere moarte, cod duplicat sau fișiere de test lăsate prin proiect. Dacă structura
   începe să se strice, semnalează și propune o curățenie.
3. **Plan pentru feature-uri mari.** Dacă cererea atinge mai mult de 2–3 fișiere, introduce
   un concept nou (ex. sistemul de skill-uri, viewer-ul LDraw, Comper) sau durează mai mult
   de o sesiune, oprește-te și propune să facem întâi un plan (plan mode) înainte de cod.

## Git workflow

- `main` trebuie să funcționeze mereu. Nu lucrăm direct pe `main`.
- Un branch per feature, cu prefix: `feat/…`, `fix/…`, `docs/…`, `chore/…`, `spike/…`.
- Mesaje de commit clare, în română, la imperativ sau descriptiv („Adaugă generatorul de adunări”).
- Repository: `github.com/denniszamfir/big-brain` (public).
- **Regula pe `main`** (GitHub): merge doar prin pull request cu verificarea CI `check` verde și cu
  branch-ul la zi cu `main`. Branch-ul de pe GitHub se șterge singur după merge.

Fluxul unui feature (decizia utilizatorului, 05.12.2026):
1. Feature mare → întrebări de produs + plan mode; apoi branch nou din `main` actualizat.
2. Cod + teste; înainte de commit: `npm test`, `npm run lint`, `npm run build`, plus verificare
   în browser dacă se vede pe ecran.
3. Un singur buton **„Commit, push și PR”**: commit-urile (câte o idee fiecare), push, pull request
   cu **auto-merge** și Auto-fix pornite. PR-ul face merge singur când CI-ul trece.
4. După merge: `main` local la zi, branch-ul local șters, verificarea deploy-ului pe GitHub Pages.
   Testele nu se mai rulează din nou după merge: CI-ul le-a rulat deja pe exact același cod.
5. `docs/roadmap.md` se actualizează când un feature e gata sau e cerut unul nou.

## Comenzi

React 19 + Vite, JavaScript; datele în `localStorage`; casa 3D cu three.js; site-ul pe GitHub Pages.
Detaliile (3D, sunete, deploy, CI) sunt în `docs/architecture.md`.

- `npm run dev` – dev server local pe http://localhost:5173
- `npm run build` – build de producție în `dist/`
- `npm run lint` – verificare cod (oxlint)
- `npm test` – testele automate (Vitest); `npm run test:watch` le rulează la fiecare salvare
- `npm run sample -- --chapter g2.to1000 [--seed 7] [--lang en]` – afișează o serie de exerciții în terminal,
  ca să citim formulările (testele prind matematica, nu și gramatica ciudată)
- **Tasta secretă =** (doar pentru părinte): pe ecranul de exerciții sare exercițiul curent, ca să
  ajungi repede la surpriză/rezumat/casa terminată (detalii în `docs/decisions.md`).

## Structura

```
src/
  App.jsx       starea (useReducer) + ecranul afișat
  app/          reducerii puri: state.js (flow și progres), session.js (o serie), diploma.js
  screens/      un fișier per ecran + Screen.css
  components/   UI refolosibil, fiecare cu CSS-ul ei; calculele pure în fișiere .js separate
  catalog/      clasele, seturile, subiectele
  styles/       tokens.css (singura sursă de culori/fonturi/durate) + base.css
  exercises/    generatoarele de exerciții (math/grade2/*) și uneltele lor
  skills/       taxonomia, scorurile și istoricul pe zile (panoul părinților)
  i18n/         textele: ro.js și en.js (aceleași chei) + shared.js
  storage/      progress.js: progresul în localStorage (cheia big-brain:v1, versionat)
  build/        construcția 3D (three.js), încărcată separat
  sound/        sunetele generate în cod
  spike/        pagina de test 3D, la #spike
scripts/        unelte de dezvoltare
public/         modelele LDraw și imaginile seturilor
docs/           deciziile, arhitectura, design-ul, roadmap-ul
```

Lista completă a fișierelor: `docs/architecture.md`.

Testele stau lângă cod (`*.test.js`). Componentele folosesc doar tokenii din `styles/tokens.css`
și textele din `i18n/ro.js` + `i18n/en.js` (niciun text sau culoare scrise direct).

## Convenții de cod

- **Niciun text de interfață scris direct în componente**: totul vine din `src/i18n/`.
  **Orice text nou intră în ambele limbi** (`ro.js` și `en.js`); un test verifică aceleași chei și
  aceiași parametri. Listele din `shared.js` doar cresc la final (seed-urile depind de ordine).
- **Generatoarele de exerciții sunt funcții pure** (primesc un seed, întorc exerciții) și au
  teste automate: un exercițiu cu răspuns greșit e cel mai grav bug posibil.
- **Scorurile au trei niveluri**: skill (ex. adunare cu trecere) → materie (matematică) →
  copil (scor general). Structura de date le suportă pe toate de la început.
- Accesibilitate: corect/greșit nu se arată doar prin culoare (și iconiță + mișcare);
  text mare, butoane mari, o acțiune principală pe ecran.
- Fișierele din `public/` se folosesc prin `assetUrl()` din `catalog.js`, nu cu căi absolute
  (site-ul stă la `/big-brain/`).
- Un skill nou de exerciții urmează pașii din `docs/architecture.md`.

## Produs pe scurt

**Prima versiune e gata când:** Sof alege un set, rezolvă exerciții de matematică din
programa clasei a II-a (adunări, scăderi, înmulțiri etc., amestecate), câștigă piese și
termină de construit setul.
Fără mascotă; stil Duolingo, dar cu paleta proprie „Curcubeu de cărămizi”; casa 3D lângă exercițiu.
Toate deciziile de produs, cu date, sunt în `docs/decisions.md`: citește-l înainte de o întrebare
de produs și scrie acolo orice decizie nouă.

## Documente

Harta documentelor: pe săgeată, când îl citești (GitHub o desenează ca diagramă).

```mermaid
flowchart LR
  C["CLAUDE.md<br/>reguli, comenzi, structura"]
  C -->|întrebare de produs| D["docs/decisions.md<br/>toate deciziile de produs, cu data lor"]
  C -->|cod 3D, sunete, deploy, skill nou| A["docs/architecture.md<br/>cum e construit, structura completă"]
  C -->|feature gata sau cerut| R["docs/roadmap.md<br/>gata, următoare (cu scor de mărime), puse deoparte"]
  C -->|ecran nou sau schimbat| F["docs/design/flow.md<br/>ecranele în ordine și ce urmează după fiecare (PR A–D)"]
  C -->|UI: culori, fonturi, componente| S["docs/design/design-system.md<br/>culori, fonturi, componente, sunete; sursa de adevăr pentru UI"]
  S -->|tipar nou de UI| P["docs/design/duolingo-patterns.md<br/>tiparele de UI preluate din Duolingo, adaptate pentru web"]
  A -->|limitele 3D| L["docs/spikes/ldraw.md<br/>rezultatele spike-ului 3D, ce e posibil și limitele"]
```

## Constrângeri

- Nu folosim numele sau logoul LEGO în aplicație; doar modele digitale, necomercial.
- Site-ul și repo-ul sunt publice: decizia utilizatorului din 29.11.2026, care înlocuiește regula
  veche „privat, doar pentru familie” (inclusiv pentru modelele LDraw și subiectele Comper).
- Setul ales trebuie să aibă un model LDraw disponibil (LDraw OMR / Rebrickable); altfel
  modelul trebuie construit manual în BrickLink Studio.
