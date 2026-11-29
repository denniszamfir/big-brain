// Verifică răspunsul copilului.
// - răspuns numeric: textul de pe numpad/tastatură („075”, „ 75 ”) e comparat ca număr
// - variante: indexul variantei alese
export function checkAnswer(exercise, input) {
  const { answer } = exercise
  if (answer.kind === 'number') {
    const text = String(input ?? '').trim()
    if (!/^\d+$/.test(text)) return false
    return Number(text) === answer.value
  }
  if (answer.kind === 'choice') return input === answer.correct
  throw new Error(`Tip de răspuns necunoscut: ${answer.kind}`)
}
