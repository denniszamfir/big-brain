// Geometria ceasului cu ace: unghiurile în grade, 0° la 12, în sensul acelor de ceasornic.
// Acul mic merge și între ore (la 3:30 stă la jumătatea drumului dintre 3 și 4).
export function handAngles({ h, m }) {
  return { hour: (h % 12) * 30 + m / 2, minute: m * 6 }
}

const round = (n) => Math.round(n * 100) / 100

// Punctul de pe cadran la unghiul și distanța date de la centru.
export function dialPoint(angle, r, { cx, cy }) {
  const rad = (angle * Math.PI) / 180
  return { x: round(cx + r * Math.sin(rad)), y: round(cy - r * Math.cos(rad)) }
}
