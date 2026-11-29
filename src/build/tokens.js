// Culorile scenei 3D vin din tokenii CSS (src/styles/tokens.css), ca să nu le scriem de două ori.
// Întoarce valoarea tokenului (ex. '#ffd23f'), sau `fallback` dacă tokenul lipsește.
export function tokenColor(name, fallback) {
  const value = globalThis.getComputedStyle?.(document.documentElement).getPropertyValue(name).trim()
  return value || fallback
}
