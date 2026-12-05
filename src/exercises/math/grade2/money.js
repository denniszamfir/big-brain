// Banii: bancnote (lei) și monede (bani) desenate, de numărat, și probleme cu restul.
// Valorile sunt ale banilor românești; desenele sunt simple, făcute de noi (MoneyPile).
import { NAMES, PRICE_ITEM_IDS } from '../../../i18n/shared.js'
import { makeExercise, msg, numberAnswer } from '../../build.js'

export const BILLS = [1, 5, 10, 50]
export const COINS = [1, 5, 10, 50]
// Cu ce bancnotă se plătește în problemele cu rest.
export const PAY_BILLS = [10, 50, 100]

// 2–5 bucăți (bancnote sau monede), cu totalul cel mult 100, de la cea mai mare la cea mai mică.
function pile(rng, values) {
  const count = rng.int(2, 5)
  const picked = []
  let total = 0
  while (picked.length < count) {
    const fitting = values.filter((value) => total + value <= 100)
    if (fitting.length === 0) break // ex. 50 + 50: s-a ajuns la 100
    const value = rng.pick(fitting)
    picked.push(value)
    total += value
  }
  return picked.sort((a, b) => b - a)
}

function countExercise(rng, skillId, type, values, prompt) {
  const pieces = pile(rng, values)
  const total = pieces.reduce((sum, value) => sum + value, 0)
  return makeExercise(skillId, pieces.join('-'), {
    prompt: msg(prompt),
    body: { kind: 'money', items: pieces.map((value) => ({ type, value })) },
    answer: numberAnswer(total),
    hint: [
      msg(type === 'bill' ? 'hint.money.bigBill' : 'hint.money.bigCoin'),
      msg('hint.money.add', { parts: pieces.join(' + ') }),
    ],
  })
}

export const moneyLei = (rng) => countExercise(rng, 'math.g2.money.lei', 'bill', BILLS, 'prompt.moneyLei')
export const moneyBani = (rng) => countExercise(rng, 'math.g2.money.bani', 'coin', COINS, 'prompt.moneyBani')

export function moneyChange(rng) {
  const paid = rng.pick(PAY_BILLS)
  // Un preț care nu e prea mic față de bancnotă (cel puțin o cincime din ea) și lasă rest.
  const price = rng.int(Math.ceil(paid / 5), paid - 1)
  const item = rng.pick(PRICE_ITEM_IDS)
  const name = rng.pick(NAMES)
  return makeExercise('math.g2.money.change', `${paid}-${price}-${item}`, {
    prompt: msg('prompt.problem'),
    body: {
      kind: 'money',
      items: [{ type: 'bill', value: paid }],
      caption: msg('problem.change', { name, paid, price, item }),
    },
    answer: numberAnswer(paid - price),
    hint: [msg('hint.money.change', { paid, price })],
  })
}
