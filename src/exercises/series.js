// O serie de exerciții: capitolul curent + recapitulare din capitolele anterioare.
import { chaptersBefore, getChapter } from '../skills/taxonomy.js'
import { generate } from './registry.js'
import { createRng } from './rng.js'

export const SERIES_LENGTH = 20
export const REVIEW_SHARE = 0.4

export function buildSeries({ seed, chapterId, count = SERIES_LENGTH, reviewShare = REVIEW_SHARE }) {
  const rng = createRng(`${seed}|${chapterId}`)
  const currentSkills = getChapter(chapterId).skills
  const reviewSkills = chaptersBefore(chapterId).flatMap((chapter) => chapter.skills)

  const reviewCount = reviewSkills.length > 0 ? Math.round(count * reviewShare) : 0
  const currentCount = count - reviewCount

  // Capitolul curent: skill-urile pe rând (amestecate), ca fiecare să apară cât mai des egal.
  const order = rng.shuffle(currentSkills)
  const plan = Array.from({ length: currentCount }, (_, i) => order[i % order.length])
  for (let i = 0; i < reviewCount; i++) plan.push(rng.pick(reviewSkills))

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
