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

## Tech stack și comenzi

- React 19 + Vite, JavaScript (fără TypeScript, deocamdată).
- `npm run dev` – dev server local pe http://localhost:5173
- `npm run build` – build de producție în `dist/`
- `npm run lint` – verificare cod (oxlint)
- `npm test` – testele automate (Vitest); `npm run test:watch` le rulează la fiecare salvare
- `npm run sample -- --chapter g2.ch4 [--seed 7] [--lang en]` – afișează o serie de exerciții în terminal,
  ca să citim formulările (testele prind matematica, nu și gramatica ciudată)
- **Tasta secretă =** (doar pentru părinte, mereu pornită, fără nimic pe ecran): pe ecranul de
  exerciții sare exercițiul curent (contează pentru casă, nu și în statisticile pe skill-uri), ca să
  ajungi repede la surpriză/rezumat/casa terminată. Codul: acțiunea `skip` din `session.js`.
  Decizia utilizatorului (29.11.2026), știind că `=` stă lângă Backspace.
- CI: `.github/workflows/ci.yml` rulează lint + teste + build la fiecare pull request
- Datele (progres, scoruri) se țin în `localStorage`, în browser. Fără backend până nu e nevoie.
- Construcția 3D: modele LDraw afișate cu three.js (`LDrawLoader`), pas cu pas.
  Viewer-ul e în `src/build/ldrawViewer.js`; surprizele (minifigurine, papagal) se ascund după
  numele sub-modelului (`catalog.js`), iar casa arată doar pașii obișnuiți (`src/build/steps.js`).
  O surpriză câștigată stă la locul ei sau pe cea mai înaltă piesă de sub el (`landing.js`);
  camera se încadrează pe piesele construite (`framing.js`). Culorile scenei vin din tokeni (`tokens.js`).
- Sunete: generate în cod cu Web Audio (`src/sound/sounds.js`), fără fișiere audio.
- Hosting: **GitHub Pages**, la https://denniszamfir.github.io/big-brain/ (public). Deploy automat
  la fiecare push pe `main` (`.github/workflows/pages.yml`); site-ul stă la `/big-brain/`, deci
  fișierele din `public/` se folosesc prin `assetUrl()` din `catalog.js`, nu cu căi absolute.

## Structura

```
src/
  App.jsx       starea (useReducer) + ecranul afișat; salvează progresul la fiecare schimbare
  app/          state.js: reducer pur pentru flow și progres; session.js: reducer pur pentru o serie;
                diploma.js: ce scrie pe diplomă
  screens/      un fișier per ecran (Grade, Set, Topic, Continue, Exercise, Surprise, SeriesSummary,
                HouseDone, Diploma, Parents) + Screen.css
  components/   UI refolosibil: BrickButton, PickCard, TopBar, Numpad, ChoiceButtons, ExerciseBody,
                FeedbackSheet, SeriesBar, PieceTray, ConfirmDialog, SetSilhouette, Confetti, StatCard,
                RadarChart, DailyChart, DomainBars, SkillRow, MistakeItem, LevelBadge, icons (fiecare cu
                CSS-ul ei); calcule pure: radarGeometry.js, dailyChartGeometry.js, exerciseText.js, optionLabel.js
  catalog/      catalog.js: clasele, seturile, subiectele (ce e disponibil, ce e „în curând”)
  styles/       tokens.css (singura sursă de culori/fonturi/durate) + base.css
  exercises/    rng (seed), build (funcții comune), registry, series, check + math/grade2/*
  skills/       taxonomy.js: materie → domeniu → skill, capitolele în ordinea programei;
                scores.js: scorurile pentru panoul părinților (doar subiectele deblocate);
                history.js: istoricul pe zile (`progress.days`) și ultimele 14 zile pentru grafic
  i18n/         index.js (t, render, setLanguage, detectLanguage) + ro.js și en.js (toate textele,
                aceleași chei, cu gramatica fiecărei limbi) + shared.js (numele și obiectele din probleme)
  storage/      progress.js: progresul în localStorage (cheia big-brain:v1, versionat)
  build/        ldrawViewer.js (three.js), BuildStage.jsx (casa), SurpriseStage.jsx (surpriza) și
                HousePhoto.jsx (poza casei pentru diplomă), încărcate separat;
                calcule pure: steps.js, framing.js, landing.js
  sound/        sounds.js: sunetele generate în cod
  spike/        pagina de test 3D, la #spike (folosește viewer-ul din build/)
scripts/        unelte de dezvoltare (sample-series.mjs)
public/models/  modelele LDraw ale seturilor
public/sets/    imaginile seturilor
docs/           concept, flow, design, spike-uri
```

