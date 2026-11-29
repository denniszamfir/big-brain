// Confetti din cărămizi mici, în culorile design system-ului. Doar CSS, cad o singură dată.
// Ascuns cu prefers-reduced-motion (vezi Confetti.css).
import { useMemo } from 'react'
import { createRng } from '../exercises/rng.js'
import './Confetti.css'

const COLORS = ['var(--primary)', 'var(--secondary)', 'var(--accent)', 'var(--success)', 'var(--retry)']

export default function Confetti({ count = 80, seed = 1 }) {
  // Cu seed, ca randarea să fie pură (aceleași cărămizi la fiecare randare).
  const pieces = useMemo(() => {
    const rng = createRng(seed)
    return Array.from({ length: count }, (_, i) => ({
      left: rng.next() * 100,
      delay: rng.next() * 0.9,
      duration: 2.6 + rng.next() * 1.8,
      drift: Math.round((rng.next() - 0.5) * 180),
      spin: Math.round((rng.next() - 0.5) * 900),
      color: COLORS[i % COLORS.length],
      wide: rng.next() < 0.5,
    }))
  }, [count, seed])

  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p, i) => (
        <span
          key={i}
          className={`confetti__piece ${p.wide ? 'confetti__piece--wide' : ''}`}
          style={{
            left: `${p.left}%`,
            background: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            '--drift': `${p.drift}px`,
            '--spin': `${p.spin}deg`,
          }}
        />
      ))}
    </div>
  )
}
