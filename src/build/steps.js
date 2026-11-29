// De la exerciții rezolvate la pași de construcție.
// Pașii „obișnuiți” sunt cei ai pieselor care nu fac parte dintr-o surpriză
// (minifigurinele și papagalul se dau separat, la finalul seriilor).

// parts: [{ step, inSurprise }] → lista sortată a pașilor care au piese obișnuite.
export function regularSteps(parts) {
  const steps = new Set()
  for (const part of parts) if (!part.inSurprise) steps.add(part.step)
  return [...steps].sort((a, b) => a - b)
}

// Câți pași obișnuiți se văd după `solved` exerciții dintr-un set de `exercises`.
// Împărțire egală; ultimul exercițiu completează casa.
export function stepsForSolved(solved, totalSteps, exercises = 80) {
  if (solved <= 0) return 0
  if (solved >= exercises) return totalSteps
  return Math.min(totalSteps, Math.round((solved * totalSteps) / exercises))
}

// Pasul-limită din model până la care se văd piesele, după `visible` pași obișnuiți.
// -1 = nimic construit.
export function stepLimit(regular, visible) {
  if (visible <= 0) return -1
  return regular[Math.min(visible, regular.length) - 1]
}
