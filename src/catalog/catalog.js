// Ce poate alege Sof: clasele, seturile, subiectele. Etichetele sunt în src/i18n/ro.js.
import { CHAPTERS, MIXED_ID } from '../skills/taxonomy.js'

// Calea unui fișier din public/. Pe GitHub Pages site-ul stă la /big-brain/, nu la /,
// iar Vite pune prefixul potrivit în BASE_URL (vezi vite.config.js).
export const assetUrl = (path) => `${import.meta.env.BASE_URL}${path}`

export const GRADES = [
  { id: 1, available: false },
  { id: 2, available: true },
  { id: 3, available: false },
  { id: 4, available: false },
]

// Seturile „în curând” au nume și siluete inventate de noi, nu imagini ale unor seturi reale.
export const SETS = [
  {
    id: '31153',
    available: true,
    image: assetUrl('sets/31153.jpg'),
    model: assetUrl('models/31153-1-ModernHouse.mpd_Packed.mpd'),
    exercises: 80,
    // Surprizele, în ordinea seriilor 1–3; `submodel` e numele sub-modelului din fișierul LDraw.
    surprises: [
      { id: 'woman', submodel: '31153 - minifigure woman.ldr' },
      { id: 'parrot', submodel: '31153 - modern house - parrot.ldr' },
      { id: 'man', submodel: '31153 - minifigure man.ldr' },
    ],
  },
  { id: 'castle', available: false, silhouette: 'castle' },
  { id: 'rocket', available: false, silhouette: 'rocket' },
  { id: 'bakery', available: false, silhouette: 'bakery' },
]

// Subiectele de clasa a II-a: întâi „Toate subiectele” (amestec egal), apoi capitolele din
// taxonomie, apoi ce urmează, cu lacăt.
export const TOPICS = [
  { id: MIXED_ID, mixed: true, available: true },
  ...CHAPTERS.map((chapter, index) => ({ id: chapter.id, number: index + 1, available: true })),
  { id: 'mul', available: false },
  { id: 'div', available: false },
  { id: 'clock', available: false },
  { id: 'money', available: false },
]

export const getSet = (id) => SETS.find((set) => set.id === id) ?? null
export const getTopic = (id) => TOPICS.find((topic) => topic.id === id) ?? null
export const isAvailableGrade = (id) => GRADES.some((grade) => grade.id === id && grade.available)
