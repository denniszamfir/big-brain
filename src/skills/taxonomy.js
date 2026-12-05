// Structura conținutului: materie → domeniu → skill, plus capitolele în ordinea programei.
// Sursa ordinii: planificarea calendaristică Litera 2023, clasa a II-a (programa OMEN 3418/2013).
// Etichetele pentru interfață sunt în src/i18n/ro.js: subject.*, domain.*, chapter.*, skill.*.

export const SUBJECTS = [{ id: 'math' }]

export const DOMAINS = [
  { id: 'math.g2.numbers', subject: 'math' },
  { id: 'math.g2.addSub', subject: 'math' },
  { id: 'math.g2.problems', subject: 'math' },
  { id: 'math.g2.measures', subject: 'math' },
  { id: 'math.g2.mulDiv', subject: 'math' },
]

export const CHAPTERS = [
  {
    id: 'g2.to100',
    weeks: 'I–III',
    skills: [
      'math.g2.num100.form',
      'math.g2.num100.digits',
      'math.g2.num100.compare',
      'math.g2.num100.parity',
      'math.g2.num100.round',
      'math.g2.num100.neighbors',
      'math.g2.add100.noCarry',
      'math.g2.add100.carry',
      'math.g2.sub100.noBorrow',
      'math.g2.sub100.borrow',
    ],
  },
  {
    id: 'g2.to1000',
    weeks: 'III–VII',
    skills: [
      'math.g2.num1000.form',
      'math.g2.num1000.digits',
      'math.g2.num1000.compare',
      'math.g2.num1000.order',
      'math.g2.num1000.parity',
      'math.g2.num1000.roundTens',
      'math.g2.num1000.roundHundreds',
      'math.g2.add1000.noCarry',
      'math.g2.add1000.carryUnits',
      'math.g2.add1000.carryTens',
      'math.g2.add1000.carryBoth',
      'math.g2.sub1000.noBorrow',
    ],
  },
  {
    id: 'g2.borrow',
    weeks: 'VII–X',
    skills: [
      'math.g2.sub1000.borrowTens',
      'math.g2.sub1000.borrowHundreds',
      'math.g2.sub1000.borrowBoth',
      'math.g2.missing',
      'math.g2.problems.oneOp',
    ],
  },
  // Înmulțirea și împărțirea: după capitolele de mai sus (săptămânile din planificare nu le avem încă).
  { id: 'g2.mul', skills: ['math.g2.mul.table', 'math.g2.mul.missing', 'math.g2.mul.problems', 'math.g2.mul.timesMore'] },
  { id: 'g2.div', skills: ['math.g2.div.table', 'math.g2.div.missing', 'math.g2.div.problems', 'math.g2.div.timesLess'] },
  // Viață de zi cu zi: subiecte separate, fără recapitulare din capitolele de calcul.
  { id: 'g2.clock', review: false, skills: ['math.g2.clock.read', 'math.g2.clock.later'] },
  { id: 'g2.money', review: false, skills: ['math.g2.money.lei', 'math.g2.money.bani', 'math.g2.money.change'] },
  {
    id: 'g2.measure',
    review: false,
    skills: ['math.g2.measure.unit', 'math.g2.measure.compute', 'math.g2.measure.convert'],
  },
  {
    id: 'g2.calendar',
    review: false,
    skills: ['math.g2.calendar.days', 'math.g2.calendar.months', 'math.g2.calendar.units'],
  },
]

// Capitolele vechi (până la 05.12.2026) → cele de acum, pentru progresul salvat cu id-urile vechi:
// numerele și calculele până la 100 / 1000 au fost comasate, iar ch5 a primit un nume.
export const RENAMED_CHAPTERS = {
  'g2.ch1': 'g2.to100',
  'g2.ch2': 'g2.to100',
  'g2.ch3': 'g2.to1000',
  'g2.ch4': 'g2.to1000',
  'g2.ch5': 'g2.borrow',
}

// „Toate subiectele”: o serie care amestecă egal toate capitolele (nu e un capitol în sine).
export const MIXED_ID = 'g2.all'
export const isMixed = (chapterId) => chapterId === MIXED_ID

const MEASURES = /\.(clock|money|measure|calendar)\./

const MUL_DIV = /\.(mul|div)\./

const domainOf = (skillId) => {
  if (MEASURES.test(skillId)) return 'math.g2.measures'
  if (MUL_DIV.test(skillId)) return 'math.g2.mulDiv'
  if (skillId.includes('.num100.') || skillId.includes('.num1000.')) return 'math.g2.numbers'
  if (skillId.includes('.problems.')) return 'math.g2.problems'
  return 'math.g2.addSub'
}

export const SKILLS = CHAPTERS.flatMap((chapter) =>
  chapter.skills.map((id) => ({ id, chapter: chapter.id, domain: domainOf(id) })),
)

const skillsById = new Map(SKILLS.map((skill) => [skill.id, skill]))

export function getSkill(id) {
  const skill = skillsById.get(id)
  if (!skill) throw new Error(`Skill necunoscut: ${id}`)
  return skill
}

export function getChapter(id) {
  const chapter = CHAPTERS.find((ch) => ch.id === id)
  if (!chapter) throw new Error(`Capitol necunoscut: ${id}`)
  return chapter
}

// Capitolele dinaintea celui dat, în ordinea programei (pentru recapitulare).
// Capitolele cu `review: false` nu intră în recapitularea altora.
export function chaptersBefore(id) {
  const index = CHAPTERS.indexOf(getChapter(id))
  return CHAPTERS.slice(0, index).filter((chapter) => chapter.review !== false)
}
