# Roadmap big-brain

Lista de feature-uri: ce e gata, ce urmează și cât de mare e fiecare (1 = foarte ușor, 10 = greu).
O actualizăm la fiecare feature terminat sau cerut, ca orice sesiune nouă să știe unde suntem.
Deciziile de produs detaliate stau în `CLAUDE.md` (Produs) și în `docs/design/flow.md`.

## Gata

| Feature | PR | Data |
|---|---|---|
| Exerciții de clasa a II-a, casa 3D, surprize, casa terminată | #1–#18 | 29.11.2026 |
| Panoul pentru părinți (scoruri, radar, greșeli concrete) | #19, #20 | 30.11.2026 |
| Diploma de constructor (poza 3D, print A4) | #21 | 30.11.2026 |
| Interfața în engleză, cu tot cu exercițiile | #22 | 30.11.2026 |
| „Înapoi” pe Continuă, „Resetează statisticile” în panou | #23 | 01.12.2026 |
| Nume pentru personajele-surpriză | #24 | 05.12.2026 |
| Istoricul pe zile în panoul pentru părinți | #26 | 05.12.2026 |
| Viață de zi cu zi: ceasul, banii, măsurătorile, calendarul | #28 | 05.12.2026 |

## Urmează (de la cel mai mic la cel mai mare)

| Feature | Scor | Pe scurt |
|---|---|---|
| Înmulțirea | 3 | Tabla înmulțirii până la 10 × 10, ca adunare repetată (3 × 4 = 4 + 4 + 4), factorul necunoscut, probleme. Ca la adunare: generatoare, texte, teste. Rămâne cu lacăt până o face Sof la școală. |
| Împărțirea | 3 | După înmulțire: tabla împărțirii, legătura cu înmulțirea (12 : 3 = 4, pentru că 3 × 4 = 12), probleme. Tot cu lacăt până la școală. |
| Cifrele de la unități | 4 | Din sesiunea cu Sof: la calcule voia să scrie întâi unitățile, nu sutele (ca la calculul pe coloane). |
| Dark mode | 4 | Culorile stau aproape toate în `tokens.css`, deci e mai ales o paletă nouă, de noapte, cu contrastul verificat; plus scena 3D (își citește culorile din tokeni), banii și ceasul. Diploma rămâne deschisă la print. De decis: urmează setarea calculatorului sau are buton. |
| Sesiuni mai scurte | ? | Din sesiunea cu Sof: 80 de exerciții au durat o oră și jumătate; vrem cam jumătate. Întâi o sesiune de idei despre cum arată o sesiune de exerciții, apoi scorul. |
| Design pentru prima pagină | 5 | Ecranul de la intrare (acum „Alege clasa” sau „Continuă”): cum arată și ce vede un vizitator nou, fiindcă site-ul e public. Întâi întrebări de design și o schiță, apoi codul. |
| Mai multe seturi | 5 | Model LDraw bun, surprizele ascunse după nume, reglarea camerei. |
| Versiune de telefon | 6 | Alt layout, atingere, performanța 3D pe telefon. |
| Subiecte Comper | 7 | Exerciții fixe din PDF-uri, cu figuri. |
| Engleză (materie) | 7 | Vocabular cu imagini sau sunet (interfața în engleză e gata). |
| Clasele 1, 3, 4 | 8 | Toate trei; o singură clasă ar fi cam 5. |
| Română (materie) | 9 | Mult conținut scris de mână; răspunsurile text sunt greu de verificat. |

## Puse deoparte

- Nimic acum. Înmulțirea și împărțirea au trecut la „Urmează”, dar în aplicație rămân cu lacăt până
  le face Sof la școală (decizia utilizatorului, 30.11.2026).

## Idei de proces (pentru noi, nu pentru Sof)

- Pagina de dezvoltare `#dev`, cu stări gata făcute (casă terminată, panou plin), ca verificările
  în browser să fie mai rapide (de discutat).
