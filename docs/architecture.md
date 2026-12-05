# Cum e construit big-brain

Detaliile tehnice de care e nevoie doar uneori. Regulile de lucru, comenzile și structura pe scurt
stau în `CLAUDE.md`; deciziile de produs în `docs/decisions.md`.

## Tech stack

- React 19 + Vite, JavaScript (fără TypeScript, deocamdată).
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
- Tasta secretă `=`: acțiunea `skip` din `src/app/session.js` (decizia: `docs/decisions.md`).

## Structura completă

```
src/
  App.jsx       starea (useReducer) + ecranul afișat; salvează progresul la fiecare schimbare
  app/          state.js: reducer pur pentru flow și progres; session.js: reducer pur pentru o serie;
                diploma.js: ce scrie pe diplomă
  screens/      un fișier per ecran (Grade, Set, Topic, Continue, Exercise, Surprise, SeriesSummary,
                HouseDone, Diploma, Parents) + Screen.css
  components/   UI refolosibil: BrickButton, PickCard, TopBar, Numpad, ChoiceButtons, ExerciseBody,
                FeedbackSheet, SeriesBar, PieceTray, ConfirmDialog, SetSilhouette, Confetti, StatCard,
                RadarChart, DailyChart, DomainBars, SkillRow, MistakeItem, LevelBadge, ClockFace,
                MoneyPile, icons (fiecare cu CSS-ul ei); calcule pure: radarGeometry.js,
                dailyChartGeometry.js, clockGeometry.js, exerciseText.js, optionLabel.js, ops.js
  catalog/      catalog.js: clasele, seturile, subiectele (ce e disponibil, ce e „în curând”)
  styles/       tokens.css (singura sursă de culori/fonturi/durate) + base.css
  exercises/    rng (seed), build (funcții comune), registry, series, check + math/grade2/*
  skills/       taxonomy.js: materie → domeniu → skill, capitolele în ordinea programei, apoi
                subiectele de viață de zi cu zi (`review: false`, fără recapitulare); RENAMED_CHAPTERS
                trece progresul salvat cu id-uri vechi de capitol pe cele noi (app/state.js);
                scores.js: scorurile pentru panoul părinților (doar subiectele deblocate);
                history.js: istoricul pe zile (`progress.days`) și ultimele 14 zile pentru grafic
  i18n/         index.js (t, render, setLanguage, detectLanguage) + ro.js și en.js (toate textele,
                aceleași chei, cu gramatica fiecărei limbi) + shared.js (numele, obiectele din probleme,
                cumpărăturile și lucrurile de măsurat)
  storage/      progress.js: progresul în localStorage (cheia big-brain:v1, versionat)
  build/        ldrawViewer.js (three.js), BuildStage.jsx (casa), SurpriseStage.jsx (surpriza) și
                HousePhoto.jsx (poza casei pentru diplomă), încărcate separat;
                calcule pure: steps.js, framing.js, landing.js
  sound/        sounds.js: sunetele generate în cod
  spike/        pagina de test 3D, la #spike (folosește viewer-ul din build/)
scripts/        unelte de dezvoltare (sample-series.mjs, scrie exercițiile cu exerciseText.js)
public/models/  modelele LDraw ale seturilor
public/sets/    imaginile seturilor
docs/           concept, flow, design, spike-uri
```

## Exerciții: cum adaugi un skill nou

1. Skill-ul în `src/skills/taxonomy.js` (în capitolul potrivit) și eticheta `skill.<id>` în `ro.js` și `en.js`.
   Un subiect nou din afara programei pe capitole primește `review: false` și o iconiță în
   `TOPIC_ICONS` (`catalog.js`), desenată în `icons.jsx`.
2. Generatorul în `src/exercises/math/grade2/…`: primește `rng`, întoarce un exercițiu prin
   `makeExercise` (`prompt`, `body`, `answer`, `hint` = listă de pași `{ key, params }`).
3. Textele noi în `src/i18n/ro.js` **și** `src/i18n/en.js` (gramatică → funcție, nu text simplu).
4. Legătura în `src/exercises/registry.js`.
5. Teste pe 10.000 de seed-uri care recalculează răspunsul independent; apoi `npm run sample`
   (și `--lang en`).

Exercițiile sunt date simple (fără UI). `body.kind`: `expr`, `compare`, `places`, `number`,
`text`, `clock` (`{ h, m }`, desenat de `ClockFace`), `money` (`{ items, caption? }`, desenat de
`MoneyPile`), `none`; `answer.kind`: `number` (numpad) sau `choice` (variante).
În `expr`, semnele sunt `'+'`, `'-'`, `'*'`, `'/'`, `'='`; `components/ops.js` le scrie pe ecran
(„×”, iar împărțirea „:” în română și „÷” în engleză, din textul `op.divide`). Un text care nu e semn
(`'cm'`, `'kg'`) e o unitate de măsură, lipită de ce e înaintea ei.
O variantă de răspuns poate fi un text tradus `{ key, params }` (zilele, lunile); atunci butoanele
se pun câte două pe rând.
