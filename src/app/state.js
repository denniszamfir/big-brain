// Starea aplicației: progresul salvat + ecranul curent. Reducer pur, ușor de testat.
import { getSet, getTopic, isAvailableGrade } from '../catalog/catalog.js'
import { LANGUAGES } from '../i18n/index.js'
import { recordDay } from '../skills/history.js'
import { RENAMED_CHAPTERS } from '../skills/taxonomy.js'
import { emptySetProgress, setProgressOf } from '../storage/progress.js'
import {
  currentExercise,
  LEGACY_SERIES_LENGTH,
  newSession,
  restartExercise,
  sessionReducer,
  typedAnswer,
} from './session.js'

export const SCREENS = [
  'grade',
  'set',
  'topic',
  'continue',
  'exercises',
  'surprise',
  'seriesSummary',
  'houseDone',
  'diploma',
  'parents',
]

// Unde duce „Înapoi” de pe fiecare ecran.
const BACK = {
  continue: 'grade',
  set: 'grade',
  topic: 'set',
  exercises: 'continue',
  surprise: 'continue',
  seriesSummary: 'continue',
  houseDone: 'continue',
  diploma: 'houseDone',
}

// Setul e construit complet (toate exercițiile rezolvate).
export function isSetComplete(progress, setId) {
  const set = getSet(setId)
  return Boolean(set) && setProgressOf(progress, setId).exercisesDone >= set.exercises
}

// Se mai poate porni o serie nouă pe setul ales? Nu, dacă e terminat. O serie deja începută
// (ex. ultimul exercițiu rezolvat, dar fără „Continuă”) se poate relua mereu, ca să se termine.
export function hasUnfinishedSeries(progress) {
  return progress.currentSeries?.setId === progress.selection.setId
}

export function hasCompleteSelection({ selection }) {
  return (
    isAvailableGrade(selection.grade) &&
    Boolean(getSet(selection.setId)?.available) &&
    Boolean(getTopic(selection.chapterId)?.available)
  )
}

// O serie salvată pentru un set sau capitol care nu (mai) există se aruncă.
function validSeries(series) {
  return Boolean(series && getSet(series.setId)?.available && getTopic(series.chapterId)?.available)
}

// Progresul salvat cu id-urile vechi de capitol (RENAMED_CHAPTERS) trece pe cele de acum, ca Sof
// să nu fie trimisă înapoi la „Alege clasa”. O serie începută își păstrează locul (exercițiul N din 20,
// rezultatele, timpul); exercițiul curent pornește curat, pentru că exercițiile se refac din capitolul nou.
export function migrateChapters(progress) {
  const { selection, currentSeries: series } = progress
  const newSelection = RENAMED_CHAPTERS[selection.chapterId]
  const newSeries = series && RENAMED_CHAPTERS[series.chapterId]
  if (!newSelection && !newSeries) return progress
  return {
    ...progress,
    selection: newSelection ? { ...selection, chapterId: newSelection } : selection,
    currentSeries: newSeries ? restartExercise({ ...series, chapterId: newSeries }) : series,
  }
}

// Progresul unui set numărat cu serii de altă lungime (până la 06.12.2026: casa de 80, serii de 20)
// trece pe lungimea de acum, păstrând proporția. Seriile terminate rămân (deci și surprizele și ordinea
// lor); exercițiile din seria începută și piesele de pe casă scad în aceeași proporție (40 din 80 →
// 16 din 32). Seria începută trece la noua lungime, cu ultimele ei rezultate; exercițiul curent pornește curat.
export function migrateSeriesLength(progress) {
  const sets = { ...progress.sets }
  let series = progress.currentSeries
  let changed = false
  for (const [setId, saved] of Object.entries(progress.sets)) {
    const set = getSet(setId)
    const oldLength = saved.seriesLength ?? LEGACY_SERIES_LENGTH
    if (!set || oldLength === set.seriesLength) continue
    changed = true
    const ratio = set.seriesLength / oldLength
    const p = setProgressOf(progress, setId)
    const inSeries = Math.max(0, p.exercisesDone - p.seriesDone * oldLength)
    const within = Math.min(set.seriesLength - 1, Math.round(inSeries * ratio))
    const exercisesDone = Math.min(set.exercises, p.seriesDone * set.seriesLength + within)
    const built = Math.min(exercisesDone, Math.round(p.built * ratio))
    sets[setId] = { ...saved, exercisesDone, built, seriesLength: set.seriesLength }
    if (series?.setId === setId) series = resizeSeries(series, set.seriesLength, within)
  }
  // O serie veche al cărei set n-avea încă progres salvat (ex. abia pornită).
  const seriesSet = series && getSet(series.setId)
  if (seriesSet && (series.count ?? LEGACY_SERIES_LENGTH) !== seriesSet.seriesLength) {
    changed = true
    const ratio = seriesSet.seriesLength / (series.count ?? LEGACY_SERIES_LENGTH)
    const solved = series.results?.length ?? 0
    series = resizeSeries(series, seriesSet.seriesLength, Math.min(seriesSet.seriesLength - 1, Math.round(solved * ratio)))
  }
  return changed ? { ...progress, sets, currentSeries: series } : progress
}

