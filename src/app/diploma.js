// Ce scrie pe diploma unui set terminat (ecranul DiplomaScreen doar afișează).
// Funcție pură: `now` vine din afară (pentru casele terminate înainte să salvăm data terminării).
import { getSet } from '../catalog/catalog.js'
import { setProgressOf } from '../storage/progress.js'

export function diplomaData(progress, setId, models = {}, now = Date.now()) {
  const set = getSet(setId)
  const { stats, completedAt } = setProgressOf(progress, setId)
  return {
    name: progress.profile.name,
    setId,
    exercises: set?.exercises ?? stats.solved,
    // La fel ca pe ecranul casei terminate: din prima, din toate exercițiile setului.
    firstTryPercent: stats.solved ? Math.round((100 * stats.firstTry) / stats.solved) : 0,
    pieces: models[setId]?.pieces ?? null,
    minutes: Math.round(stats.activeMs / 60000),
    date: typeof completedAt === 'number' ? completedAt : now,
  }
}
