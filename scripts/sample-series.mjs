// Afișează în terminal o serie de exerciții, ca s-o putem citi.
// Folosire: npm run sample -- --chapter g2.ch4 [--seed 7] [--lang en]   (sau --chapter g2.all: toate subiectele)
import { buildSeries } from '../src/exercises/series.js'
import { LANGUAGES, render, setLanguage, t } from '../src/i18n/index.js'
import { CHAPTERS, isMixed, MIXED_ID } from '../src/skills/taxonomy.js'

const args = process.argv.slice(2)
const option = (name, fallback) => {
  const index = args.indexOf(`--${name}`)
  return index >= 0 ? args[index + 1] : fallback
}

const chapterId = option('chapter', 'g2.ch1')
const seed = option('seed', String(Date.now()))
const language = option('lang', 'ro')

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

const OPS = { '+': '+', '-': '−' }

function showBody(body) {
  switch (body.kind) {
    case 'expr':
      return body.tokens.map((x) => (x === null ? '___' : OPS[x] ?? x)).join(' ')
    case 'compare':
      return `${body.left}  ?  ${body.right}`
    case 'places':
      return [
        body.hundreds !== undefined && t('body.place', { n: body.hundreds, which: 'hundred' }),
        t('body.place', { n: body.tens, which: 'ten' }),
        t('body.place', { n: body.units, which: 'unit' }),
      ]
        .filter(Boolean)
        .join(', ')
    case 'number':
      return String(body.value)
    case 'text':
      return t(body.key, body.params)
    default:
      return ''
  }
}

function showOption(option) {
  if (Array.isArray(option)) return option.join(', ')
  if (option === 'even' || option === 'odd') return t(`choice.${option}`)
  return String(option)
}

function showAnswer(answer) {
  if (answer.kind === 'number') return String(answer.value)
  return answer.options.map((o, i) => (i === answer.correct ? `[${showOption(o)}]` : showOption(o))).join('   ')
}

console.log(`\n${t(`chapter.${chapterId}`)}  (seed: ${seed})\n`)
buildSeries({ seed, chapterId }).forEach((ex, i) => {
  const body = showBody(ex.body)
  console.log(`${String(i + 1).padStart(2)}. ${render(ex.prompt)}   ·   ${t(`skill.${ex.skillId}`)}`)
  if (body) console.log(`    ${body}`)
  console.log(`    Răspuns: ${showAnswer(ex.answer)}`)
  console.log(`    Indiciu: ${ex.hint.map(render).join(' ')}\n`)
})