function resizeSeries(series, count, done) {
  const results = series.results ?? []
  return restartExercise({ ...series, count, index: done, results: done === 0 ? [] : results.slice(-done) })
}

export function initialState(saved) {
  const progress = migrateSeriesLength(migrateChapters(saved))
  const cleaned = validSeries(progress.currentSeries) ? progress : { ...progress, currentSeries: null }
  return {
    progress: cleaned,
    screen: hasCompleteSelection(cleaned) ? 'continue' : 'grade',
    lastSeries: null, // seria abia terminată, pentru surpriză și rezumat
    parentsFrom: null, // ecranul de unde s-a deschis panoul părinților („Înapoi” duce acolo)
    models: {}, // pentru fiecare set, după încărcarea modelului 3D: { steps (obișnuiți), pieces }
  }
}

const withSelection = (state, change, screen) => ({
  ...state,
  screen,
  progress: { ...state.progress, selection: { ...state.progress.selection, ...change } },
})

// Seria curentă se păstrează dacă e pentru același set și capitol; altfel începe una nouă.
// `seed` e și momentul pornirii (Date.now()), de la care se numără timpul de lucru.
function ensureSeries(progress, seed) {
  const { setId, chapterId } = progress.selection
  const current = progress.currentSeries
  if (current && current.setId === setId && current.chapterId === chapterId) return progress
  const at = typeof seed === 'number' ? seed : null
  return { ...progress, currentSeries: newSession({ seed, chapterId, setId, count: getSet(setId).seriesLength, at }) }
}

// Progresul setului ține minte și lungimea seriei cu care a fost numărat (vezi migrateSeriesLength).
function updateSet(progress, setId, change) {
  const current = setProgressOf(progress, setId)
  const seriesLength = getSet(setId)?.seriesLength
  return { ...progress, sets: { ...progress.sets, [setId]: { ...current, ...change(current), seriesLength } } }
}

function recordSkill(skills, result) {
  const s = skills[result.skillId] ?? { attempts: 0, solved: 0, firstTry: 0, hinted: 0 }
  return {
    ...skills,
    [result.skillId]: {
      attempts: s.attempts + result.attempts,
      solved: s.solved + 1,
      firstTry: s.firstTry + (result.firstTry ? 1 : 0),
      hinted: s.hinted + (result.usedHint ? 1 : 0),
    },
  }
}

// Numele unei surprize: fără spații la capete sau duble, cel mult NAME_MAX caractere.
export const NAME_MAX = 20
export const cleanName = (text) =>
  String(text ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, NAME_MAX)
    .trim()

// Numele surprizei abia câștigate (din `lastSeries`). Se dă o singură dată: nu se mai schimbă.
function nameSurprise(state, name) {
  const series = state.lastSeries
  const clean = cleanName(name)
  if (!series?.surpriseId || !clean) return state
  const current = setProgressOf(state.progress, series.setId)
  if (current.surpriseNames[series.surpriseId]) return state
  return {
    ...state,
    progress: updateSet(state.progress, series.setId, (p) => ({
      surpriseNames: { ...p.surpriseNames, [series.surpriseId]: clean },
    })),
  }
}

// Câte greșeli concrete păstrăm per skill (pentru panoul părinților).
export const MISTAKES_PER_SKILL = 5

