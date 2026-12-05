// Fiecare skill din taxonomie → funcția care îi generează exerciții.
import * as addSub from './math/grade2/addSub.js'
import { calendarDays, calendarMonths, calendarUnits } from './math/grade2/calendar.js'
import { clockLater, clockRead } from './math/grade2/clock.js'
import { measureCompute, measureConvert, measureUnit } from './math/grade2/measures.js'
import { moneyBani, moneyChange, moneyLei } from './math/grade2/money.js'
import {
  divMissing,
  divProblem,
  divTable,
  divTimesLess,
  mulMissing,
  mulProblem,
  mulTable,
  mulTimesMore,
} from './math/grade2/mulDiv.js'
import * as numbers from './math/grade2/numbers.js'
import { problemOneOp } from './math/grade2/problems.js'

export const GENERATORS = {
  'math.g2.num100.form': numbers.form100,
  'math.g2.num100.digits': numbers.digits100,
  'math.g2.num100.compare': numbers.compare100,
  'math.g2.num100.parity': numbers.parity100,
  'math.g2.num100.round': numbers.round100,
  'math.g2.num100.neighbors': numbers.neighbors100,

  'math.g2.add100.noCarry': addSub.add100NoCarry,
  'math.g2.add100.carry': addSub.add100Carry,
  'math.g2.sub100.noBorrow': addSub.sub100NoBorrow,
  'math.g2.sub100.borrow': addSub.sub100Borrow,

  'math.g2.num1000.form': numbers.form1000,
  'math.g2.num1000.digits': numbers.digits1000,
  'math.g2.num1000.compare': numbers.compare1000,
  'math.g2.num1000.order': numbers.order1000,
  'math.g2.num1000.parity': numbers.parity1000,
  'math.g2.num1000.roundTens': numbers.roundTens1000,
  'math.g2.num1000.roundHundreds': numbers.roundHundreds1000,

  'math.g2.add1000.noCarry': addSub.add1000NoCarry,
  'math.g2.add1000.carryUnits': addSub.add1000CarryUnits,
  'math.g2.add1000.carryTens': addSub.add1000CarryTens,
  'math.g2.add1000.carryBoth': addSub.add1000CarryBoth,
  'math.g2.sub1000.noBorrow': addSub.sub1000NoBorrow,

  'math.g2.sub1000.borrowTens': addSub.sub1000BorrowTens,
  'math.g2.sub1000.borrowHundreds': addSub.sub1000BorrowHundreds,
  'math.g2.sub1000.borrowBoth': addSub.sub1000BorrowBoth,
  'math.g2.missing': addSub.missing,
  'math.g2.problems.oneOp': problemOneOp,

  'math.g2.mul.table': mulTable,
  'math.g2.mul.missing': mulMissing,
  'math.g2.mul.problems': mulProblem,
  'math.g2.mul.timesMore': mulTimesMore,

  'math.g2.div.table': divTable,
  'math.g2.div.missing': divMissing,
  'math.g2.div.problems': divProblem,
  'math.g2.div.timesLess': divTimesLess,

  'math.g2.clock.read': clockRead,
  'math.g2.clock.later': clockLater,

  'math.g2.money.lei': moneyLei,
  'math.g2.money.bani': moneyBani,
  'math.g2.money.change': moneyChange,

  'math.g2.measure.unit': measureUnit,
  'math.g2.measure.compute': measureCompute,
  'math.g2.measure.convert': measureConvert,

  'math.g2.calendar.days': calendarDays,
  'math.g2.calendar.months': calendarMonths,
  'math.g2.calendar.units': calendarUnits,
}

export function generate(skillId, rng) {
  const generator = GENERATORS[skillId]
  if (!generator) throw new Error(`Nu există generator pentru ${skillId}`)
  return generator(rng)
}
