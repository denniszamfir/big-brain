// Toate textele din interfață, în română.
// Un mesaj e fie text cu {parametri}, fie o funcție (când e nevoie de gramatică).

// „1 măr”, „15 mere”, „47 de mere”, „101 mere”, „120 de mere”.
// Regula: după 20 și peste, „de” apare înaintea substantivului, cu excepția numerelor
// ale căror ultime două cifre sunt între 01 și 19.
export function countNoun(n, noun) {
  if (n === 1) return `1 ${noun.one}`
  const lastTwo = n % 100
  const needsDe = n >= 20 && (lastTwo === 0 || lastTwo >= 20)
  return `${n} ${needsDe ? 'de ' : ''}${noun.many}`
}

// Surprizele setului: numele afișat, pronumele din „Pune-o / Pune-l în casă” și din
// „Cum o / îl cheamă?”.
const SURPRISES = {
  woman: { name: 'Femeia', pronoun: 'o', ask: 'o' },
  parrot: { name: 'Papagalul', pronoun: 'l', ask: 'îl' },
  man: { name: 'Bărbatul', pronoun: 'l', ask: 'îl' },
}

// Doar substantive cu plural la care „câte” e corect (neutre și feminine).
// Cheile sunt cele din NOUN_IDS (shared.js).
export const NOUNS = {
  apple: { one: 'măr', many: 'mere' },
  brick: { one: 'cărămidă', many: 'cărămizi' },
  pencil: { one: 'creion', many: 'creioane' },
  book: { one: 'carte', many: 'cărți' },
  flower: { one: 'floare', many: 'flori' },
  candy: { one: 'bomboană', many: 'bomboane' },
  sticker: { one: 'abțibild', many: 'abțibilduri' },
  piece: { one: 'piesă', many: 'piese' },
}

// Ordinele: „1 sută”, „3 sute”, „1 zece”, „0 zeci”, „1 unitate”.
export const PLACE_NOUNS = {
  hundred: { one: 'sută', many: 'sute' },
  ten: { one: 'zece', many: 'zeci' },
  unit: { one: 'unitate', many: 'unități' },
}
const place = (n, which) => countNoun(n, PLACE_NOUNS[which])

const c = (n, noun) => countNoun(n, NOUNS[noun])
const many = (noun) => NOUNS[noun].many

// Banii: „1 leu”, „5 lei”, „20 de lei”; „1 ban”, „50 de bani”.
const LEI = { one: 'leu', many: 'lei' }
const BANI = { one: 'ban', many: 'bani' }
const money = (value, type) => countNoun(value, type === 'bill' ? LEI : BANI)

// Zilele săptămânii (luni = 0) și lunile anului (ianuarie = 0), pentru exercițiile cu calendarul.
const DAYS = ['luni', 'marți', 'miercuri', 'joi', 'vineri', 'sâmbătă', 'duminică']
const MONTHS = [
  'ianuarie',
  'februarie',
  'martie',
  'aprilie',
  'mai',
  'iunie',
  'iulie',
  'august',
  'septembrie',
  'octombrie',
  'noiembrie',
  'decembrie',
]

// „Ce unitate de măsură folosim ca să aflăm …?” Cheile sunt cele din MEASURE_ITEM_IDS (shared.js).
export const MEASURE_ITEMS = {
  pencil: 'cât de lung e un creion',
  book: 'cât de lată e o carte',
  eraser: 'cât de lungă e o radieră',
  street: 'cât de lungă e o stradă',
  pool: 'cât de lungă e o piscină',
  yard: 'cât de lungă e curtea școlii',
  bucket: 'câtă apă încape într-o găleată',
  bottle: 'cât suc e într-o sticlă mare',
  aquarium: 'câtă apă încape într-un acvariu',
  melon: 'cât cântărește un pepene',
  potatoes: 'cât cântărește un sac de cartofi',
  suitcase: 'cât cântărește o valiză',
}

// Ce cumpără copiii în problemele cu restul. Cheile sunt cele din PRICE_ITEM_IDS (shared.js).
export const ITEMS = {
  book: 'o carte',
  ball: 'o minge',
  puzzle: 'un puzzle',
  kite: 'un zmeu',
  paints: 'o cutie de acuarele',
  toyCar: 'o mașinuță',
}

// Intervalele din „Ce oră va fi peste…?”, după numărul de minute.
const LATER = { 15: 'un sfert de oră', 30: 'o jumătate de oră', 60: 'o oră', 120: 'două ore' }

