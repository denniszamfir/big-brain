// Generator de numere aleatoare cu seed (algoritmul mulberry32).
// Același seed → exact aceeași secvență, deci exerciții și teste reproductibile.

// Transformă un seed text (ex. „2026-11-29-ch4”) într-un număr pe 32 de biți (hash FNV-1a).
function hashSeed(seed) {
  if (typeof seed === 'number') return seed >>> 0
  let h = 0x811c9dc5
  for (const char of String(seed)) {
    h ^= char.codePointAt(0)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

export function createRng(seed = 1) {
  let state = hashSeed(seed)

  // Un număr real în [0, 1).
  function next() {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }

  // Un întreg între min și max, inclusiv ambele capete.
  function int(min, max) {
    return min + Math.floor(next() * (max - min + 1))
  }

  function pick(list) {
    return list[int(0, list.length - 1)]
  }

  // Amestecare Fisher–Yates; întoarce o listă nouă, nu o modifică pe cea primită.
  function shuffle(list) {
    const copy = [...list]
    for (let i = copy.length - 1; i > 0; i--) {
      const j = int(0, i)
      ;[copy[i], copy[j]] = [copy[j], copy[i]]
    }
    return copy
  }

  function chance(probability) {
    return next() < probability
  }

  return { next, int, pick, shuffle, chance }
}
