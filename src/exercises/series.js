// O serie de exerciții: capitolul curent + recapitulare din capitolele anterioare (dacă are),
// sau „Toate subiectele”: câte un număr egal de exerciții din fiecare capitol.
import { CHAPTERS, chaptersBefore, getChapter, isMixed } from '../skills/taxonomy.js'
import { generate } from './registry.js'
import { createRng } from './rng.js'

export const SERIES_LENGTH = 20
export const REVIEW_SHARE = 0.4

// `count` exerciții din skill-urile date, pe rând (amestecate), ca fiecare să apară cât mai des egal.
function rotation(rng, skills, count) {
  const order = rng.shuffle(skills)
  return Array.from({ length: count }, (_, i) => order[i % order.length])
}

// Planul seriei: lista de skill-uri, câte unul pentru fiecare exercițiu.
function planFor(rng, chapterId, count, reviewShare) {
  if (isMixed(chapterId)) {
    // 20 de exerciții împărțite egal la capitole; restul merge la primele capitole.
    const perChapter = Math.floor(count / CHAPTERS.length)
    const extra = count % CHAPTERS.length
    return CHAPTERS.flatMap((chapter, i) => rotation(rng, chapter.skills, perChapter + (i < extra ? 1 : 0)))
  }

  // Subiectele din afara programei pe capitole (ex. Ceasul) nu au recapitulare: `review: false`.
  const chapter = getChapter(chapterId)
  const reviewSkills = chapter.review === false ? [] : chaptersBefore(chapterId).flatMap((ch) => ch.skills)
  const reviewCount = reviewSkills.length > 0 ? Math.round(count * reviewShare) : 0
  const plan = rotation(rng, chapter.skills, count - reviewCount)
  for (let i = 0; i < reviewCount; i++) plan.push(rng.pick(reviewSkills))
  return plan
}

export function buildSeries({ seed, chapterId, count = SERIES_LENGTH, reviewShare = REVIEW_SHARE }) {
  const rng = createRng(`${seed}|${chapterId}`)
  const plan = planFor(rng, chapterId, count, reviewShare)

  const seen = new Set()
  const exercises = plan.map((skillId) => {
    for (let attempt = 0; attempt < 50; attempt++) {
      const exercise = generate(skillId, rng)
      if (!seen.has(exercise.id)) {
        seen.add(exercise.id)
        return exercise
      }
    }
    throw new Error(`Nu am putut genera un exercițiu nou pentru ${skillId}`)
  })

  return rng.shuffle(exercises)
}
