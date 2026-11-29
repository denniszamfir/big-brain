// Un card de statistică din rezumatul seriei: eticheta colorată sus, cifra mare dedesubt.
// Cifra „numără” de la `from` până la `value` (count-up); instant cu prefers-reduced-motion.
import { useEffect, useState } from 'react'
import './StatCard.css'

const COUNT_MS = 1000

const reducedMotion = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

function useCountUp(target, from, delay) {
  const [value, setValue] = useState(() => (reducedMotion() ? target : from))
  useEffect(() => {
    if (reducedMotion()) return undefined
    let frame
    const start = performance.now() + delay
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / COUNT_MS))
      setValue(Math.round(from + (target - from) * (1 - Math.pow(1 - t, 3))))
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, from, delay])
  return value
}

// tone: 'accent' | 'success' | 'primary' (culoarea etichetei).
export default function StatCard({ label, value, format = String, from = 0, delay = 0, tone = 'primary' }) {
  const shown = useCountUp(value, from, delay)
  return (
    <div className={`stat-card stat-card--${tone}`} style={{ animationDelay: `${delay}ms` }}>
      <span className="stat-card__label">{label}</span>
      <span className="stat-card__value">{format(shown)}</span>
    </div>
  )
}
