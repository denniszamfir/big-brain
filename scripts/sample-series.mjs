// Afișează în terminal o serie de exerciții, ca s-o putem citi.
// Folosire: npm run sample -- --chapter g2.to1000 [--seed 7] [--lang en] [--count 20]   (sau --chapter g2.all: toate subiectele)
// --count = lungimea seriei (implicit cea a setului de acum).
import { exerciseText } from '../src/components/exerciseText.js'
import { optionLabel } from '../src/components/optionLabel.js'
import { buildSeries } from '../src/exercises/series.js'
import { LANGUAGES, render, setLanguage, t } from '../src/i18n/index.js'
import { CHAPTERS, isMixed, MIXED_ID } from '../src/skills/taxonomy.js'

const args = process.argv.slice(2)
const option = (name, fallback) => {
  const index = args.indexOf(`--${name}`)
  return index >= 0 ? args[index + 1] : fallback
}

const chapterId = option('chapter', 'g2.to100')
const seed = option('seed', String(Date.now()))
const language = option('lang', 'ro')
const count = Number(option('count', '20'))

if (!LANGUAGES.includes(language)) {
  console.error(`Limbă necunoscută: ${language}. Limbi: ${LANGUAGES.join(', ')}`)
  process.exit(1)
}
setLanguage(language)

if (!isMixed(chapterId) && !CHAPTERS.some((c) => c.id === chapterId)) {
  const known = [...CHAPTERS.map((c) => c.id), MIXED_ID].join(', ')
  console.error(`Capitol necunoscut: ${chapterId}. Capitole: ${known}`)
  process.exit(1)
}

function showAnswer(answer) {
  if (answer.kind === 'number') return String(answer.value)
  return answer.options.map((o, i) => (i === answer.correct ? `[${optionLabel(o)}]` : optionLabel(o))).join('   ')
}

console.log(`\n${t(`chapter.${chapterId}`)}  (seed: ${seed})\n`)
buildSeries({ seed, chapterId, count }).forEach((ex, i) => {
  // Același text ca în greșelile din panoul părinților (ceasul, banii, problema etc.).
  const body = exerciseText(ex.body)
  console.log(`${String(i + 1).padStart(2)}. ${render(ex.prompt)}   ·   ${t(`skill.${ex.skillId}`)}`)
  if (body) console.log(`    ${body}`)
  console.log(`    Răspuns: ${showAnswer(ex.answer)}`)
  console.log(`    Indiciu: ${ex.hint.map(render).join(' ')}\n`)
})
