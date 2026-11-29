// Sunetele aplicației, generate în cod (Web Audio API), fără fișiere audio.
// Scurte și blânde (docs/design/design-system.md); oprite de butonul de sunet.

let context = null
let enabled = true

export function setSoundEnabled(on) {
  enabled = Boolean(on)
}

function audio() {
  if (!enabled) return null
  const AudioContextClass = globalThis.AudioContext ?? globalThis.webkitAudioContext
  if (!AudioContextClass) return null
  context ??= new AudioContextClass()
  if (context.state === 'suspended') context.resume()
  return context
}

// O notă cu atac rapid și stingere lină.
function tone(ctx, { freq, endFreq, start = 0, dur = 0.15, type = 'sine', gain = 0.18 }) {
  const t0 = ctx.currentTime + start
  const osc = ctx.createOscillator()
  const volume = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t0)
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t0 + dur)
  volume.gain.setValueAtTime(0.0001, t0)
  volume.gain.exponentialRampToValueAtTime(gain, t0 + 0.01)
  volume.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  osc.connect(volume).connect(ctx.destination)
  osc.start(t0)
  osc.stop(t0 + dur + 0.02)
}

// Click de cărămidă: un zgomot foarte scurt, filtrat, plus o bătaie joasă.
function brickClick(ctx, start) {
  const t0 = ctx.currentTime + start
  const length = Math.floor(ctx.sampleRate * 0.04)
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 3)
  const noise = ctx.createBufferSource()
  noise.buffer = buffer
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = 2400
  filter.Q.value = 1.2
  const volume = ctx.createGain()
  volume.gain.value = 0.45
  noise.connect(filter).connect(volume).connect(ctx.destination)
  noise.start(t0)
  tone(ctx, { freq: 180, endFreq: 90, start, dur: 0.06, gain: 0.22 })
}

// Sclipici: note sus, repezi, care urcă, cu o licărire la final. `at` = secunde de la acum.
function sparkleNotes(ctx, at) {
  ;[1318.5, 1568, 1975.5, 2637].forEach((freq, i) => tone(ctx, { freq, start: at + i * 0.07, dur: 0.22, gain: 0.08 }))
  tone(ctx, { freq: 3136, endFreq: 3520, start: at + 0.3, dur: 0.45, type: 'triangle', gain: 0.05 })
}

// Fanfară: do–mi–sol, apoi acordul cu do-ul de sus.
function fanfareNotes(ctx, at) {
  ;[523.25, 659.25, 783.99].forEach((freq, i) => tone(ctx, { freq, start: at + i * 0.12, dur: 0.16, type: 'triangle' }))
  ;[1046.5, 783.99, 659.25].forEach((freq, i) =>
    tone(ctx, { freq, start: at + 0.38, dur: 0.65, type: 'triangle', gain: i === 0 ? 0.16 : 0.07 }),
  )
}

// Nota pentru „N la rând”: urcă un semiton la fiecare răspuns, până la o octavă.
export const comboFrequency = (combo) => 523.25 * Math.pow(2, Math.min(Math.max(combo, 0), 12) / 12)

export const sounds = {
  correct() {
    const ctx = audio()
    if (!ctx) return
    tone(ctx, { freq: 784, dur: 0.12 })
    tone(ctx, { freq: 1046.5, start: 0.1, dur: 0.2 })
  },
  retry() {
    const ctx = audio()
    if (!ctx) return
    tone(ctx, { freq: 262, endFreq: 220, dur: 0.24, type: 'triangle', gain: 0.14 })
  },
  combo(combo) {
    const ctx = audio()
    if (!ctx) return
    tone(ctx, { freq: comboFrequency(combo), start: 0.24, dur: 0.16, type: 'triangle', gain: 0.12 })
  },
  // Sclipici pentru surpriză.
  sparkle() {
    const ctx = audio()
    if (ctx) sparkleNotes(ctx, 0)
  },
  // Fanfară scurtă de final de serie (~1 s).
  fanfare() {
    const ctx = audio()
    if (ctx) fanfareNotes(ctx, 0)
  },
  // Casa terminată: fanfara, apoi sclipiciul (~2 s).
  celebrate() {
    const ctx = audio()
    if (!ctx) return
    fanfareNotes(ctx, 0)
    sparkleNotes(ctx, 0.95)
  },
  // Câte un click pentru fiecare grup de piese (maxim 10), în cascadă, ca animația.
  build(steps) {
    const ctx = audio()
    if (!ctx) return
    const clicks = Math.min(Math.max(steps, 1), 10)
    for (let i = 0; i < clicks; i++) brickClick(ctx, i * 0.06)
  },
}
