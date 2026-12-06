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
    // 32 de exerciții în 4 serii de 8: o casă în ~30 de minute (decizia din 06.12.2026; înainte 80 / 20).
    exercises: 32,
    // Câte exerciții are o serie; seriile = exercises / seriesLength (o surpriză după fiecare, în afară de ultima).
    seriesLength: 8,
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

// Iconițele subiectelor de viață de zi cu zi (desenate în components/icons.jsx).
const TOPIC_ICONS = { 'g2.clock': 'clock', 'g2.money': 'coin', 'g2.measure': 'ruler', 'g2.calendar': 'calendar' }

// Subiectele de clasa a II-a: întâi „Toate subiectele” (amestec egal), apoi capitolele din
// taxonomie (cele din programă cu număr, cele de viață de zi cu zi cu iconiță). Un subiect care urmează
// se adaugă la final cu `available: false` și apare cu lacăt (acum nu e niciunul).
export const TOPICS = [
  { id: MIXED_ID, mixed: true, available: true },
  ...CHAPTERS.map((chapter, index) =>
    TOPIC_ICONS[chapter.id]
      ? { id: chapter.id, icon: TOPIC_ICONS[chapter.id], available: true }
      : { id: chapter.id, number: index + 1, available: true },
  ),
]

export const getSet = (id) => SETS.find((set) => set.id === id) ?? null
export const getTopic = (id) => TOPICS.find((topic) => topic.id === id) ?? null
export const isAvailableGrade = (id) => GRADES.some((grade) => grade.id === id && grade.available)
