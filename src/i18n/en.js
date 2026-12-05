// Toate textele din interfață, în engleză (britanică). Aceleași chei ca în ro.js (un test verifică).
// Un mesaj e fie text cu {parametri}, fie o funcție (când e nevoie de gramatică).

// „1 apple”, „47 apples”: în engleză e doar singular sau plural (fără regula lui „de”).
export function countNoun(n, noun) {
  return n === 1 ? `1 ${noun.one}` : `${n} ${noun.many}`
}

// Surprizele setului: numele afișat și pronumele din „Put her / it / him in the house”.
const SURPRISES = {
  woman: { name: 'The woman', pronoun: 'her', possessive: 'her' },
  parrot: { name: 'The parrot', pronoun: 'it', possessive: 'its' },
  man: { name: 'The man', pronoun: 'him', possessive: 'his' },
}

// Cheile sunt cele din NOUN_IDS (shared.js). „candy” = „sweet” în engleza britanică.
export const NOUNS = {
  apple: { one: 'apple', many: 'apples' },
  brick: { one: 'brick', many: 'bricks' },
  pencil: { one: 'pencil', many: 'pencils' },
  book: { one: 'book', many: 'books' },
  flower: { one: 'flower', many: 'flowers' },
  candy: { one: 'sweet', many: 'sweets' },
  sticker: { one: 'sticker', many: 'stickers' },
  piece: { one: 'piece', many: 'pieces' },
}

// Ordinele, ca în școala britanică: hundreds, tens și ones (nu „units”).
export const PLACE_NOUNS = {
  hundred: { one: 'hundred', many: 'hundreds' },
  ten: { one: 'ten', many: 'tens' },
  unit: { one: 'one', many: 'ones' },
}
const place = (n, which) => countNoun(n, PLACE_NOUNS[which])

const c = (n, noun) => countNoun(n, NOUNS[noun])
const many = (noun) => NOUNS[noun].many

// Banii: leu / lei și ban / bani, ca în română (așa se numesc și în engleză).
const LEI = { one: 'leu', many: 'lei' }
const BANI = { one: 'ban', many: 'bani' }
const money = (value, type) => countNoun(value, type === 'bill' ? LEI : BANI)

// Zilele săptămânii (luni = 0) și lunile anului (ianuarie = 0), pentru exercițiile cu calendarul.
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

// „Ce unitate de măsură folosim ca să aflăm …?” Cheile sunt cele din MEASURE_ITEM_IDS (shared.js).
export const MEASURE_ITEMS = {
  pencil: 'how long a pencil is',
  book: 'how wide a book is',
  eraser: 'how long a rubber is',
  street: 'how long a street is',
  pool: 'how long a swimming pool is',
  yard: 'how long the school playground is',
  bucket: 'how much water a bucket holds',
  bottle: 'how much juice is in a big bottle',
  aquarium: 'how much water an aquarium holds',
  melon: 'how heavy a watermelon is',
  potatoes: 'how heavy a sack of potatoes is',
  suitcase: 'how heavy a suitcase is',
}

// Ce cumpără copiii în problemele cu restul. Cheile sunt cele din PRICE_ITEM_IDS (shared.js).
export const ITEMS = {
  book: 'a book',
  ball: 'a ball',
  puzzle: 'a puzzle',
  kite: 'a kite',
  paints: 'a box of paints',
  toyCar: 'a toy car',
}
const longDate = (at) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(at)

// Intervalele din „Ce oră va fi peste…?”, după numărul de minute.
const LATER = { 15: 'a quarter of an hour', 30: 'half an hour', 60: 'an hour', 120: 'two hours' }

