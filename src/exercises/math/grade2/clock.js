// Ceasul: citirea orei pe un ceas cu ace (ore fixe, jumătăți, sferturi) și „ce oră va fi peste…”.
// Orele sunt de pe cadran (1–12); răspunsul e o variantă scrisă „3:15”, la fel în ambele limbi.
import { choiceAnswer, makeExercise, msg } from '../../build.js'

export const MINUTES = [0, 15, 30, 45]
// Cât adăugăm la „peste…”: un sfert de oră, o jumătate de oră, o oră, două ore.
export const LATER_MINUTES = [15, 30, 60, 120]

// 3, 5 → „3:05”
export const timeText = ({ h, m }) => `${h}:${String(m).padStart(2, '0')}`

// Ora de pe cadran după `minutes` minute (și înapoi, cu minute negative): după 12 vine 1.
export function addMinutes({ h, m }, minutes) {
  const total = ((((h % 12) * 60 + m + minutes) % 720) + 720) % 720
  const hour = Math.floor(total / 60)
  return { h: hour === 0 ? 12 : hour, m: total % 60 }
}

const nextHour = (h) => (h % 12) + 1

// Variantele greșite: alte 3 ore din lista dată, diferite de cea corectă și între ele.
// Doar ore fixe, jumătăți și sferturi, ca nicio variantă să nu se elimine doar după minute.
function wrongTimes(rng, correct, candidates) {
  const right = timeText(correct)
  const quarters = candidates.filter((time) => MINUTES.includes(time.m))
  const unique = [...new Set(quarters.map(timeText))].filter((text) => text !== right)
  return rng.shuffle(unique).slice(0, 3)
}

export function clockRead(rng) {
  const time = { h: rng.int(1, 12), m: rng.pick(MINUTES) }
  // Greșelile tipice: ora următoare (acul mic e aproape de ea), un sfert mai mult/mai puțin,
  // acele citite invers.
  const swapped = { h: time.m === 0 ? 12 : time.m / 5, m: (time.h % 12) * 5 }
  const wrong = wrongTimes(rng, time, [
    addMinutes(time, 60),
    addMinutes(time, -60),
    addMinutes(time, 15),
    addMinutes(time, -15),
    swapped,
  ])

  const hint = [msg('hint.clock.hands')]
  hint.push(msg(`hint.clock.m${time.m}`))
  if (time.m > 0) hint.push(msg('hint.clock.between', { h: time.h, next: nextHour(time.h) }))

  return makeExercise('math.g2.clock.read', `${time.h}-${time.m}`, {
    prompt: msg('prompt.clockRead'),
    body: { kind: 'clock', ...time },
    answer: choiceAnswer(rng, timeText(time), wrong),
    hint,
  })
}

export function clockLater(rng) {
  const start = { h: rng.int(1, 12), m: rng.pick(MINUTES) }
  const minutes = rng.pick(LATER_MINUTES)
  const end = addMinutes(start, minutes)
  // Greșelile tipice: alt interval din listă sau ora de dinainte, nu de după.
  const wrong = wrongTimes(rng, end, [
    ...LATER_MINUTES.filter((other) => other !== minutes).map((other) => addMinutes(start, other)),
    addMinutes(start, -minutes),
  ])

  const hint = [msg('hint.clock.later', { minutes, time: timeText(start) })]
  // Ora a trecut de 12 și a luat-o de la 1 (ex. 12:30 + o oră = 1:30).
  if (end.h < start.h) hint.push(msg('hint.clock.afterTwelve'))

  return makeExercise('math.g2.clock.later', `${start.h}-${start.m}-${minutes}`, {
    prompt: msg('prompt.clockLater', { minutes, time: timeText(start) }),
    body: { kind: 'clock', ...start },
    answer: choiceAnswer(rng, timeText(end), wrong),
    hint,
  })
}
