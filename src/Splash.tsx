import { useEffect, useState } from 'react'

export const SPLASH_MS = 2800
const WORD = 'Threadora'
const STATUS: [number, string][] = [
  [0, 'Opening your sales desk'],
  [40, 'Checking live stock'],
  [75, 'Syncing orders & payments'],
  [96, 'Ready'],
]

/** Stitch loader: the logo writes itself while a thread is sewn underneath. */
export default function Splash() {
  const [pct, setPct] = useState(0)

  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const start = performance.now()
    const run = SPLASH_MS - 350
    let raf = 0
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / run)
      setPct(Math.round((reduce ? t : 1 - Math.pow(1 - t, 2.2)) * 100))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const status = [...STATUS].reverse().find(([at]) => pct >= at)![1]

  return (
    <div className="stitch" role="status" aria-label={`Loading Threadora, ${pct}%`}>
      <div className="st-center">
        <div className="st-mark" aria-hidden="true">
          <svg viewBox="0 0 48 48" width="48" height="48">
            <circle cx="24" cy="24" r="21" className="st-ring" />
            <circle cx="24" cy="24" r="21" className="st-ring-on" pathLength={100} style={{ strokeDashoffset: 100 - pct }} />
            <path d="M15 17h18M24 17v16" className="st-t" />
          </svg>
        </div>

        <h1 className="st-word" aria-hidden="true">
          {WORD.split('').map((ch, i) => (
            <span key={i} style={{ animationDelay: `${120 + i * 55}ms` }}>{ch}</span>
          ))}
          <span className="st-dot" style={{ animationDelay: `${120 + WORD.length * 55 + 80}ms` }}>.</span>
        </h1>
        <p className="st-tag">Wholesale sales desk</p>

        <div className="st-thread" aria-hidden="true">
          <svg viewBox="0 0 240 14" preserveAspectRatio="none">
            <line x1="2" y1="7" x2="238" y2="7" className="st-guide" />
            <line x1="2" y1="7" x2="238" y2="7" className="st-sewn" pathLength={100} style={{ strokeDasharray: `${pct} 100` }} />
          </svg>
          <span className="st-needle" style={{ left: `${pct}%` }} />
        </div>

        <div className="st-meta">
          <span className="st-status" key={status}>{status}</span>
          <span className="st-pct">{pct}%</span>
        </div>
      </div>
      <p className="st-foot">Orders · Stock · Payments · Catalogue</p>
    </div>
  )
}