// Salvează o greșeală: exercițiul (ca să poată fi afișat din nou) și ce a răspuns Sof
// (textul tastat sau indexul variantei). Cele mai noi primele; cele vechi ies din listă.
export function recordMistake(mistakes = {}, exercise, given, at = null) {
  const { prompt, body, answer } = exercise
  const list = [{ prompt, body, answer, given, at }, ...(mistakes[exercise.skillId] ?? [])]
  return { ...mistakes, [exercise.skillId]: list.slice(0, MISTAKES_PER_SKILL) }
}

// O acțiune din serie: actualizează seria și, la nevoie, progresul setului și statisticile.
function applySession(state, sessionAction) {
  const before = state.progress.currentSeries
  if (!before) return state
  const after = sessionReducer(before, sessionAction)
  if (after === before) return state

  const at = sessionAction.at
  let progress = { ...state.progress, currentSeries: after }
  // Timpul de lucru adăugat de acțiune intră la ziua ei (istoricul pe zile); tasta „=” nu contează.
  const addedMs = (after.activeMs ?? 0) - (before.activeMs ?? 0)
  if (addedMs > 0 && sessionAction.type !== 'skip') progress = { ...progress, days: recordDay(progress.days, at, { activeMs: addedMs }) }
  // Un răspuns verificat și greșit: îl ținem minte, ca părintele să vadă ce a greșit Sof.
  if (after.phase === 'wrong' && after.attempts > before.attempts) {
    const exercise = currentExercise(before)
    const given = exercise.answer.kind === 'number' ? typedAnswer(before) : before.choice
    progress = { ...progress, mistakes: recordMistake(progress.mistakes, exercise, given, at ?? null) }
  }
  // Un exercițiu nou rezolvat (răspuns corect sau sărit în modul de test) adaugă un rezultat.
  if (after.results.length > before.results.length) {
    const total = getSet(after.setId).exercises
    const result = after.results.at(-1)
    progress = updateSet(progress, after.setId, (p) => ({ exercisesDone: Math.min(total, p.exercisesDone + 1) }))
    // Exercițiile sărite nu intră în statisticile pe skill-uri și nici în istoricul pe zile.
    if (!result.skipped) {
      progress = {
        ...progress,
        skills: recordSkill(progress.skills, result),
        days: recordDay(progress.days, at, { solved: 1, firstTry: result.firstTry ? 1 : 0 }),
      }
    }
  }
  if (after.phase === 'done') return finishSeries(state, progress, after)
  return { ...state, progress }
}

const addOnce = (list, id) => (id && !list.includes(id) ? [...list, id] : list)

// Finalul seriei: piesele rămase în cutie se pun automat, iar seriile 1–3 deblochează o surpriză
// (salvată imediat, ca să nu se piardă dacă Sof închide browserul pe ecranul surprizei).
// Statisticile seriei se adună la ale setului; ultima serie duce la casa terminată.
function finishSeries(state, progress, series) {
  const set = getSet(series.setId)
  const before = setProgressOf(progress, series.setId)
  const surprise = set.surprises[before.seriesDone] ?? null
  const complete = before.exercisesDone >= set.exercises
  const next = updateSet(progress, series.setId, (p) => ({
    seriesDone: p.seriesDone + 1,
    built: p.exercisesDone,
    surprises: addOnce(p.surprises, surprise?.id),
    stats: {
      solved: p.stats.solved + series.results.length,
      firstTry: p.stats.firstTry + series.results.filter((r) => r.firstTry).length,
      activeMs: p.stats.activeMs + (series.activeMs ?? 0),
    },
    completed: p.completed + (complete ? 1 : 0),
    // Momentul ultimei acțiuni din serie (reducerul rămâne pur), pentru data de pe diplomă.
    completedAt: complete ? (series.lastAt ?? p.completedAt) : p.completedAt,
  }))
  const lastSeries = {
    ...series,
    surpriseId: surprise?.id ?? null,
    solvedBefore: before.exercisesDone - series.results.length,
    solvedAfter: before.exercisesDone,
    builtBefore: before.built,
  }
  return {
    ...state,
    progress: { ...next, currentSeries: null },
    screen: complete ? 'houseDone' : surprise ? 'surprise' : 'seriesSummary',
    lastSeries,
  }
}