export const ro = {
  // Interfață comună
  'ui.back': 'Înapoi',
  'ui.soundOn': 'Sunet pornit',
  'ui.soundOff': 'Sunet oprit',
  'ui.comingSoon': 'În curând',
  'ui.parents': 'Pentru părinți',
  // Linkul care schimbă limba e scris în limba spre care duce.
  'ui.otherLanguage': 'English',

  // Ecrane
  'screen.grade.title': 'Alege clasa',
  'screen.set.title': 'Ce construim?',
  'screen.topic.title': 'Ce exersăm azi?',
  'screen.topic.soon': 'Urmează',
  'screen.topic.allBrick': 'Tot',
  'screen.continue.hello': 'Bună, {name}!',
  'screen.continue.topic': 'Exersăm: {topic}',
  'screen.continue.cta': 'Continuă',
  'screen.continue.changeTopic': 'Schimbă subiectul',
  'screen.continue.changeSet': 'Schimbă setul',
  'screen.continue.houseDone': 'Casa e gata!',
  'screen.continue.completed': (p) => `Ai terminat-o de ${countNoun(p.n, { one: 'dată', many: 'ori' })}.`,
  'screen.continue.seeHouse': 'Vezi casa',
  'screen.continue.rebuild': 'Construiește-o din nou',
  'screen.continue.rebuildTitle': 'O construiești din nou?',
  'screen.continue.rebuildText': 'Casa pornește de la zero, cu surprize noi de câștigat. Tot ce ai învățat rămâne salvat.',
  'screen.continue.rebuildConfirm': 'Da, din nou',
  'screen.continue.rebuildCancel': 'Nu acum',
  'screen.continue.restart': 'Începe casa de la zero',
  'screen.continue.restartTitle': 'Începi casa de la zero?',
  'screen.continue.restartText':
    'Piesele puse, surprizele și seria de acum se șterg, iar casa pornește de la exercițiul 0. Tot ce ai învățat rămâne salvat.',
  'screen.continue.restartConfirm': 'Da, de la zero',

  // Ecranul de exerciții
  'exercise.exit': 'Ieși din serie',
  'exercise.check': 'Verifică',
  'exercise.hint': 'Arată un indiciu',
  'exercise.hintTitle': 'Indiciu',
  'exercise.moreHint': 'Încă un indiciu',
  'exercise.retry': 'Încearcă din nou',
  'exercise.next': 'Continuă',
  'exercise.erase': 'Șterge',
  'exercise.answerSlot': 'Răspunsul tău',
  // Căsuțele răspunsului: ordinul scris mic sub fiecare căsuță și textul pentru cititorul de ecran.
  'answer.place.unit': 'U',
  'answer.place.ten': 'Z',
  'answer.place.hundred': 'S',
  'answer.place.thousand': 'M',
  'answer.placeName.unit': 'unități',
  'answer.placeName.ten': 'zeci',
  'answer.placeName.hundred': 'sute',
  'answer.placeName.thousand': 'mii',
  'answer.box': '{place}: {digit}',
  'answer.empty': 'gol',
  'exercise.combo': '{n} la rând',
  'exercise.seriesProgress': 'Exercițiul {n} din {total} din serie',
  'exercise.praise.0': 'Bravo!',
  'exercise.praise.1': 'Exact!',
  'exercise.praise.2': 'Super!',
  'exercise.praise.3': 'Corect!',
  'exercise.wrong': 'Aproape! Mai încearcă.',
  'exercise.gained': (p) => `Ai câștigat ${countNoun(p.steps, { one: 'pas', many: 'pași' })} de construcție.`,
  'exercise.gainedSoon': 'Ai câștigat piese noi pentru casă.',
  'exercise.firstTry': 'Din prima! ★',
  'exercise.exitTitle': 'Vrei să te oprești?',
  'exercise.exitText': 'Seria rămâne salvată. Data viitoare continui exact de aici.',
  'exercise.exitConfirm': 'Mă opresc',
  'exercise.exitCancel': 'Mai exersez',
  'body.place': (p) => countNoun(p.n, PLACE_NOUNS[p.which]),
  // Semnul împărțirii în calcule (components/ops.js).
  'op.divide': ':',
  'body.clock': 'Ceas cu ace',
  'body.clockText': 'ceasul arată {time}',
  'body.money': 'Banii de pe masă',
  // Pe bancnotă sau monedă: numărul mare, iar dedesubt „leu”, „lei”, „ban” sau „bani”.
  'body.moneyUnit': (p) => money(p.value, p.type).split(' ').pop(),
  'body.moneyAmount': (p) => money(p.value, p.type),

  // Casa și cutia cu piese
  'build.progress': 'Pasul {step} din {total}',
  'tray.title': 'Cutia cu piese',
  'tray.empty': 'Rezolvă un exercițiu și primești piese.',
  'tray.steps': (p) => `${countNoun(p.n, { one: 'pas', many: 'pași' })} de construit`,
  'tray.loading': 'Piese noi de construit',
  'tray.build': 'Construiește!',
  'tray.key': 'sau apasă B',

  // ⑤ Surpriza de la finalul seriei
  'surprise.kicker': 'Seria {n} e gata!',
  'surprise.unlocked': (p) => `Ai deblocat: ${SURPRISES[p.id].name}!`,
  // „Pune-o” pentru femeie, „Pune-l” pentru papagal și bărbat.
  'surprise.place': (p) => `Pune-${SURPRISES[p.id].pronoun} în casă`,
  'surprise.continue': 'Continuă',
  'surprise.stage': (p) => `${SURPRISES[p.id].name}, în 3D`,
  'surprise.nameQuestion': (p) => `Cum ${SURPRISES[p.id].ask} cheamă?`,
  'surprise.namePlaceholder': 'Scrie un nume',
  'surprise.movingIn': '{name} se mută în casă!',

  // ⑥ Rezumatul seriei (titlul depinde de cât a rezolvat din prima; mereu încurajator)
  'summary.title.perfect': 'Perfect!',
  'summary.title.great': 'Ești în formă!',
  'summary.title.good': 'Foarte bine!',
  'summary.title.done': 'Ai reușit!',
  'summary.text': 'Ai terminat seria {n} din {total}.',
  'summary.steps': 'Pași construiți',
  'summary.exercises': 'Exerciții rezolvate',
  'summary.firstTry': 'Din prima',
  'summary.percent': '{n}%',
  'summary.time': 'Timp',
  // Timpul în minute: „sub 1 min”, „12 min”, „1 h 15 min” (un set întreg poate trece de o oră).
  'summary.minutes': (p) => {
    if (p.n < 1) return 'sub 1 min'
    if (p.n < 60) return `${p.n} min`
    const hours = Math.floor(p.n / 60)
    const minutes = p.n % 60
    return minutes ? `${hours} h ${minutes} min` : `${hours} h`
  },
  'summary.again': 'Încă o serie',
  'summary.done': 'Gata pe azi',

  // ⑦ Casa terminată (cardurile „Din prima” și „Timp” folosesc textele rezumatului)
  'houseDone.title': 'Ai construit {set}!',
  'houseDone.text': (p) =>
    `Ai rezolvat ${countNoun(p.exercises, { one: 'exercițiu', many: 'exerciții' })} și ai pus fiecare piesă la locul ei.`,
  'houseDone.pieces': 'Piese',
  'houseDone.exercises': 'Exerciții',
  'houseDone.replay': 'Vezi cum ai construit-o',
  'houseDone.done': 'Gata',
  'houseDone.diploma': 'Diploma ta',

  // Diploma (după casa terminată)
  'diploma.title': 'Diploma',
  'diploma.tag': 'Diplomă de constructor',
  'diploma.text': (p) =>
    `a rezolvat ${countNoun(p.exercises, { one: 'exercițiu', many: 'exerciții' })} de matematică și a pus fiecare piesă la locul ei.`,
  'diploma.date': 'Data',
  'diploma.dateValue': (p) =>
    new Intl.DateTimeFormat('ro-RO', { day: 'numeric', month: 'long', year: 'numeric' }).format(p.at),
  'diploma.firstTry': 'Din prima',
  'diploma.pieces': 'Piese',
  'diploma.exercises': 'Exerciții',
  'diploma.stamp': 'BIG BRAIN',
  'diploma.photoAlt': '{set}, construcția lui {name}',
  'diploma.print': 'Printează',
  'diploma.printHint': 'Din fereastra de print poți alege și „Salvează ca PDF”.',

  // Catalog: clase, seturi, subiecte
  'grade.1': 'Clasa I',
  'grade.2': 'Clasa a II-a',
  'grade.3': 'Clasa a III-a',
  'grade.4': 'Clasa a IV-a',
  'grade.2.subtitle': 'Numere, calcule până la 1000, ceas, bani, măsurători',
  'set.31153': 'Casa modernă',
  'set.castle': 'Castelul',
  'set.rocket': 'Racheta',
  'set.bakery': 'Cofetăria',
  'set.progress': 'Exercițiul {done} din {total}',
  'set.done': 'Set terminat!',
  'topic.example.g2.all': 'Câte puțin din fiecare: numere, calcule, ceas, bani, măsurători, calendar',
  'topic.example.g2.to100': '47 sau 52?   ·   47 + 28   ·   63 − 17',
  'topic.example.g2.to1000': '347 are 3 sute, 4 zeci, 7 unități   ·   345 + 497',
  'topic.example.g2.borrow': '623 − 145   ·   probleme',
  'topic.example.g2.mul': '7 × 8   ·   ? × 4 = 20   ·   de 3 ori mai multe',
  'topic.example.g2.div': '56 : 8   ·   ? : 4 = 5   ·   de 3 ori mai puține',
  'topic.example.g2.clock': 'Cât e ceasul?   ·   peste o jumătate de oră',
  'topic.example.g2.money': 'Câți lei? Câți bani? Cât rest?',
  'topic.example.g2.measure': 'cm, m, l, kg   ·   3 m = 300 cm',
  'topic.example.g2.calendar': 'Ce zi vine după marți?   ·   1 an = 12 luni',

  // Materii, domenii, capitole, skill-uri (pentru panoul părinților)
  'subject.math': 'Matematică',
  'domain.math.g2.numbers': 'Numere',
  'domain.math.g2.addSub': 'Adunare și scădere',
  'domain.math.g2.problems': 'Probleme',
  'domain.math.g2.measures': 'Măsurări',
  'domain.math.g2.mulDiv': 'Înmulțire și împărțire',
  'chapter.g2.all': 'Toate subiectele',
  'chapter.g2.to100': 'Numerele și calculele de la 0 la 100',
  'chapter.g2.to1000': 'Numerele și calculele de la 100 la 1000',
  'chapter.g2.borrow': 'Scăderea cu împrumut, numărul necunoscut, probleme',
  'chapter.g2.mul': 'Înmulțirea',
  'chapter.g2.div': 'Împărțirea',
  'chapter.g2.clock': 'Ceasul',
  'chapter.g2.money': 'Banii',
  'chapter.g2.measure': 'Măsurători',
  'chapter.g2.calendar': 'Calendarul',
  'skill.math.g2.num100.form': 'Formarea numerelor până la 100',
  'skill.math.g2.num100.digits': 'Zeci și unități',
  'skill.math.g2.num100.compare': 'Compararea numerelor până la 100',
  'skill.math.g2.num100.parity': 'Numere pare și impare până la 100',
  'skill.math.g2.num100.round': 'Rotunjirea la zeci',
  'skill.math.g2.num100.neighbors': 'Predecesor și succesor',
  'skill.math.g2.add100.noCarry': 'Adunare până la 100, fără trecere',
  'skill.math.g2.add100.carry': 'Adunare până la 100, cu trecere',
  'skill.math.g2.sub100.noBorrow': 'Scădere până la 100, fără împrumut',
  'skill.math.g2.sub100.borrow': 'Scădere până la 100, cu împrumut',
  'skill.math.g2.num1000.form': 'Formarea numerelor până la 1000',
  'skill.math.g2.num1000.digits': 'Sute, zeci și unități',
  'skill.math.g2.num1000.compare': 'Compararea numerelor până la 1000',
  'skill.math.g2.num1000.order': 'Ordonarea numerelor',
  'skill.math.g2.num1000.parity': 'Numere pare și impare până la 1000',
  'skill.math.g2.num1000.roundTens': 'Rotunjirea la zeci (până la 1000)',
  'skill.math.g2.num1000.roundHundreds': 'Rotunjirea la sute',
  'skill.math.g2.add1000.noCarry': 'Adunare până la 1000, fără trecere',
  'skill.math.g2.add1000.carryUnits': 'Adunare cu trecere peste unități',
  'skill.math.g2.add1000.carryTens': 'Adunare cu trecere peste zeci',
  'skill.math.g2.add1000.carryBoth': 'Adunare cu trecere peste unități și zeci',
  'skill.math.g2.sub1000.noBorrow': 'Scădere până la 1000, fără împrumut',
  'skill.math.g2.sub1000.borrowTens': 'Scădere cu împrumut la zeci',
  'skill.math.g2.sub1000.borrowHundreds': 'Scădere cu împrumut la sute',
  'skill.math.g2.sub1000.borrowBoth': 'Scădere cu împrumut la zeci și sute',
  'skill.math.g2.missing': 'Aflarea numărului necunoscut',
  'skill.math.g2.problems.oneOp': 'Probleme cu o operație',
  'skill.math.g2.mul.table': 'Tabla înmulțirii',
  'skill.math.g2.mul.missing': 'Factorul necunoscut',
  'skill.math.g2.mul.problems': 'Probleme cu înmulțirea',
  'skill.math.g2.mul.timesMore': '„De n ori mai mult”',
  'skill.math.g2.div.table': 'Tabla împărțirii',
  'skill.math.g2.div.missing': 'Deîmpărțitul și împărțitorul necunoscut',
  'skill.math.g2.div.problems': 'Probleme cu împărțirea',
  'skill.math.g2.div.timesLess': '„De n ori mai puțin”',
  'skill.math.g2.clock.read': 'Citirea ceasului (ore fixe, jumătăți, sferturi)',
  'skill.math.g2.clock.later': 'Ce oră va fi peste…',
  'skill.math.g2.money.lei': 'Numărarea bancnotelor (lei)',
  'skill.math.g2.money.bani': 'Numărarea monedelor (bani)',
  'skill.math.g2.money.change': 'Restul la cumpărături',
  'skill.math.g2.measure.unit': 'Unitatea potrivită (cm, m, l, kg)',
  'skill.math.g2.measure.compute': 'Calcule cu unități de măsură',
  'skill.math.g2.measure.convert': 'Metri și centimetri',
  'skill.math.g2.calendar.days': 'Zilele săptămânii',
  'skill.math.g2.calendar.months': 'Lunile anului',
  'skill.math.g2.calendar.units': 'Zile, luni, ore, minute',

  // Etichete scurte pentru axele radarului din panoul părinților
  'chapter.g2.to100.short': 'Numere și calcule 0–100',
  'chapter.g2.to1000.short': 'Numere și calcule până la 1000',
  'chapter.g2.borrow.short': 'Împrumut și probleme',
  'chapter.g2.mul.short': 'Înmulțirea',
  'chapter.g2.div.short': 'Împărțirea',
  'chapter.g2.clock.short': 'Ceasul',
  'chapter.g2.money.short': 'Banii',
  'chapter.g2.measure.short': 'Măsurători',
  'chapter.g2.calendar.short': 'Calendarul',

  // Panoul părinților
  'parents.title': 'Pentru părinți',
  'parents.heading': 'Progresul lui {name}',
  'parents.date': (p) => new Intl.DateTimeFormat('ro-RO', { day: 'numeric', month: 'long', year: 'numeric' }).format(p.at),
  'parents.overall': 'din prima, la toate exercițiile',
  'parents.overallEmpty': 'Scorul apare după primele 5 exerciții.',
  'parents.percent': '{n}%',
  'parents.none': '—',
  'parents.card.solved': 'Exerciții rezolvate',
  'parents.card.firstTry': 'Din prima',
  'parents.card.time': 'Timp de lucru',
  'parents.card.houses': 'Case terminate',
  'parents.domains.title': 'Pe domenii',
  'parents.radar.title': 'Pe capitole',
  'parents.radar.label': 'Scorul din prima pe capitole',
  'parents.radar.empty': 'Radarul se umple după câteva serii.',
  'parents.timeline.title': 'Progres în timp',
  'parents.timeline.text': 'Ultimele 14 zile: câte exerciții a rezolvat și cât de multe din prima.',
  'parents.timeline.label': 'Exercițiile rezolvate și scorul din prima, în ultimele 14 zile',
  'parents.timeline.empty': 'Istoricul pornește de acum: apare după primele exerciții.',
  'parents.timeline.solved': 'Exerciții rezolvate',
  'parents.timeline.firstTry': 'Din prima',
  'parents.timeline.day': 'Ziua',
  'parents.timeline.today': 'azi',
  'parents.timeline.weekday': (p) =>
    new Intl.DateTimeFormat('ro-RO', { weekday: 'short' }).format(p.at).replace('.', ''),
  'parents.timeline.date': (p) =>
    new Intl.DateTimeFormat('ro-RO', { weekday: 'long', day: 'numeric', month: 'long' }).format(p.at),
  'parents.timeline.percent': '{n}% din prima',
  'parents.timeline.noPercent': 'Procentul apare de la 5 exerciții',
  'parents.timeline.none': 'Niciun exercițiu',
  'parents.strong.title': 'Merge bine',
  'parents.weak.title': 'De exersat',
  'parents.lists.empty': 'Apare după cel puțin 5 exerciții la un skill.',
  'parents.weak.none': 'Nimic de exersat acum: toate skill-urile încercate merg foarte bine.',
  'parents.strong.none': 'Încă niciun skill peste 60%.',
  'parents.skills.title': 'Toate skill-urile',
  'parents.level.new': 'Nou',
  'parents.level.few': 'Prea puține exerciții',
  'parents.level.learning': 'În lucru',
  'parents.level.good': 'Bine',
  'parents.level.mastered': 'Stăpânit',
  'parents.solved': (p) => countNoun(p.n, { one: 'exercițiu', many: 'exerciții' }),
  'parents.mistakes.show': (p) => `Vezi ${countNoun(p.n, { one: 'greșeală', many: 'greșeli' })}`,
  'parents.mistakes.title': 'Ultimele greșeli',
  'parents.mistakes.given': 'A răspuns: {answer}',
  'parents.mistakes.correct': 'Corect: {answer}',
  'parents.mistakes.date': (p) =>
    new Intl.DateTimeFormat('ro-RO', { day: 'numeric', month: 'short' }).format(p.at).replace('.', ''),
  'parents.reset': 'Resetează statisticile',
  'parents.resetTitle': 'Resetezi statisticile?',
  'parents.resetText':
    'Scorurile pe skill-uri, greșelile salvate și istoricul pe zile se șterg, iar panoul pornește de la zero. Casa, piesele și surprizele rămân.',
  'parents.resetConfirm': 'Da, resetează',
  'parents.resetCancel': 'Nu acum',

  // Cerințe
  'prompt.compute': 'Calculează',
  'prompt.missing': 'Ce număr lipsește?',
  'prompt.compare': 'Ce semn se potrivește?',
  'prompt.formNumber': 'Ce număr se formează?',
  'prompt.digitHundreds': 'Câte sute are numărul {n}?',
  'prompt.digitTens': 'Câte zeci are numărul {n}?',
  'prompt.digitUnits': 'Câte unități are numărul {n}?',
  'prompt.parity': 'Numărul {n} este par sau impar?',
  'prompt.roundTens': 'Rotunjește la zeci numărul {n}.',
  'prompt.roundHundreds': 'Rotunjește la sute numărul {n}.',
  'prompt.predecessor': 'Care este predecesorul numărului {n}?',
  'prompt.successor': 'Care este succesorul numărului {n}?',
  'prompt.orderAsc': 'Care șir este ordonat crescător?',
  'prompt.orderDesc': 'Care șir este ordonat descrescător?',
  'prompt.problem': 'Rezolvă problema',
  'prompt.clockRead': 'Ce oră arată ceasul?',
  'prompt.clockLater': (p) => `Ceasul arată ${p.time}. Ce oră va fi peste ${LATER[p.minutes]}?`,
  'prompt.moneyLei': 'Câți lei sunt în total?',
  'prompt.moneyBani': 'Câți bani sunt în total?',
  'prompt.measureUnit': (p) => `Ce unitate de măsură folosim ca să aflăm ${MEASURE_ITEMS[p.item]}?`,
  'prompt.measureToCm': 'Câți centimetri sunt?',
  'prompt.measureToM': 'Câți metri sunt?',
  'prompt.day.after': (p) => `Ce zi vine după ${DAYS[p.d]}?`,
  'prompt.day.before': (p) => `Ce zi este înainte de ${DAYS[p.d]}?`,
  'prompt.day.later': (p) => `Azi este ${DAYS[p.d]}. Ce zi va fi peste ${p.n} zile?`,
  'prompt.month.after': (p) => `Ce lună vine după ${MONTHS[p.m]}?`,
  'prompt.month.before': (p) => `Ce lună este înainte de ${MONTHS[p.m]}?`,
  'prompt.daysInWeek': 'Câte zile are o săptămână?',
  'prompt.monthsInYear': 'Câte luni are un an?',
  'prompt.hoursInDay': 'Câte ore are o zi?',
  'prompt.minutesInHour': 'Câte minute are o oră?',
  'prompt.daysInWeeks': 'Câte zile au {n} săptămâni?',
  'prompt.monthsInYears': 'Câte luni au {n} ani?',
  'prompt.weekAndDays': (p) => `Câte zile sunt într-o săptămână și ${countNoun(p.n, { one: 'zi', many: 'zile' })}?`,

  // Variante de răspuns cu text
  'choice.even': 'par',
  'choice.odd': 'impar',
  'calendar.day': (p) => DAYS[p.d],
  'calendar.month': (p) => MONTHS[p.m],

  // Indicii: numere
  'hint.place.form3': (p) =>
    `${place(p.h, 'hundred')}, ${place(p.t, 'ten')} și ${place(p.u, 'unit')}: cifrele ${p.h}, ${p.t} și ${p.u} se scriu una după alta.`,
  'hint.place.form2': (p) => `${place(p.t, 'ten')} și ${place(p.u, 'unit')}: cifrele ${p.t} și ${p.u} se scriu una după alta.`,
  'hint.place.digits3': (p) => `${p.n} are ${place(p.h, 'hundred')}, ${place(p.t, 'ten')} și ${place(p.u, 'unit')}.`,
  'hint.place.digits2': (p) => `${p.n} are ${place(p.t, 'ten')} și ${place(p.u, 'unit')}.`,
  'hint.compare.order3': 'Compară întâi sutele, apoi zecile, apoi unitățile.',
  'hint.compare.order2': 'Compară întâi zecile, apoi unitățile.',
  'hint.compare.signs': 'Semnul „<” arată spre numărul mai mic.',
  'hint.parity.lastDigit': 'Uită-te la ultima cifră: {u}.',
  'hint.parity.rule': 'Numerele pare se termină în 0, 2, 4, 6 sau 8.',
  'hint.round.between': '{n} este între {low} și {high}.',
  'hint.round.ruleTens': 'Uită-te la unități ({d}): dacă sunt 5 sau mai mult, rotunjești în sus; altfel, în jos.',
  'hint.round.ruleHundreds': 'Uită-te la zeci ({d}): dacă sunt 5 sau mai mult, rotunjești în sus; altfel, în jos.',
  'hint.neighbor.predecessor': 'Predecesorul vine imediat înainte: {n} − 1.',
  'hint.neighbor.successor': 'Succesorul vine imediat după: {n} + 1.',
  'hint.order.asc': 'Crescător înseamnă de la cel mai mic la cel mai mare.',
  'hint.order.desc': 'Descrescător înseamnă de la cel mai mare la cel mai mic.',
  'hint.order.compare': 'Compară numerele două câte două.',

  // Indicii: calcul mintal până la 100
  'hint.mental.addTens': 'Adună întâi zecile: {a} + {b} = {r}.',
  'hint.mental.addUnits': 'Apoi unitățile: {a} + {b} = {r}.',
  'hint.mental.addJoin': 'La final: {a} + {b}.',
  'hint.mental.subTens': 'Scade întâi zecile întregi: {a} − {b} = {r}.',
  'hint.mental.subUnits': 'Apoi scade unitățile: {a} − {b}.',

  // Indicii: calcul în scris (pe coloane)
  'hint.written.units': 'Adună unitățile: {a} + {b} = {r}.',
  'hint.written.tens': 'Adună zecile: {a} + {b} = {r}.',
  'hint.written.tensCarry': 'Adună zecile și 1 ținut minte: {a} + {b} + 1 = {r}.',
  'hint.written.hundreds': 'Adună sutele: {a} + {b} = {r}.',
  'hint.written.hundredsCarry': 'Adună sutele și 1 ținut minte: {a} + {b} + 1 = {r}.',
  'hint.written.keep': 'Scrii {d} și ții minte 1.',
  'hint.writtenSub.units': 'Scade unitățile: {a} − {b} = {r}.',
  'hint.writtenSub.borrowUnits': 'La unități, {a} e mai mic decât {b}, așa că împrumuți 1 zece: {a10} − {b} = {r}.',
  'hint.writtenSub.tens': 'Scade zecile: {a} − {b} = {r}.',
  'hint.writtenSub.borrowTens': 'La zeci, {a} e mai mic decât {b}, așa că împrumuți 1 sută: {a10} − {b} = {r}.',
  'hint.writtenSub.hundreds': 'Scade sutele: {a} − {b} = {r}.',
  'hint.writtenSub.lentTens': 'La zeci ai dat 1 împrumut, deci acolo a rămas {r}.',
  'hint.writtenSub.lentHundreds': 'La sute ai dat 1 împrumut, deci acolo a rămas {r}.',

  // Indicii: numărul necunoscut
  'hint.missing.addend': 'Termenul necunoscut se află prin scădere: {sum} − {known}.',
  'hint.missing.minuend': 'Descăzutul se află prin adunare: {diff} + {sub}.',
  'hint.missing.subtrahend': 'Scăzătorul se află prin scădere: {minuend} − {diff}.',

  // Probleme cu o operație
  'problem.gain': (p) => `${p.name} are ${c(p.a, p.noun)} și primește încă ${c(p.b, p.noun)}. Câte ${many(p.noun)} are acum?`,
  'problem.twoShelves': (p) => `Pe un raft sunt ${c(p.a, p.noun)}, iar pe altul ${c(p.b, p.noun)}. Câte ${many(p.noun)} sunt în total?`,
  'problem.giveAway': (p) => `${p.name} are ${c(p.a, p.noun)} și dă ${c(p.b, p.noun)} unui prieten. Câte ${many(p.noun)} i-au rămas?`,
  'problem.more': (p) => `${p.name} are ${c(p.a, p.noun)}. ${p.name2} are cu ${p.b} mai multe. Câte ${many(p.noun)} are ${p.name2}?`,
  'problem.less': (p) => `${p.name} are ${c(p.a, p.noun)}. ${p.name2} are cu ${p.b} mai puține. Câte ${many(p.noun)} are ${p.name2}?`,
  'problem.difference': (p) => `${p.name} are ${c(p.a, p.noun)}, iar ${p.name2} are ${c(p.b, p.noun)}. Cu câte ${many(p.noun)} are ${p.name} mai mult decât ${p.name2}?`,
  'hint.problem.add': 'Afli totalul, deci aduni: {a} + {b}.',
  'hint.problem.sub': 'Afli cât a rămas, deci scazi: {a} − {b}.',
  'hint.problem.more': '„Cu {b} mai multe” înseamnă că aduni: {a} + {b}.',
  'hint.problem.less': '„Cu {b} mai puține” înseamnă că scazi: {a} − {b}.',
  'hint.problem.difference': 'Ca să afli cu cât e mai mult, scazi: {a} − {b}.',
  'problem.mulGroups': (p) => `${p.name} are ${p.a} cutii cu câte ${p.b} ${many(p.noun)}. Câte ${many(p.noun)} are în total?`,
  'problem.timesMore': (p) =>
    `${p.name} are ${c(p.a, p.noun)}. ${p.name2} are de ${p.k} ori mai multe. Câte ${many(p.noun)} are ${p.name2}?`,
  'problem.divShare': (p) =>
    `${c(p.p, p.noun)} se împart în mod egal la ${p.k} copii. Câte ${many(p.noun)} primește fiecare copil?`.replace(/^./, (x) => x.toUpperCase()),
  'problem.timesLess': (p) =>
    `${p.name} are ${c(p.a, p.noun)}. ${p.name2} are de ${p.k} ori mai puține. Câte ${many(p.noun)} are ${p.name2}?`,
  'problem.change': (p) =>
    `${p.name} cumpără ${ITEMS[p.item]} care costă ${money(p.price, 'bill')} și plătește cu o bancnotă de ${money(p.paid, 'bill')}. Cât rest primește?`,

  // Indicii: ceasul
  'hint.clock.hands': 'Acul mic arată ora, acul mare arată minutele.',
  'hint.clock.m0': 'Acul mare e la 12: e ora fixă.',
  'hint.clock.m15': 'Acul mare e la 3: a trecut un sfert de oră (15 minute).',
  'hint.clock.m30': 'Acul mare e la 6: a trecut o jumătate de oră (30 de minute).',
  'hint.clock.m45': 'Acul mare e la 9: au trecut trei sferturi de oră (45 de minute).',
  'hint.clock.between': 'Acul mic e între {h} și {next}, deci ora e încă {h}.',
  'hint.clock.later': (p) =>
    ({
      15: `Un sfert de oră înseamnă 15 minute: adaugă-le la ${p.time}.`,
      30: `O jumătate de oră înseamnă 30 de minute: adaugă-le la ${p.time}.`,
      60: 'Peste o oră, minutele rămân la fel, iar ora crește cu 1.',
      120: 'Peste două ore, minutele rămân la fel, iar ora crește cu 2.',
    })[p.minutes],
  'hint.clock.afterTwelve': 'După ora 12 vine din nou ora 1.',

  // Indicii: banii
  'hint.money.bigBill': 'Începe cu bancnota cea mai mare, apoi adaugă-le pe celelalte.',
  'hint.money.bigCoin': 'Începe cu moneda cea mai mare, apoi adaugă-le pe celelalte.',
  'hint.money.add': 'Adună: {parts}.',
  'hint.money.change': 'Restul înseamnă cât ai dat minus cât costă: {paid} − {price}.',

  // Indicii: măsurători
  'hint.measure.kinds': 'Lungimea se măsoară în cm sau m, lichidele în litri (l), iar greutatea în kilograme (kg).',
  'hint.measure.cm': 'Lucrurile mici, cam cât palma, le măsurăm în centimetri (cm).',
  'hint.measure.m': 'Lungimile mari le măsurăm în metri (m).',
  'hint.measure.l': 'Cât lichid încape într-un vas măsurăm în litri (l).',
  'hint.measure.kg': 'Cât de greu e un lucru măsurăm în kilograme (kg).',
  'hint.measure.sameUnit': 'Calculezi ca de obicei, iar rezultatul are aceeași unitate ({unit}).',
  'hint.measure.add': 'Adună: {a} + {b}.',
  'hint.measure.sub': 'Scade: {a} − {b}.',
  'hint.measure.meter': '1 m = 100 cm.',
  'hint.measure.meters': '{n} m = {sum} cm.',

  // Indicii: calendarul
  'hint.calendar.week': `Zilele săptămânii, în ordine: ${DAYS.join(', ')}.`,
  'hint.calendar.countDays': (p) => `Numără ${p.n} zile mai departe, pornind de la ${DAYS[p.d]}.`,
  'hint.calendar.afterSunday': 'După duminică, săptămâna începe din nou cu luni.',
  'hint.calendar.beforeMonday': 'Înainte de luni e duminică, ultima zi din săptămâna de dinainte.',
  'hint.calendar.months': `Lunile anului, în ordine: ${MONTHS.join(', ')}.`,
  'hint.calendar.afterDecember': 'După decembrie, anul începe din nou cu ianuarie.',
  'hint.calendar.beforeJanuary': 'Înainte de ianuarie e decembrie, din anul de dinainte.',
  'hint.calendar.weekDays': '1 săptămână = 7 zile.',
  'hint.calendar.yearMonths': '1 an = 12 luni.',
  'hint.calendar.dayHours': '1 zi = 24 de ore.',
  'hint.calendar.hourMinutes': '1 oră = 60 de minute.',
  'hint.calendar.sum': 'Adună: {sum}.',

  // Indicii: înmulțirea
  'hint.mul.zero': 'Orice număr înmulțit cu 0 dă 0.',
  'hint.mul.one': 'Orice număr înmulțit cu 1 rămâne la fel.',
  'hint.mul.repeat': '{a} × {b} înseamnă {b} luat de {a} ori: {sum}.',
  'hint.mul.split': '{a} × {b} = 5 × {b} + {rest} × {b} = {five} + {more}.',
  'hint.mul.countBy': 'Numără din {k} în {k} până la {p}: de câte ori ai numărat?',
  'hint.mul.check': 'Verifică: numărul găsit înmulțit cu {k} trebuie să dea {p}.',
  'hint.mul.groups': 'Sunt {a} grupe egale de câte {b}, deci înmulțești: {a} × {b}.',
  'hint.mul.timesMore': '„De {k} ori mai multe” înseamnă că înmulțești: {a} × {k}.',

  // Indicii: împărțirea
  'hint.div.zero': '0 împărțit la orice număr dă 0.',
  'hint.div.one': 'Orice număr împărțit la 1 rămâne la fel.',
  'hint.div.think': 'Gândește-te: ce număr înmulțit cu {b} dă {p}?',
  'hint.div.fact': '{b} × {q} = {p}.',
  'hint.div.dividend': 'Deîmpărțitul se află prin înmulțire: {q} × {b}.',
  'hint.div.divisor': 'Împărțitorul se află prin împărțire: {p} : {q}.',
  'hint.div.share': 'Împarți în {k} părți egale: {p} : {k}.',
  'hint.div.timesLess': '„De {k} ori mai puține” înseamnă că împarți: {a} : {k}.',
}
