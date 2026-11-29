# big-brain

Platformă web de exerciții pentru copii, gamificată, în care fiecare exercițiu rezolvat
avansează construcția digitală a unui set de cărămizi. Primul utilizator: Sof (clasa a II-a).
Doar pentru familie, momentan: fără reclame, fără monetizare, fără clasamente.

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
- După commit: push pe GitHub. Branch-ul ajunge în `main` prin merge (de preferat prin pull request).
- Repository: `github.com/denniszamfir/big-brain` (privat).

## Tech stack și comenzi

- React 19 + Vite, JavaScript (fără TypeScript, deocamdată).
- `npm run dev` – dev server local pe http://localhost:5173
- `npm run build` – build de producție în `dist/`
- `npm run lint` – verificare cod (oxlint)
- Datele (progres, scoruri) se țin în `localStorage`, în browser. Fără backend până nu e nevoie.
- Construcția 3D: modele LDraw afișate cu three.js (`LDrawLoader`), pas cu pas.
  Spike încheiat cu succes (~1 s încărcare pentru 1065 piese, 60 FPS); viewer-ul de pornire
  e în `src/spike/ldrawViewer.js` și se mută în `src/build/` la primul feature real.
- Hosting planificat: Netlify (sau alternativă cu protecție prin parolă), deploy automat din GitHub.

## Structura (propusă; se confirmă la primul feature)

```
src/
  screens/      ecrane întregi (alegere set, serie de exerciții, final de serie, panou părinți)
  components/   bucăți de UI refolosibile (butoane, numpad, ceas, bară de progres)
  exercises/    generatoare de exerciții, funcții pure, câte un fișier per capitol
  skills/       taxonomia de skill-uri și calculul scorurilor
  build/        viewer-ul LDraw și logica „exercițiu → pași de construcție”
  i18n/         toate textele din interfață (ro acum, en mai târziu)
  storage/      citire/scriere progres în localStorage
public/models/  modelele LDraw ale seturilor
docs/           concept, decizii, backlog
```

## Convenții de cod

- **Niciun text de interfață scris direct în componente**: totul vine din `src/i18n/`,
  ca traducerea în engleză să fie doar o completare.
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
- Panou părinți pe același laptop, fără PIN: scor per skill, unde a greșit, unde merge bine.
- **Design system: „Curcubeu de cărămizi”** (`docs/design/design-system.md`): indigo, pepene și
  galben, fonturi Lilita One + Nunito, butoane-cărămidă. Text alb doar pe nuanțele `-strong`.
- **Layout pe laptop:** exercițiul în stânga, casa 3D în dreapta (recompensă imediată).
- **Primul set: 31153 Modern House.** Surprize la final de serie: femeia → papagalul →
  bărbatul → casa completă.
- **Sunete** scurte și blânde (corect, mai încearcă, click de cărămidă, combo, final, surpriză),
  cu buton de oprire mereu vizibil, fără muzică de fundal.

Mai târziu (nu în prima versiune): mai multe seturi de ales, subiecte Comper 2025-2026
(etapa 1, 2, națională, din PDF-uri), clasele 1/3/4, română, engleză, viață de zi cu zi,
traducerea interfeței în engleză, versiune de telefon.

## Documente

- `docs/spikes/ldraw.md`: rezultatele spike-ului 3D, ce e posibil și limitele.
- `docs/design/duolingo-patterns.md`: tiparele de UI preluate din Duolingo, adaptate pentru web.
- `docs/design/design-system.md`: culori, fonturi, componente, sunete. Sursa de adevăr pentru UI.

## Constrângeri

- Nu folosim numele sau logoul LEGO în aplicație; doar modele digitale, uz privat, necomercial.
- Subiectele Comper sunt ale organizatorilor: site-ul rămâne privat (familie), nu public.
- Setul ales trebuie să aibă un model LDraw disponibil (LDraw OMR / Rebrickable); altfel
  modelul trebuie construit manual în BrickLink Studio.