// „Construiește-o din nou”: casa pornește de la zero. Rămân statisticile pe skill-uri,
// numărul de case terminate și data ultimei terminări.
function rebuildSet(state, setId) {
  if (!getSet(setId)?.available) return state
  const { completed, completedAt } = setProgressOf(state.progress, setId)
  const currentSeries = state.progress.currentSeries?.setId === setId ? null : state.progress.currentSeries
  return {
    ...state,
    screen: 'continue',
    progress: {
      ...state.progress,
      sets: {
        ...state.progress.sets,
        [setId]: { ...emptySetProgress(), completed, completedAt, seriesLength: getSet(setId).seriesLength },
      },
      currentSeries,
    },
  }
}

export function reducer(state, action) {
  switch (action.type) {
    case 'chooseGrade':
      return isAvailableGrade(action.grade) ? withSelection(state, { grade: action.grade }, 'set') : state

    case 'chooseSet':
      return getSet(action.setId)?.available ? withSelection(state, { setId: action.setId }, 'topic') : state

    case 'chooseTopic': {
      if (!getTopic(action.chapterId)?.available) return state
      // Pe o casă terminată nu mai pornesc serii; capitolul ales se ține minte pentru data viitoare.
      // Dacă ultima serie e încă deschisă, Sof o termină (cu orice capitol ar fi fost).
      if (isSetComplete(state.progress, state.progress.selection.setId)) {
        const screen = hasUnfinishedSeries(state.progress) ? 'exercises' : 'continue'
        return withSelection(state, { chapterId: action.chapterId }, screen)
      }
      const next = withSelection(state, { chapterId: action.chapterId }, 'exercises')
      return { ...next, progress: ensureSeries(next.progress, action.seed) }
    }

    case 'start':
      if (!hasCompleteSelection(state.progress)) return state
      // Pe o casă terminată, doar seria deschisă se reia (ensureSeries ar porni alta la alt capitol).
      if (isSetComplete(state.progress, state.progress.selection.setId)) {
        return hasUnfinishedSeries(state.progress) ? { ...state, screen: 'exercises' } : state
      }
      return { ...state, screen: 'exercises', progress: ensureSeries(state.progress, action.seed) }

    case 'rebuildSet':
      return rebuildSet(state, state.progress.selection.setId)

    case 'session':
      return applySession(state, action.action)

    case 'build': {
      const { setId } = state.progress.selection
      const current = setProgressOf(state.progress, setId)
      if (current.built >= current.exercisesDone) return state
      return { ...state, progress: updateSet(state.progress, setId, (p) => ({ built: p.exercisesDone })) }
    }

    case 'modelLoaded': {
      const known = state.models[action.setId]
      if (known?.steps === action.steps && known?.pieces === action.pieces) return state
      return { ...state, models: { ...state.models, [action.setId]: { steps: action.steps, pieces: action.pieces } } }
    }

    case 'goTo':
      return SCREENS.includes(action.screen) ? { ...state, screen: action.screen } : state

    // Panoul părinților se deschide de pe orice ecran și se întoarce tot acolo.
    case 'openParents':
      return state.screen === 'parents' ? state : { ...state, screen: 'parents', parentsFrom: state.screen }

    case 'back': {
      if (state.screen === 'parents') return { ...state, screen: state.parentsFrom ?? 'grade', parentsFrom: null }
      let target = BACK[state.screen]
      if (target === 'continue' && !hasCompleteSelection(state.progress)) target = 'topic'
      return target ? { ...state, screen: target } : state
    }

    case 'nameSurprise':
      return nameSurprise(state, action.name)

    // Panoul părinților: statisticile pe skill-uri, greșelile și istoricul pe zile pornesc de la zero.
    // Casa (piese, surprize, timp, case terminate) nu se atinge.
    case 'resetAnalytics':
      return { ...state, progress: { ...state.progress, skills: {}, mistakes: {}, days: {} } }

    case 'setLanguage': {
      if (!LANGUAGES.includes(action.language)) return state
      const settings = state.progress.settings
      return { ...state, progress: { ...state.progress, settings: { ...settings, language: action.language } } }
    }

    case 'toggleSound': {
      const settings = state.progress.settings
      return { ...state, progress: { ...state.progress, settings: { ...settings, sound: !settings.sound } } }
    }

    default:
      return state
  }
}