Testele stau lângă cod (`*.test.js`). Componentele folosesc doar tokenii din `styles/tokens.css`
și textele din `i18n/ro.js` + `i18n/en.js` (niciun text sau culoare scrise direct).

## Exerciții: cum adaugi un skill nou

1. Skill-ul în `src/skills/taxonomy.js` (în capitolul potrivit) și eticheta `skill.<id>` în `ro.js` și `en.js`.
2. Generatorul în `src/exercises/math/grade2/…`: primește `rng`, întoarce un exercițiu prin
   `makeExercise` (`prompt`, `body`, `answer`, `hint` = listă de pași `{ key, params }`).
3. Textele noi în `src/i18n/ro.js` **și** `src/i18n/en.js` (gramatică → funcție, nu text simplu).
4. Legătura în `src/exercises/registry.js`.
5. Teste pe 10.000 de seed-uri care recalculează răspunsul independent; apoi `npm run sample`
   (și `--lang en`).

Exercițiile sunt date simple (fără UI). `body.kind`: `expr`, `compare`, `places`, `number`,
`text`, `none`; `answer.kind`: `number` (numpad) sau `choice` (variante).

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

## Produs

**Prima versiune e gata când:** Sof alege un set, rezolvă exerciții de matematică din
programa clasei a II-a (adunări, scăderi, înmulțiri etc., amestecate), câștigă piese și
termină de construit setul.

Decizii luate:
- Unitatea de recompensă = un **pas de construcție** din instrucțiuni (~2–3 pași/exercițiu).
- Serie = 20 de exerciții; un set = ~60–80 de exerciții (3–4 serii). Seturi de 600–1000 de piese.
- Fără limită zilnică: Sof poate termina un set într-o zi dacă vrea.
- Răspuns: tastatură fizică **sau** numpad pe ecran pentru calcule; 4 variante pentru ceas/figuri.
- Greșeală: animație blândă („încearcă din nou”) + indiciu pe ecran + încă o încercare.
  Fără „vieți”. Răspuns corect din prima = piesă strălucitoare.
- Fără mascotă și fără personaje ilustrate. Stil gamificat inspirat **doar de Duolingo**
  (via Mobbin): preluăm tipare, structură și animații (`docs/design/duolingo-patterns.md`),
  dar **paleta de culori e proprie**, nu verdele/albastrul Duolingo. Ilustrațiile vin mai târziu.
- Panou părinți pe același laptop, fără PIN: scor per skill, unde a greșit, unde merge bine
  (`docs/design/flow.md`). Scor = % din prima, fără procent sub 5 exerciții; niveluri Nou / În lucru
  (sub 60%) / Bine (60–84%) / Stăpânit (de la 85%). Radar cu 5 axe = capitolele. Apar doar subiectele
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

Mai târziu (nu în prima versiune): mai multe seturi de ales, subiecte Comper 2025-2026
(etapa 1, 2, națională, din PDF-uri), clasele 1/3/4, română, engleză, viață de zi cu zi,
versiune de telefon.

## Documente

- `docs/spikes/ldraw.md`: rezultatele spike-ului 3D, ce e posibil și limitele.
- `docs/design/duolingo-patterns.md`: tiparele de UI preluate din Duolingo, adaptate pentru web.
- `docs/design/design-system.md`: culori, fonturi, componente, sunete. Sursa de adevăr pentru UI.
- `docs/design/flow.md`: ecranele în ordine și ce urmează după fiecare (PR A–D).
- `docs/roadmap.md`: feature-urile gata, cele care urmează (cu scor de mărime) și cele puse deoparte.

## Constrângeri

- Nu folosim numele sau logoul LEGO în aplicație; doar modele digitale, necomercial.
- Site-ul și repo-ul sunt publice: decizia utilizatorului din 29.11.2026, care înlocuiește regula
  veche „privat, doar pentru familie” (inclusiv pentru modelele LDraw și subiectele Comper).
- Setul ales trebuie să aibă un model LDraw disponibil (LDraw OMR / Rebrickable); altfel
  modelul trebuie construit manual în BrickLink Studio.
