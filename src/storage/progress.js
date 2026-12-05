// Progresul lui Sof, salvat în localStorage (doar în acest browser).
// Datele au o versiune, ca structura să poată evolua fără să se piardă progresul.

export const STORAGE_KEY = 'big-brain:v1'
export const VERSION = 1

export function defaultProgress() {
  return {
    version: VERSION,
    profile: { name: 'Sof' },
    // language: 'ro' | 'en' | null (null = limba browserului, până alege cineva)
    settings: { sound: true, language: null },
    selection: { grade: null, setId: null, chapterId: null },
    sets: {},
    currentSeries: null, // seria în desfășurare (src/app/session.js), ca să poată fi reluată
    skills: {}, // statistici per skill: { attempts, solved, firstTry, hinted }
    // ultimele greșeli per skill (cele mai noi primele), pentru panoul părinților:
    // { [skillId]: [{ prompt, body, answer, given, at }] }
    mistakes: {},
    // istoricul pe zile (skills/history.js): { '2026-12-05': { solved, firstTry, activeMs } };
    // se adună doar de când există (progresul vechi pornește fără zile)
    days: {},
  }
}

// exercisesDone = exerciții rezolvate pentru acest set; built = câte dintre ele sunt puse pe casă.
// stats = totalul seriilor terminate (pentru ecranul casei terminate);
// completed = de câte ori a fost terminat setul (rămâne și după „Construiește-o din nou”);
// completedAt = momentul ultimei terminări (ms), pentru diplomă; null dacă nu se știe;
// surpriseNames = numele date de Sof surprizelor ({ woman: 'Ana' }), din nou goale la o casă nouă.
export function emptySetProgress() {
  return {
    exercisesDone: 0,
    built: 0,
    seriesDone: 0,
    surprises: [],
    surpriseNames: {},
    stats: { solved: 0, firstTry: 0, activeMs: 0 },
    completed: 0,
    completedAt: null,
  }
}

// Progresul salvat înainte să existe un câmp nou primește valoarea implicită.
export const setProgressOf = (progress, setId) => ({ ...emptySetProgress(), ...progress.sets[setId] })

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
      // Progresul salvat înainte să existe engleza rămâne în română (nu se schimbă singur după limba
      // browserului); doar un vizitator nou pornește în limba browserului.
      settings: { ...fresh.settings, language: 'ro', ...saved.settings },
      selection: { ...fresh.selection, ...saved.selection },
      sets: { ...saved.sets },
      currentSeries: saved.currentSeries ?? null,
      skills: { ...saved.skills },
      mistakes: { ...saved.mistakes },
      days: { ...saved.days },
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
