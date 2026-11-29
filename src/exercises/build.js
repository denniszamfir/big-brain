// Funcții comune pentru generatoarele de exerciții.
import { getSkill } from '../skills/taxonomy.js'

// 347 → { h: 3, t: 4, u: 7 }
export function digitsOf(n) {
  return { h: Math.floor(n / 100) % 10, t: Math.floor(n / 10) % 10, u: n % 10 }
}

// Un pas de text: { key, params } (cerință sau indiciu).
export const msg = (key, params = {}) => ({ key, params })

export const numberAnswer = (value) => ({ kind: 'number', value })

// Variante de răspuns: corecta apare exact o dată, celelalte sunt distincte.
// shuffle = true: `others` sunt variantele greșite, iar ordinea finală e aleatoare.
// shuffle = false: `others` e lista completă, în ordinea de afișat (ex. <, =, >), și include corecta.
export function choiceAnswer(rng, correct, others, { shuffle = true } = {}) {
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
  const options = []
  for (const option of shuffle ? [correct, ...others] : others) {
    if (!options.some((existing) => same(existing, option))) options.push(option)
  }
  const ordered = shuffle ? rng.shuffle(options) : options
  const index = ordered.findIndex((o) => same(o, correct))
  if (index === -1) throw new Error('Răspunsul corect lipsește din variante')
  return { kind: 'choice', options: ordered, correct: index }
}

// Asamblează exercițiul și completează capitolul din taxonomie.
export function makeExercise(skillId, idSuffix, { prompt, body, answer, hint }) {
  return {
    id: `${skillId}#${idSuffix}`,
    skillId,
    chapterId: getSkill(skillId).chapter,
    prompt,
    body,
    answer,
    hint,
  }
}
