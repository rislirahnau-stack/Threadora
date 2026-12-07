import { useEffect, useState } from 'react'

const LOOKS = [
  '/ai/design-a.jpg', '/ai/ethnic-a.jpg', '/ai/kurti-b.jpg', '/ai/kids-a.jpg',
  '/ai/ethnic-c.jpg', '/ai/new-c.jpg', '/ai/kurti-c.jpg', '/ai/ethnic-d.jpg',
]
const N = LOOKS.length
export const SPLASH_MS = 3200
const STEP_MS = 650
const STATUS = [
  [0, 'Opening your catalogue'],
  [35, 'Checking live stock'],
  [65, 'Syncing orders & payments'],
  [92, 'Almost ready'],
] as const

/** Loader: dresses rotate through the centre while progress fills underneath. */
export default function Splash() {
  const [front, setFront] = useState(0)
  const [pct, setPct] = useState(0)

  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const step = reduce ? undefined : window.setInterval(() => setFront(f => (f + 1) % N), STEP_MS)
    const start = performance.now()
    let raf = 0
    const tick = (t: number) => {
      const x = Math.min(1, (t - start) / (SPLASH_MS - 250))
      setPct(Math.round(100 * (1 - Math.pow(1 - x, 2.2)))) // ease-out
      if (x < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { clearInterval(step); cancelAnimationFrame(raf) }
  }, [])

  const status = [...STATUS].reverse().find(([p]) => pct >= p)![1]

  return (
    <div className="loader" role="status" aria-live="polite" aria-label={`Loading Threadora, ${pct}%`}>
      <div className="ld-stage" aria-hidden="true">
        {LOOKS.map((src, i) => {
          let d = (i - front + N) % N
          if (d > N / 2) d -= N // -3..4 → relative position
          const cls = d === 0 ? 'c' : d === 1 ? 'r1' : d === -1 ? 'l1' : d === 2 ? 'r2' : d === -2 ? 'l2' : d > 0 ? 'rh' : 'lh'
          return <img key={src} src={src} alt="" className={`ld-look ${cls}`} />
        })}
        <div className="ld-floor" />
      </div>

      <div className="logo xl ld-logo">Threadora<span className="dot">.</span></div>

      <div className="ld-progress">
        <div className="ld-row">
          <span className="ld-status" key={status}>{status}…</span>
          <span className="ld-pct">{pct}%</span>
        </div>
        <div className="ld-bar"><span style={{ width: `${pct}%` }} /></div>
      </div>
    </div>
  )
}
