import { useEffect, useState } from 'react'

const LOOKS = [
  { src: '/ai/design-a.jpg', name: 'Satin halter gown', tag: 'Gowns' },
  { src: '/ai/ethnic-a.jpg', name: 'Maroon anarkali', tag: 'Ethnic' },
  { src: '/ai/kurti-b.jpg', name: 'Blue print kurti', tag: 'Kurtis' },
  { src: '/ai/kids-a.jpg', name: 'Sunny party frock', tag: 'Kids' },
  { src: '/ai/ethnic-c.jpg', name: 'Kasavu flare gown', tag: 'Ethnic' },
  { src: '/ai/new-c.jpg', name: 'Midnight slip dress', tag: 'New in' },
  { src: '/ai/kurti-c.jpg', name: 'Mint block kurti', tag: 'Kurtis' },
  { src: '/ai/ethnic-d.jpg', name: 'Royal blue anarkali', tag: 'Ethnic' },
]
const N = LOOKS.length
export const SPLASH_MS = 3200
const STEP_MS = 560

/** Runway loader: looks line up in depth and walk to the front one by one. */
export default function Splash() {
  const [front, setFront] = useState(0)

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const t = window.setInterval(() => setFront(f => (f + 1) % N), STEP_MS)
    return () => clearInterval(t)
  }, [])

  const look = LOOKS[front]
  return (
    <div className="runway" role="status" aria-label="Loading Threadora">
      <header className="rw-top">
        <div className="logo">Threadora<span className="dot">.</span></div>
        <span className="rw-season">Collection · 2026</span>
      </header>

      <div className="rw-stage" aria-hidden="true">
        {LOOKS.map((l, i) => {
          const slot = (i - front + N) % N // 0 = front, 1..4 = queue, N-1 = just walked off
          return <img key={l.src} src={l.src} alt="" className={`rw-look s${slot >= 5 ? (slot === N - 1 ? 'x' : 'h') : slot}`} />
        })}
        <div className="rw-floor" />
      </div>

      <div className="rw-caption" key={front}>
        <span className="rw-chip">{look.tag}</span>
        <span className="rw-name">{look.name}</span>
      </div>

      <footer className="rw-foot">
        <div className="rw-look-no">
          <span>Look</span>
          <span className="rw-num" key={front}>{String(front + 1).padStart(2, '0')}</span>
        </div>
        <div className="rw-load">
          <p>Sell from one connected place</p>
          <div className="rw-bar"><span /></div>
        </div>
      </footer>
    </div>
  )
}
