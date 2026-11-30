import { useEffect, useRef, useState } from 'react'

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** Dot-matrix digits that roll like a mechanical counter when the value changes. */
export function RollingNumber({ value, digits = 2, label }: { value: number; digits?: number; label?: string }) {
  const s = String(value).padStart(digits, '0')
  return (
    <span className="roll" role="img" aria-label={label ?? s}>
      {s.split('').map((d, i) => (
        <span key={i} className="col" aria-hidden="true">
          <span className="reel" style={{ transform: `translateY(-${Number(d) * 10}%)` }}>
            {'0123456789'.split('').map((n) => (
              <span key={n}>{n}</span>
            ))}
          </span>
        </span>
      ))}
    </span>
  )
}

/** Counts up from 0 to `to` once, when it first appears. */
export function CountUp({ to, ms = 700, delay = 0 }: { to: number; ms?: number; delay?: number }) {
  const [n, setN] = useState(() => (reducedMotion() ? to : 0))
  const raf = useRef(0)
  useEffect(() => {
    if (reducedMotion()) {
      setN(to)
      return
    }
    let start = 0
    const tick = (t: number) => {
      if (!start) start = t + delay
      const k = Math.min(1, Math.max(0, (t - start) / ms))
      setN(Math.round(to * (1 - (1 - k) ** 3)))
      if (k < 1) raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [to, ms, delay])
  return <>{n}</>
}
