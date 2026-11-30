// Scorurile pentru panoul părinților, calculate din statisticile salvate (progress.skills).
// Trei niveluri: skill → materie → copil. Scorul = % exerciții rezolvate din prima.
// Apar doar subiectele deblocate: un capitol al cărui subiect e blocat în catalog nu intră nicăieri.
import { getTopic } from '../catalog/catalog.js'
import { CHAPTERS, DOMAINS, SKILLS, SUBJECTS } from './taxonomy.js'

// Sub atâtea exerciții nu dăm un procent („prea puține exerciții”).
export const MIN_EXERCISES = 5
// Pragurile nivelurilor: sub `good` = „În lucru”, de la `good` = „Bine”, de la `mastered` = „Stăpânit”.
export const THRESHOLDS = { good: 60, mastered: 85 }

// new = niciun exercițiu; few = sub MIN_EXERCISES; apoi learning → good → mastered.
export function levelOf(solved, percent) {
  if (solved === 0) return 'new'
  if (percent === null) return 'few'
  if (percent >= THRESHOLDS.mastered) return 'mastered'
  if (percent >= THRESHOLDS.good) return 'good'
  return 'learning'
}

// Scorul unui skill din statisticile lui ({ solved, firstTry }); percent = null dacă sunt prea puține.
export function skillScore(stats) {
  const solved = stats?.solved ?? 0
  const firstTry = stats?.firstTry ?? 0
  const percent = solved >= MIN_EXERCISES ? Math.round((firstTry / solved) * 100) : null
  return { solved, firstTry, percent, level: levelOf(solved, percent) }
}

// Scorul unui grup de skill-uri (capitol, domeniu, materie), ponderat cu numărul de exerciții:
// un skill cu 40 de exerciții contează mai mult decât unul cu 5.
export function groupScore(skillIds, skills = {}) {
  let solved = 0
  let firstTry = 0
  for (const id of skillIds) {
    solved += skills[id]?.solved ?? 0
    firstTry += skills[id]?.firstTry ?? 0
  }
  return skillScore({ solved, firstTry })
}

// Capitolele și skill-urile deblocate, în ordinea programei.
export const visibleChapters = () => CHAPTERS.filter((chapter) => getTopic(chapter.id)?.available)

export function visibleSkills() {
  const chapters = new Set(visibleChapters().map((chapter) => chapter.id))
  return SKILLS.filter((skill) => chapters.has(skill.chapter))
}

const idsOf = (skills) => skills.map((skill) => skill.id)

// Axele radarului: un scor pentru fiecare capitol deblocat.
export const chapterScores = ({ skills }) =>
  visibleChapters().map((chapter) => ({ id: chapter.id, ...groupScore(chapter.skills, skills) }))

// Barele de sus: un scor pentru fiecare domeniu care are skill-uri deblocate.
export function domainScores({ skills }) {
  const visible = visibleSkills()
  return DOMAINS.map((domain) => ({ domain, ids: idsOf(visible.filter((s) => s.domain === domain.id)) }))
    .filter(({ ids }) => ids.length > 0)
    .map(({ domain, ids }) => ({ id: domain.id, ...groupScore(ids, skills) }))
}

// Un scor pentru fiecare materie care are skill-uri deblocate (azi doar matematica).
export function subjectScores({ skills }) {
  const visible = visibleSkills()
  const domainSubject = new Map(DOMAINS.map((domain) => [domain.id, domain.subject]))
  return SUBJECTS.map((subject) => ({
    subject,
    ids: idsOf(visible.filter((s) => domainSubject.get(s.domain) === subject.id)),
  }))
    .filter(({ ids }) => ids.length > 0)
    .map(({ subject, ids }) => ({ id: subject.id, ...groupScore(ids, skills) }))
}

// Scorul general al copilului: media materiilor care au destule exerciții; null dacă nu are niciuna.
export function childScore(progress) {
  const scored = subjectScores(progress).filter((s) => s.percent !== null)
  if (scored.length === 0) return null
  return Math.round(scored.reduce((sum, s) => sum + s.percent, 0) / scored.length)
}

// Scorul fiecărui skill deblocat, în ordinea programei.
export const skillScores = ({ skills }) =>
  visibleSkills().map((skill) => ({ id: skill.id, chapter: skill.chapter, ...skillScore(skills[skill.id]) }))

// „Merge bine”: cele mai bune n skill-uri de la „Bine” în sus.
// „De exersat”: cele mai slabe n skill-uri sub „Stăpânit”, fără cele de la „Merge bine”.
// Doar skill-uri cu procent (destule exerciții); la egalitate rămâne ordinea programei.
export function strongAndWeak(progress, n = 3) {
  const scored = skillScores(progress).filter((s) => s.percent !== null)
  const strong = scored
    .filter((s) => s.percent >= THRESHOLDS.good)
    .sort((a, b) => b.percent - a.percent)
    .slice(0, n)
  const strongIds = new Set(strong.map((s) => s.id))
  const weak = scored
    .filter((s) => s.percent < THRESHOLDS.mastered && !strongIds.has(s.id))
    .sort((a, b) => a.percent - b.percent)
    .slice(0, n)
  return { strong, weak }
}

// Cifrele din cardurile de sus ale panoului.
export function parentStats(progress) {
  const sets = Object.values(progress.sets ?? {})
  return {
    solved: visibleSkills().reduce((sum, skill) => sum + (progress.skills[skill.id]?.solved ?? 0), 0),
    firstTryPercent: childScore(progress),
    activeMs: sets.reduce((sum, set) => sum + (set?.stats?.activeMs ?? 0), 0),
    housesDone: sets.reduce((sum, set) => sum + (set?.completed ?? 0), 0),
  }
}