export const en = {
  // Interfață comună
  'ui.back': 'Back',
  'ui.soundOn': 'Sound on',
  'ui.soundOff': 'Sound off',
  'ui.comingSoon': 'Coming soon',
  'ui.parents': 'For parents',
  // Linkul care schimbă limba e scris în limba spre care duce.
  'ui.otherLanguage': 'Română',

  // Ecrane
  'screen.grade.title': 'Choose your grade',
  'screen.set.title': 'What shall we build?',
  'screen.topic.title': 'What shall we practise today?',
  'screen.topic.soon': 'Coming next',
  'screen.topic.allBrick': 'All',
  'screen.continue.hello': 'Hi, {name}!',
  'screen.continue.topic': 'Practising: {topic}',
  'screen.continue.cta': 'Continue',
  'screen.continue.changeTopic': 'Change topic',
  'screen.continue.changeSet': 'Change set',
  'screen.continue.houseDone': 'The house is finished!',
  'screen.continue.completed': (p) =>
    `You have finished it ${p.n === 1 ? 'once' : p.n === 2 ? 'twice' : `${p.n} times`}.`,
  'screen.continue.seeHouse': 'See the house',
  'screen.continue.rebuild': 'Build it again',
  'screen.continue.rebuildTitle': 'Build it again?',
  'screen.continue.rebuildText':
    'The house starts from scratch, with new surprises to win. Everything you have learnt stays saved.',
  'screen.continue.rebuildConfirm': 'Yes, again',
  'screen.continue.rebuildCancel': 'Not now',
  'screen.continue.restart': 'Start the house from scratch',
  'screen.continue.restartTitle': 'Start the house from scratch?',
  'screen.continue.restartText':
    'The pieces you placed, the surprises and the current series are cleared, and the house starts again from exercise 0. Everything you have learnt stays saved.',
  'screen.continue.restartConfirm': 'Yes, start again',

  // Ecranul de exerciții
  'exercise.exit': 'Leave the series',
  'exercise.check': 'Check',
  'exercise.hint': 'Show a hint',
  'exercise.hintTitle': 'Hint',
  'exercise.moreHint': 'Another hint',
  'exercise.retry': 'Try again',
  'exercise.next': 'Continue',
  'exercise.erase': 'Delete',
  'exercise.answerSlot': 'Your answer',
  // Căsuțele răspunsului: ordinul scris mic sub fiecare căsuță și textul pentru cititorul de ecran.
  'answer.place.unit': 'O',
  'answer.place.ten': 'T',
  'answer.place.hundred': 'H',
  'answer.place.thousand': 'Th',
  'answer.placeName.unit': 'ones',
  'answer.placeName.ten': 'tens',
  'answer.placeName.hundred': 'hundreds',
  'answer.placeName.thousand': 'thousands',
  'answer.box': '{place}: {digit}',
  'answer.empty': 'empty',
  'exercise.combo': '{n} in a row',
  'exercise.seriesProgress': 'Exercise {n} of {total} in this series',
  'exercise.praise.0': 'Well done!',
  'exercise.praise.1': 'Exactly!',
  'exercise.praise.2': 'Super!',
  'exercise.praise.3': 'Correct!',
  'exercise.wrong': 'Nearly! Try again.',
  'exercise.gained': (p) => `You earned ${countNoun(p.steps, { one: 'building step', many: 'building steps' })}.`,
  'exercise.gainedSoon': 'You earned new pieces for the house.',
  'exercise.firstTry': 'First try! ★',
  'exercise.exitTitle': 'Do you want to stop?',
  'exercise.exitText': 'The series stays saved. Next time you carry on right from here.',
  'exercise.exitConfirm': "I'll stop",
  'exercise.exitCancel': 'Keep practising',
  'body.place': (p) => countNoun(p.n, PLACE_NOUNS[p.which]),
  // Semnul împărțirii în calcule (components/ops.js).
  'op.divide': '÷',
  'body.clock': 'Clock with hands',
  'body.clockText': 'the clock shows {time}',
  'body.money': 'Money on the table',
  // Pe bancnotă sau monedă: numărul mare, iar dedesubt „leu”, „lei”, „ban” sau „bani”.
  'body.moneyUnit': (p) => money(p.value, p.type).split(' ').pop(),
  'body.moneyAmount': (p) => money(p.value, p.type),

  // Casa și cutia cu piese
  'build.progress': 'Step {step} of {total}',
  'tray.title': 'Piece box',
  'tray.empty': 'Solve an exercise to get pieces.',
  'tray.steps': (p) => `${countNoun(p.n, { one: 'step', many: 'steps' })} to build`,
  'tray.loading': 'New pieces to build',
  'tray.build': 'Build!',
  'tray.key': 'or press B',

  // ⑤ Surpriza de la finalul seriei
  'surprise.kicker': 'Series {n} done!',
  'surprise.unlocked': (p) => `You unlocked: ${SURPRISES[p.id].name}!`,
  'surprise.place': (p) => `Put ${SURPRISES[p.id].pronoun} in the house`,
  'surprise.continue': 'Continue',
  'surprise.stage': (p) => `${SURPRISES[p.id].name}, in 3D`,
  'surprise.nameQuestion': (p) => `What's ${SURPRISES[p.id].possessive} name?`,
  'surprise.namePlaceholder': 'Type a name',
  'surprise.movingIn': '{name} is moving in!',

  // ⑥ Rezumatul seriei (titlul depinde de cât a rezolvat din prima; mereu încurajator)
  'summary.title.perfect': 'Perfect!',
  'summary.title.great': "You're on a roll!",
  'summary.title.good': 'Really good!',
  'summary.title.done': 'You did it!',
  'summary.text': 'You finished series {n} of {total}.',
  'summary.steps': 'Steps built',
  'summary.exercises': 'Exercises solved',
  'summary.firstTry': 'First try',
  'summary.percent': '{n}%',
  'summary.time': 'Time',
  // Timpul în minute: „under 1 min”, „12 min”, „1 h 15 min”.
  'summary.minutes': (p) => {
    if (p.n < 1) return 'under 1 min'
    if (p.n < 60) return `${p.n} min`
    const hours = Math.floor(p.n / 60)
    const minutes = p.n % 60
    return minutes ? `${hours} h ${minutes} min` : `${hours} h`
  },
  'summary.again': 'One more series',
  'summary.done': 'Done for today',

  // ⑦ Casa terminată
  'houseDone.title': 'You built the {set}!',
  'houseDone.text': (p) =>
    `You solved ${countNoun(p.exercises, { one: 'exercise', many: 'exercises' })} and put every piece in its place.`,
  'houseDone.pieces': 'Pieces',
  'houseDone.exercises': 'Exercises',
  'houseDone.replay': 'See how you built it',
  'houseDone.done': 'Done',
  'houseDone.diploma': 'Your certificate',

  // Diploma (în engleza britanică, „certificate”)
  'diploma.title': 'Certificate',
  'diploma.tag': 'Builder certificate',
  'diploma.text': (p) =>
    `solved ${countNoun(p.exercises, { one: 'maths exercise', many: 'maths exercises' })} and put every piece in its place.`,
  'diploma.date': 'Date',
  'diploma.dateValue': (p) => longDate(p.at),
  'diploma.firstTry': 'First try',
  'diploma.pieces': 'Pieces',
  'diploma.exercises': 'Exercises',
  'diploma.stamp': 'BIG BRAIN',
  'diploma.photoAlt': '{set}, built by {name}',
  'diploma.print': 'Print',
  'diploma.printHint': 'In the print window you can also choose “Save as PDF”.',

  // Catalog: clase, seturi, subiecte
  'grade.1': 'Grade 1',
  'grade.2': 'Grade 2',
  'grade.3': 'Grade 3',
  'grade.4': 'Grade 4',
  'grade.2.subtitle': 'Numbers, sums up to 1000, time, money, measuring',
  'set.31153': 'Modern House',
  'set.castle': 'Castle',
  'set.rocket': 'Rocket',
  'set.bakery': 'Bakery',
  'set.progress': 'Exercise {done} of {total}',
  'set.done': 'Set finished!',
  'topic.example.g2.all': 'A little of everything: numbers, sums, time, money, measuring, calendar',
  'topic.example.g2.to100': '47 or 52?   ·   47 + 28   ·   63 − 17',
  'topic.example.g2.to1000': '347 has 3 hundreds, 4 tens, 7 ones   ·   345 + 497',
  'topic.example.g2.borrow': '623 − 145   ·   problems',
  'topic.example.g2.mul': '7 × 8   ·   ? × 4 = 20   ·   3 times as many',
  'topic.example.g2.div': '56 ÷ 8   ·   ? ÷ 4 = 5   ·   3 times fewer',
  'topic.example.g2.clock': 'What time is it?   ·   in half an hour',
  'topic.example.g2.money': 'How many lei? How many bani? What change?',
  'topic.example.g2.measure': 'cm, m, l, kg   ·   3 m = 300 cm',
  'topic.example.g2.calendar': 'What comes after Tuesday?   ·   1 year = 12 months',

  // Materii, domenii, capitole, skill-uri (pentru panoul părinților)
  'subject.math': 'Maths',
  'domain.math.g2.numbers': 'Numbers',
  'domain.math.g2.addSub': 'Adding and subtracting',
  'domain.math.g2.problems': 'Problems',
  'domain.math.g2.measures': 'Measures',
  'domain.math.g2.mulDiv': 'Multiplying and dividing',
  'chapter.g2.all': 'All topics',
  'chapter.g2.to100': 'Numbers and sums from 0 to 100',
  'chapter.g2.to1000': 'Numbers and sums from 100 to 1000',
  'chapter.g2.borrow': 'Subtracting with exchanging, missing numbers, problems',
  'chapter.g2.mul': 'Multiplication',
  'chapter.g2.div': 'Division',
  'chapter.g2.clock': 'Telling the time',
  'chapter.g2.money': 'Money',
  'chapter.g2.measure': 'Measuring',
  'chapter.g2.calendar': 'The calendar',
  'skill.math.g2.num100.form': 'Making numbers up to 100',
  'skill.math.g2.num100.digits': 'Tens and ones',
  'skill.math.g2.num100.compare': 'Comparing numbers up to 100',
  'skill.math.g2.num100.parity': 'Even and odd numbers up to 100',
  'skill.math.g2.num100.round': 'Rounding to the nearest ten',
  'skill.math.g2.num100.neighbors': 'One less and one more',
  'skill.math.g2.add100.noCarry': 'Adding up to 100, no exchanging',
  'skill.math.g2.add100.carry': 'Adding up to 100, with exchanging',
  'skill.math.g2.sub100.noBorrow': 'Subtracting up to 100, no exchanging',
  'skill.math.g2.sub100.borrow': 'Subtracting up to 100, with exchanging',
  'skill.math.g2.num1000.form': 'Making numbers up to 1000',
  'skill.math.g2.num1000.digits': 'Hundreds, tens and ones',
  'skill.math.g2.num1000.compare': 'Comparing numbers up to 1000',
  'skill.math.g2.num1000.order': 'Ordering numbers',
  'skill.math.g2.num1000.parity': 'Even and odd numbers up to 1000',
  'skill.math.g2.num1000.roundTens': 'Rounding to the nearest ten (up to 1000)',
  'skill.math.g2.num1000.roundHundreds': 'Rounding to the nearest hundred',
  'skill.math.g2.add1000.noCarry': 'Adding up to 1000, no exchanging',
  'skill.math.g2.add1000.carryUnits': 'Adding with exchanging in the ones',
  'skill.math.g2.add1000.carryTens': 'Adding with exchanging in the tens',
  'skill.math.g2.add1000.carryBoth': 'Adding with exchanging in the ones and tens',
  'skill.math.g2.sub1000.noBorrow': 'Subtracting up to 1000, no exchanging',
  'skill.math.g2.sub1000.borrowTens': 'Subtracting with exchanging from the tens',
  'skill.math.g2.sub1000.borrowHundreds': 'Subtracting with exchanging from the hundreds',
  'skill.math.g2.sub1000.borrowBoth': 'Subtracting with exchanging from the tens and hundreds',
  'skill.math.g2.missing': 'Finding the missing number',
  'skill.math.g2.problems.oneOp': 'One-step word problems',
  'skill.math.g2.mul.table': 'Times tables',
  'skill.math.g2.mul.missing': 'Missing factor',
  'skill.math.g2.mul.problems': 'Multiplication problems',
  'skill.math.g2.mul.timesMore': '“Times as many”',
  'skill.math.g2.div.table': 'Division facts',
  'skill.math.g2.div.missing': 'Missing number in a division',
  'skill.math.g2.div.problems': 'Division problems',
  'skill.math.g2.div.timesLess': '“Times fewer”',
  'skill.math.g2.clock.read': "Reading the clock (o'clock, half past, quarters)",
  'skill.math.g2.clock.later': 'What time will it be in…',
  'skill.math.g2.money.lei': 'Counting banknotes (lei)',
  'skill.math.g2.money.bani': 'Counting coins (bani)',
  'skill.math.g2.money.change': 'Change when shopping',
  'skill.math.g2.measure.unit': 'The right unit (cm, m, l, kg)',
  'skill.math.g2.measure.compute': 'Calculating with units',
  'skill.math.g2.measure.convert': 'Metres and centimetres',
  'skill.math.g2.calendar.days': 'Days of the week',
  'skill.math.g2.calendar.months': 'Months of the year',
  'skill.math.g2.calendar.units': 'Days, months, hours, minutes',

  // Etichete scurte pentru axele radarului din panoul părinților
  'chapter.g2.to100.short': 'Numbers and sums 0–100',
  'chapter.g2.to1000.short': 'Numbers and sums to 1000',
  'chapter.g2.borrow.short': 'Exchanging, problems',
  'chapter.g2.mul.short': 'Multiplying',
  'chapter.g2.div.short': 'Dividing',
  'chapter.g2.clock.short': 'Time',
  'chapter.g2.money.short': 'Money',
  'chapter.g2.measure.short': 'Measuring',
  'chapter.g2.calendar.short': 'Calendar',

  // Panoul părinților
  'parents.title': 'For parents',
  'parents.heading': "{name}'s progress",
  'parents.date': (p) => longDate(p.at),
  'parents.overall': 'right first time, across all exercises',
  'parents.overallEmpty': 'The score appears after the first 5 exercises.',
  'parents.percent': '{n}%',
  'parents.none': '—',
  'parents.card.solved': 'Exercises solved',
  'parents.card.firstTry': 'First try',
  'parents.card.time': 'Time spent',
  'parents.card.houses': 'Houses finished',
  'parents.domains.title': 'By area',
  'parents.radar.title': 'By chapter',
  'parents.radar.label': 'First-try score by chapter',
  'parents.radar.empty': 'The radar fills up after a few series.',
  'parents.timeline.title': 'Progress over time',
  'parents.timeline.text': 'The last 14 days: how many exercises were solved and how many right first time.',
  'parents.timeline.label': 'Exercises solved and first-try score over the last 14 days',
  'parents.timeline.empty': 'The history starts now: it appears after the first exercises.',
  'parents.timeline.solved': 'Exercises solved',
  'parents.timeline.firstTry': 'First try',
  'parents.timeline.day': 'Day',
  'parents.timeline.today': 'today',
  'parents.timeline.weekday': (p) => new Intl.DateTimeFormat('en-GB', { weekday: 'short' }).format(p.at),
  'parents.timeline.date': (p) =>
    new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).format(p.at),
  'parents.timeline.percent': '{n}% right first time',
  'parents.timeline.noPercent': 'The score appears from 5 exercises',
  'parents.timeline.none': 'No exercises',
  'parents.strong.title': 'Going well',
  'parents.weak.title': 'To practise',
  'parents.lists.empty': 'Appears after at least 5 exercises on a skill.',
  'parents.weak.none': 'Nothing to practise right now: every skill tried is going very well.',
  'parents.strong.none': 'No skill above 60% yet.',
  'parents.skills.title': 'All skills',
  'parents.level.new': 'New',
  'parents.level.few': 'Too few exercises',
  'parents.level.learning': 'Learning',
  'parents.level.good': 'Good',
  'parents.level.mastered': 'Mastered',
  'parents.solved': (p) => countNoun(p.n, { one: 'exercise', many: 'exercises' }),
  'parents.mistakes.show': (p) => `See ${countNoun(p.n, { one: 'mistake', many: 'mistakes' })}`,
  'parents.mistakes.title': 'Latest mistakes',
  'parents.mistakes.given': 'Answered: {answer}',
  'parents.mistakes.correct': 'Correct: {answer}',
  'parents.mistakes.date': (p) =>
    new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(p.at).replace('.', ''),
  'parents.reset': 'Reset statistics',
  'parents.resetTitle': 'Reset the statistics?',
  'parents.resetText':
    'The skill scores, saved mistakes and day-by-day history are cleared, and the panel starts from zero. The house, its pieces and the surprises stay.',
  'parents.resetConfirm': 'Yes, reset',
  'parents.resetCancel': 'Not now',

  // Cerințe
  'prompt.compute': 'Work it out',
  'prompt.missing': 'Which number is missing?',
  'prompt.compare': 'Which sign fits?',
  'prompt.formNumber': 'Which number is it?',
  'prompt.digitHundreds': 'How many hundreds are in {n}?',
  'prompt.digitTens': 'How many tens are in {n}?',
  'prompt.digitUnits': 'How many ones are in {n}?',
  'prompt.parity': 'Is {n} even or odd?',
  'prompt.roundTens': 'Round {n} to the nearest ten.',
  'prompt.roundHundreds': 'Round {n} to the nearest hundred.',
  'prompt.predecessor': 'Which number comes just before {n}?',
  'prompt.successor': 'Which number comes just after {n}?',
  'prompt.orderAsc': 'Which list goes from smallest to largest?',
  'prompt.orderDesc': 'Which list goes from largest to smallest?',
  'prompt.problem': 'Solve the problem',
  'prompt.clockRead': 'What time does the clock show?',
  'prompt.clockLater': (p) => `The clock shows ${p.time}. What time will it be in ${LATER[p.minutes]}?`,
  'prompt.moneyLei': 'How many lei are there in total?',
  'prompt.moneyBani': 'How many bani are there in total?',
  'prompt.measureUnit': (p) => `Which unit do we use to find out ${MEASURE_ITEMS[p.item]}?`,
  'prompt.measureToCm': 'How many centimetres is that?',
  'prompt.measureToM': 'How many metres is that?',
  'prompt.day.after': (p) => `Which day comes after ${DAYS[p.d]}?`,
  'prompt.day.before': (p) => `Which day comes before ${DAYS[p.d]}?`,
  'prompt.day.later': (p) => `Today is ${DAYS[p.d]}. What day will it be in ${p.n} days?`,
  'prompt.month.after': (p) => `Which month comes after ${MONTHS[p.m]}?`,
  'prompt.month.before': (p) => `Which month comes before ${MONTHS[p.m]}?`,
  'prompt.daysInWeek': 'How many days are there in a week?',
  'prompt.monthsInYear': 'How many months are there in a year?',
  'prompt.hoursInDay': 'How many hours are there in a day?',
  'prompt.minutesInHour': 'How many minutes are there in an hour?',
  'prompt.daysInWeeks': 'How many days are there in {n} weeks?',
  'prompt.monthsInYears': 'How many months are there in {n} years?',
  'prompt.weekAndDays': (p) => `How many days are there in a week and ${countNoun(p.n, { one: 'day', many: 'days' })}?`,

  // Variante de răspuns cu text
  'choice.even': 'even',
  'choice.odd': 'odd',
  'calendar.day': (p) => DAYS[p.d],
  'calendar.month': (p) => MONTHS[p.m],

  // Indicii: numere
  'hint.place.form3': (p) =>
    `${place(p.h, 'hundred')}, ${place(p.t, 'ten')} and ${place(p.u, 'unit')}: write the digits ${p.h}, ${p.t} and ${p.u} one after another.`,
  'hint.place.form2': (p) =>
    `${place(p.t, 'ten')} and ${place(p.u, 'unit')}: write the digits ${p.t} and ${p.u} one after another.`,
  'hint.place.digits3': (p) => `${p.n} has ${place(p.h, 'hundred')}, ${place(p.t, 'ten')} and ${place(p.u, 'unit')}.`,
  'hint.place.digits2': (p) => `${p.n} has ${place(p.t, 'ten')} and ${place(p.u, 'unit')}.`,
  'hint.compare.order3': 'Compare the hundreds first, then the tens, then the ones.',
  'hint.compare.order2': 'Compare the tens first, then the ones.',
  'hint.compare.signs': 'The sign “<” points to the smaller number.',
  'hint.parity.lastDigit': 'Look at the last digit: {u}.',
  'hint.parity.rule': 'Even numbers end in 0, 2, 4, 6 or 8.',
  'hint.round.between': '{n} is between {low} and {high}.',
  'hint.round.ruleTens': 'Look at the ones ({d}): if there are 5 or more, round up; otherwise, round down.',
  'hint.round.ruleHundreds': 'Look at the tens ({d}): if there are 5 or more, round up; otherwise, round down.',
  'hint.neighbor.predecessor': 'The number just before is one less: {n} − 1.',
  'hint.neighbor.successor': 'The number just after is one more: {n} + 1.',
  'hint.order.asc': 'Smallest to largest means each number is bigger than the one before.',
  'hint.order.desc': 'Largest to smallest means each number is smaller than the one before.',
  'hint.order.compare': 'Compare the numbers two at a time.',

  // Indicii: calcul mintal până la 100
  'hint.mental.addTens': 'Add the tens first: {a} + {b} = {r}.',
  'hint.mental.addUnits': 'Then the ones: {a} + {b} = {r}.',
  'hint.mental.addJoin': 'Finally: {a} + {b}.',
  'hint.mental.subTens': 'Take away the whole tens first: {a} − {b} = {r}.',
  'hint.mental.subUnits': 'Then take away the ones: {a} − {b}.',

  // Indicii: calcul în scris (pe coloane); „exchange” = „împrumut”
  'hint.written.units': 'Add the ones: {a} + {b} = {r}.',
  'hint.written.tens': 'Add the tens: {a} + {b} = {r}.',
  'hint.written.tensCarry': 'Add the tens and the 1 you carried: {a} + {b} + 1 = {r}.',
  'hint.written.hundreds': 'Add the hundreds: {a} + {b} = {r}.',
  'hint.written.hundredsCarry': 'Add the hundreds and the 1 you carried: {a} + {b} + 1 = {r}.',
  'hint.written.keep': 'Write {d} and carry 1.',
  'hint.writtenSub.units': 'Subtract the ones: {a} − {b} = {r}.',
  'hint.writtenSub.borrowUnits': 'In the ones, {a} is smaller than {b}, so exchange 1 ten: {a10} − {b} = {r}.',
  'hint.writtenSub.tens': 'Subtract the tens: {a} − {b} = {r}.',
  'hint.writtenSub.borrowTens': 'In the tens, {a} is smaller than {b}, so exchange 1 hundred: {a10} − {b} = {r}.',
  'hint.writtenSub.hundreds': 'Subtract the hundreds: {a} − {b} = {r}.',
  'hint.writtenSub.lentTens': 'You exchanged 1 ten, so the tens now have {r}.',
  'hint.writtenSub.lentHundreds': 'You exchanged 1 hundred, so the hundreds now have {r}.',

  // Indicii: numărul necunoscut
  'hint.missing.addend': 'To find the missing part of an addition, subtract: {sum} − {known}.',
  'hint.missing.minuend': 'To find the number you started with, add: {diff} + {sub}.',
  'hint.missing.subtrahend': 'To find the number taken away, subtract: {minuend} − {diff}.',

  // Probleme cu o operație
  'problem.gain': (p) =>
    `${p.name} has ${c(p.a, p.noun)} and gets ${p.b} more. How many ${many(p.noun)} does ${p.name} have now?`,
  'problem.twoShelves': (p) =>
    `There are ${c(p.a, p.noun)} on one shelf and ${c(p.b, p.noun)} on another. How many ${many(p.noun)} are there altogether?`,
  'problem.giveAway': (p) =>
    `${p.name} has ${c(p.a, p.noun)} and gives ${c(p.b, p.noun)} to a friend. How many ${many(p.noun)} does ${p.name} have left?`,
  'problem.more': (p) =>
    `${p.name} has ${c(p.a, p.noun)}. ${p.name2} has ${p.b} more. How many ${many(p.noun)} does ${p.name2} have?`,
  'problem.less': (p) =>
    `${p.name} has ${c(p.a, p.noun)}. ${p.name2} has ${p.b} fewer. How many ${many(p.noun)} does ${p.name2} have?`,
  'problem.difference': (p) =>
    `${p.name} has ${c(p.a, p.noun)} and ${p.name2} has ${c(p.b, p.noun)}. How many more ${many(p.noun)} does ${p.name} have than ${p.name2}?`,
  'hint.problem.add': 'You want the total, so add: {a} + {b}.',
  'hint.problem.sub': 'You want what is left, so subtract: {a} − {b}.',
  'hint.problem.more': '“{b} more” means you add: {a} + {b}.',
  'hint.problem.less': '“{b} fewer” means you subtract: {a} − {b}.',
  'hint.problem.difference': 'To find how many more, subtract: {a} − {b}.',
  'problem.mulGroups': (p) =>
    `${p.name} has ${p.a} boxes with ${p.b} ${many(p.noun)} in each. How many ${many(p.noun)} does ${p.name} have altogether?`,
  'problem.timesMore': (p) =>
    `${p.name} has ${c(p.a, p.noun)}. ${p.name2} has ${p.k} times as many. How many ${many(p.noun)} does ${p.name2} have?`,
  'problem.divShare': (p) =>
    `${c(p.p, p.noun)} are shared equally between ${p.k} children. How many ${many(p.noun)} does each child get?`.replace(/^./, (x) => x.toUpperCase()),
  'problem.timesLess': (p) =>
    `${p.name} has ${c(p.a, p.noun)}. ${p.name2} has ${p.k} times fewer. How many ${many(p.noun)} does ${p.name2} have?`,
  'problem.change': (p) =>
    `${p.name} buys ${ITEMS[p.item]} that costs ${money(p.price, 'bill')} and pays with a ${money(p.paid, 'bill')} note. How much change does ${p.name} get?`,

  // Indicii: ceasul
  'hint.clock.hands': 'The short hand shows the hour, the long hand shows the minutes.',
  'hint.clock.m0': "The long hand is on 12: it is exactly o'clock.",
  'hint.clock.m15': 'The long hand is on 3: a quarter of an hour has passed (15 minutes).',
  'hint.clock.m30': 'The long hand is on 6: half an hour has passed (30 minutes).',
  'hint.clock.m45': 'The long hand is on 9: three quarters of an hour have passed (45 minutes).',
  'hint.clock.between': 'The short hand is between {h} and {next}, so the hour is still {h}.',
  'hint.clock.later': (p) =>
    ({
      15: `A quarter of an hour is 15 minutes: add them to ${p.time}.`,
      30: `Half an hour is 30 minutes: add them to ${p.time}.`,
      60: 'In an hour, the minutes stay the same and the hour goes up by 1.',
      120: 'In two hours, the minutes stay the same and the hour goes up by 2.',
    })[p.minutes],
  'hint.clock.afterTwelve': "After 12 o'clock comes 1 o'clock again.",

  // Indicii: banii
  'hint.money.bigBill': 'Start with the biggest note, then add the others.',
  'hint.money.bigCoin': 'Start with the biggest coin, then add the others.',
  'hint.money.add': 'Add: {parts}.',
  'hint.money.change': 'Change is what you paid minus what it costs: {paid} − {price}.',

  // Indicii: măsurători
  'hint.measure.kinds': 'Length is measured in cm or m, liquids in litres (l) and weight in kilograms (kg).',
  'hint.measure.cm': 'Small things, about the size of your hand, are measured in centimetres (cm).',
  'hint.measure.m': 'Long lengths are measured in metres (m).',
  'hint.measure.l': 'How much liquid fits in a container is measured in litres (l).',
  'hint.measure.kg': 'How heavy something is, is measured in kilograms (kg).',
  'hint.measure.sameUnit': 'Calculate as usual; the answer has the same unit ({unit}).',
  'hint.measure.add': 'Add: {a} + {b}.',
  'hint.measure.sub': 'Subtract: {a} − {b}.',
  'hint.measure.meter': '1 m = 100 cm.',
  'hint.measure.meters': '{n} m = {sum} cm.',

  // Indicii: calendarul
  'hint.calendar.week': `The days of the week, in order: ${DAYS.join(', ')}.`,
  'hint.calendar.countDays': (p) => `Count ${p.n} days on, starting from ${DAYS[p.d]}.`,
  'hint.calendar.afterSunday': 'After Sunday, the week starts again with Monday.',
  'hint.calendar.beforeMonday': 'Before Monday comes Sunday, the last day of the week before.',
  'hint.calendar.months': `The months of the year, in order: ${MONTHS.join(', ')}.`,
  'hint.calendar.afterDecember': 'After December, the year starts again with January.',
  'hint.calendar.beforeJanuary': 'Before January comes December, from the year before.',
  'hint.calendar.weekDays': '1 week = 7 days.',
  'hint.calendar.yearMonths': '1 year = 12 months.',
  'hint.calendar.dayHours': '1 day = 24 hours.',
  'hint.calendar.hourMinutes': '1 hour = 60 minutes.',
  'hint.calendar.sum': 'Add: {sum}.',

  // Indicii: înmulțirea
  'hint.mul.zero': 'Any number multiplied by 0 is 0.',
  'hint.mul.one': 'Any number multiplied by 1 stays the same.',
  'hint.mul.repeat': '{a} × {b} means {a} lots of {b}: {sum}.',
  'hint.mul.split': '{a} × {b} = 5 × {b} + {rest} × {b} = {five} + {more}.',
  'hint.mul.countBy': 'Start at {k} and keep adding {k} until you reach {p}: how many times did you count?',
  'hint.mul.check': 'Check: the number you found times {k} should make {p}.',
  'hint.mul.groups': 'There are {a} equal groups of {b}, so multiply: {a} × {b}.',
  'hint.mul.timesMore': '“{k} times as many” means you multiply: {a} × {k}.',

  // Indicii: împărțirea
  'hint.div.zero': '0 divided by any number is 0.',
  'hint.div.one': 'Any number divided by 1 stays the same.',
  'hint.div.think': 'Think: what number times {b} makes {p}?',
  'hint.div.fact': '{b} × {q} = {p}.',
  'hint.div.dividend': 'To find the number being divided, multiply: {q} × {b}.',
  'hint.div.divisor': 'To find the number you divide by, divide: {p} ÷ {q}.',
  'hint.div.share': 'Share into {k} equal parts: {p} ÷ {k}.',
  'hint.div.timesLess': '“{k} times fewer” means you divide: {a} ÷ {k}.',
}
