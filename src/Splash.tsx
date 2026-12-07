import { useEffect, useState } from 'react'

export const SPLASH_MS = 3000
const IMGS = ['design-a', 'ethnic-a', 'kurti-b', 'new-c', 'ethnic-c', 'kids-a', 'kurti-c', 'ethnic-d', 'design-c'].map((n) => `/ai/${n}.jpg`)
const STATUS: [number, string][] = [[0, 'Opening your sales desk'], [40, 'Checking live stock'], [75, 'Syncing orders'], [96, 'Ready']]

type Variant = 'a' | 'b' | 'c'
const variant = (): Variant => {
  const v = new URLSearchParams(window.location.search).get('loader')
  return v === 'b' || v === 'c' ? v : 'a'
}

/** 0 → 100 over the splash, eased; plus a flag for the exit wipe. */
function useProgress() {
  const [pct, setPct] = useState(0)
  const [leaving, setLeaving] = useState(false)
  useEffect(() => {
    const start = performance.now()
    const run = SPLASH_MS - 600
    let raf = 0
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / run)
      setPct(Math.round((1 - Math.pow(1 - t, 2.4)) * 100))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    const out = window.setTimeout(() => setLeaving(true), SPLASH_MS - 480)
    return () => { cancelAnimationFrame(raf); clearTimeout(out) }
  }, [])
  return [pct, leaving] as const
}

const statusFor = (pct: number) => [...STATUS].reverse().find(([at]) => pct >= at)![1]
const pad = (n: number) => String(n).padStart(3, '0')

export default function Splash() {
  const [pct, leaving] = useProgress()
  const v = variant()
  const label = `Loading Threadora, ${pct}%`
  const imgIdx = Math.min(IMGS.length - 1, Math.floor(pct / (100 / IMGS.length)))

  if (v === 'b') {
    // Card stack: dress photos drop onto a pile, giant counter
    const shown = Math.min(IMGS.length, Math.ceil((pct / 100) * IMGS.length) || 1)
    return (
      <div className={`ldb ${leaving ? 'out' : ''}`} role="status" aria-label={label}>
        <div className="ldb-top"><span className="logo">Threadora<span className="dot">.</span></span><span>Wholesale · 2026</span></div>
        <div className="ldb-pile" aria-hidden="true">
          {IMGS.slice(0, shown).map((src, i) => (
            <img key={src} src={src} alt="" style={{ ['--r' as string]: `${((i * 37) % 17) - 8}deg`, ['--x' as string]: `${((i * 53) % 21) - 10}px`, zIndex: i }} />
          ))}
        </div>
        <div className="ldb-foot">
          <span className="ldb-status">{statusFor(pct)}</span>
          <span className="ldb-num">{pct}<sup>%</sup></span>
        </div>
      </div>
    )
  }

  if (v === 'c') {
    // Glass: moving brand gradient with a frosted card
    return (
      <div className={`ldc ${leaving ? 'out' : ''}`} role="status" aria-label={label}>
        <div className="ldc-blob b1" /><div className="ldc-blob b2" /><div className="ldc-blob b3" />
        <div className="ldc-card">
          <div className="ldc-photo" aria-hidden="true">
            {IMGS.map((src, i) => <img key={src} src={src} alt="" className={i === imgIdx ? 'on' : ''} />)}
          </div>
          <div className="logo">Threadora<span className="dot">.</span></div>
          <p>{statusFor(pct)}</p>
          <div className="ldc-bar"><span style={{ width: `${pct}%` }} /></div>
        </div>
      </div>
    )
  }

  // a: Editorial — photos show through giant type, big counter, curtain exit
  return (
    <div className={`lda ${leaving ? 'out' : ''}`} role="status" aria-label={label}>
      <div className="lda-line"><span style={{ width: `${pct}%` }} /></div>
      <div className="lda-top"><span>Wholesale sales desk</span><span>Collection 2026</span></div>
      <div className="lda-mid" aria-hidden="true">
        <div className="lda-photo">
          {IMGS.map((src, i) => <img key={src} src={src} alt="" className={i === imgIdx ? 'on' : i < imgIdx ? 'past' : ''} />)}
        </div>
        <h1 className="lda-word" style={{ ['--p' as string]: `${pct}%` }}>THREADORA</h1>
      </div>
      <div className="lda-foot">
        <span className="lda-num">{pad(pct)}</span>
        <span className="lda-status">{statusFor(pct)}</span>
      </div>
    </div>
  )
}
