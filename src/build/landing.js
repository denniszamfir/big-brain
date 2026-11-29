// Unde stă o surpriză (minifigurină, papagal) pusă într-o casă construită doar pe jumătate.
// Regula (decisă cu utilizatorul): la locul ei din model, dacă acolo e construit; altfel pe cea mai
// înaltă piesă construită de sub locul ei (sau pe sol). Când casa crește, urcă singură.
//
// Calcul pur, pe numere. Cutiile sunt { min: [x, y, z], max: [x, y, z] }, în lume (y în sus),
// în unități LDraw (o placă = 8, un știft = 4).

// Cât de departe poate fi o piesă ca să conteze „chiar sub picioare”: mai puțin de o placă.
// (Cutia unei piese include știfturile, care intră în picioarele figurinei.)
export const TOUCH = 6
export const STUD = 4

// Doar mijlocul tălpii contează, ca pereții de lângă figurină să nu fie luați drept podea.
const FOOTPRINT = 0.3

// surprise: cutia surprizei la locul ei; parts: cutiile pieselor construite; groundY: nivelul solului.
// Întoarce cât trebuie coborâtă surpriza (0 = stă la locul ei; negativ = mai jos).
export function landingShift(surprise, parts, groundY) {
  const [cx, , cz] = surprise.min.map((v, i) => (v + surprise.max[i]) / 2)
  const hx = ((surprise.max[0] - surprise.min[0]) / 2) * FOOTPRINT
  const hz = ((surprise.max[2] - surprise.min[2]) / 2) * FOOTPRINT
  const feet = surprise.min[1]

  let support = null
  for (const part of parts) {
    const under =
      part.max[0] >= cx - hx && part.min[0] <= cx + hx && part.max[2] >= cz - hz && part.min[2] <= cz + hz
    if (!under || part.max[1] > feet + TOUCH) continue
    support = support === null ? part.max[1] : Math.max(support, part.max[1])
  }

  if (support !== null && support >= feet - TOUCH) return 0
  // Pe piesă: picioarele stau pe placă, cu știfturile în ele. Pe sol: direct pe sol.
  const floor = support === null ? groundY : support - STUD
  return Math.min(0, floor - feet)
}
