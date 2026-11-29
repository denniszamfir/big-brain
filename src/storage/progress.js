// Progresul lui Sof, salvat în localStorage (doar în acest browser).
// Datele au o versiune, ca structura să poată evolua fără să se piardă progresul.

export const STORAGE_KEY = 'big-brain:v1'
export const VERSION = 1

export function defaultProgress() {
  return {
    version: VERSION,
    profile: { name: 'Sof' },
    settings: { sound: true },
    selection: { grade: null, setId: null, chapterId: null },
    sets: {},
    currentSeries: null, // seria în desfășurare (src/app/session.js), ca să poată fi reluată
    skills: {}, // statistici per skill: { attempts, solved, firstTry, hinted }
  }
}

// exercisesDone = exerciții rezolvate pentru acest set; built = câte dintre ele sunt puse pe casă.
export function emptySetProgress() {
  return { exercisesDone: 0, built: 0, seriesDone: 0, surprises: [] }
}

export const setProgressOf = (progress, setId) => progress.sets[setId] ?? emptySetProgress()

// Citește progresul; la orice problemă (lipsă, JSON stricat, altă versiune) pornește curat.
export function loadProgress(storage = globalThis.localStorage) {
  const fresh = defaultProgress()
  try {
    const raw = storage?.getItem(STORAGE_KEY)
    if (!raw) return fresh
    const saved = JSON.parse(raw)
    if (saved?.version !== VERSION) return fresh
    return {
      ...fresh,
      profile: { ...fresh.profile, ...saved.profile },
      settings: { ...fresh.settings, ...saved.settings },
      selection: { ...fresh.selection, ...saved.selection },
      sets: { ...saved.sets },
      currentSeries: saved.currentSeries ?? null,
      skills: { ...saved.skills },
    }
  } catch {
    return fresh
  }
}

// Salvează progresul; întoarce false dacă browserul nu permite (ex. fereastră privată).
export function saveProgress(progress, storage = globalThis.localStorage) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(progress))
    return true
  } catch {
    return false
  }
}
