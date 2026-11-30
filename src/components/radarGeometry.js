// Geometria radarului: n axe pornind de sus, în sensul acelor de ceasornic.
// `fraction` = 0 în centru, 1 la marginea radarului.

const round = (n) => Math.round(n * 10) / 10

export function radarPoint(index, count, fraction, { cx, cy, r }) {
  const angle = -Math.PI / 2 + (2 * Math.PI * index) / count
  return { x: round(cx + r * fraction * Math.cos(angle)), y: round(cy + r * fraction * Math.sin(angle)) }
}

// Punctele unui poligon, în formatul atributului SVG `points`.
export const toPoints = (points) => points.map((p) => `${p.x},${p.y}`).join(' ')

// Un inel de fundal (ex. 0.5 = linia de 50%).
export const ringPoints = (count, fraction, box) =>
  toPoints(Array.from({ length: count }, (_, i) => radarPoint(i, count, fraction, box)))

// Unde stă eticheta unei axe și cum se aliniază textul (stânga, centru, dreapta).
export function labelPlacement(index, count, box, gap) {
  const point = radarPoint(index, count, 1, { ...box, r: box.r + gap })
  const dx = point.x - box.cx
  const anchor = Math.abs(dx) < 1 ? 'middle' : dx > 0 ? 'start' : 'end'
  return { ...point, anchor }
}
