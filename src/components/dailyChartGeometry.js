// Geometria graficului „Progres în timp” (DailyChart.jsx): calcule pure, testate separat.
// Două panouri pe aceleași coloane (zile): sus barele, jos linia; axa zilelor e comună, jos.

// Cât de lată poate fi o bară (restul coloanei rămâne aer).
export const BAR_MAX = 24
// Colțurile rotunjite din capătul de sus al barei (baza rămâne dreaptă).
export const BAR_RADIUS = 4

// Coloana zilei `i` din `n`: centrul, lățimea coloanei și lățimea barei.
export function column(i, n, { left, right }) {
  const slot = (right - left) / n
  return { x: left + slot * (i + 0.5), slot, bar: Math.min(BAR_MAX, slot * 0.6) }
}

// Poziția pe verticală a unei valori între 0 (jos) și `max` (sus), într-un panou { top, bottom }.
export function valueY(value, max, { top, bottom }) {
  if (max <= 0) return bottom
  const clamped = Math.min(Math.max(value, 0), max)
  return bottom - (clamped / max) * (bottom - top)
}

// Bara: dreptunghi cu colțurile de sus rotunjite, de la `y` până la baza `bottom`.
// Ca SVG `path` (un `rect` ar rotunji și baza). O bară foarte scurtă are colțuri mai mici.
export function barPath(x, width, y, bottom) {
  const height = bottom - y
  if (height <= 0) return ''
  const r = Math.min(BAR_RADIUS, height, width / 2)
  const l = x - width / 2
  const rt = x + width / 2
  return [
    `M${l},${bottom}`,
    `V${y + r}`,
    `Q${l},${y} ${l + r},${y}`,
    `H${rt - r}`,
    `Q${rt},${y} ${rt},${y + r}`,
    `V${bottom}`,
    'Z',
  ].join(' ')
}

// Bucățile liniei: doar zile alăturate care au amândouă valoare (nu inventăm nimic peste goluri).
// points: [{ x, y } | null] în ordinea zilelor → [[a, b], …]
export function lineSegments(points) {
  const segments = []
  for (let i = 1; i < points.length; i++) {
    if (points[i - 1] && points[i]) segments.push([points[i - 1], points[i]])
  }
  return segments
}
