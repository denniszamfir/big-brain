// Istoricul pe zile pentru panoul părinților („Progres în timp”): pentru fiecare zi, câte exerciții
// a rezolvat Sof, câte din prima și cât timp a lucrat. Se salvează în progres ca `days`:
// { '2026-12-05': { solved, firstTry, activeMs } }, după ziua din calendarul laptopului.
// Exercițiile sărite cu tasta „=” nu intră (le filtrează reducerul din app/state.js).
import { MIN_EXERCISES } from './scores.js'

// Câte zile din calendar arată graficul (decizia utilizatorului, 05.12.2026).
export const HISTORY_DAYS = 14

const pad = (n) => String(n).padStart(2, '0')

// Ziua (în ora locală) a momentului `at` (ms), ca text sortabil: '2026-12-05'.
export function dayKey(at) {
  const date = new Date(at)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

const emptyDay = () => ({ solved: 0, firstTry: 0, activeMs: 0 })

// Adaugă la ziua lui `at` ce s-a întâmplat (`change`: { solved?, firstTry?, activeMs? }).
// Fără moment (acțiuni vechi, fără `at`) sau fără nimic de adăugat, istoricul rămâne neschimbat.
export function recordDay(days = {}, at, change) {
  if (typeof at !== 'number') return days
  const { solved = 0, firstTry = 0, activeMs = 0 } = change
  if (!solved && !firstTry && !activeMs) return days
  const key = dayKey(at)
  const day = { ...emptyDay(), ...days[key] }
  return {
    ...days,
    [key]: { solved: day.solved + solved, firstTry: day.firstTry + firstTry, activeMs: day.activeMs + activeMs },
  }
}

// Ultimele `n` zile din calendar până la `today` (inclusiv), cea mai veche prima. Zilele fără
// exerciții au zero. `at` = ziua la prânz (pentru date afișate). `percent` = % din prima, ca la
// scoruri: null sub MIN_EXERCISES exerciții în ziua aceea.
export function lastDays(days = {}, today, n = HISTORY_DAYS) {
  const now = new Date(today)
  return Array.from({ length: n }, (_, i) => {
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (n - 1 - i), 12).getTime()
    const day = dayKey(at)
    const { solved, firstTry, activeMs } = { ...emptyDay(), ...days[day] }
    const percent = solved >= MIN_EXERCISES ? Math.round((firstTry / solved) * 100) : null
    return { day, at, solved, firstTry, activeMs, percent, today: i === n - 1 }
  })
}

// Capătul de sus al axei exercițiilor: un număr rotund, cu o jumătate tot rotundă (axa are 0,
// jumătatea și capătul). Ex. 7 → 10, 23 → 30, 130 → 200.
const NICE = [4, 10, 20, 30, 40, 60, 80, 100]
export function niceMax(n) {
  const fit = NICE.find((step) => step >= n)
  return fit ?? Math.ceil(n / 100) * 100
}
