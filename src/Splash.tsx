import { useEffect, useState } from 'react'

export const SPLASH_MS = (new URLSearchParams(window.location.search).get('loader') || 'f') === 'f' ? 2500 : 3600
const IMGS = ['design-a', 'ethnic-a', 'kurti-b', 'new-c', 'ethnic-c', 'kids-a', 'kurti-c', 'ethnic-d', 'design-c'].map((n) => `/ai/${n}.jpg`)
const STATUS: [number, string][] = [[0, 'Opening your sales desk'], [40, 'Checking live stock'], [75, 'Syncing orders'], [96, 'Ready']]

type Variant = 'a' | 'b' | 'c' | 'd' | 'e' | 'f'
const variant = (): Variant => {
  const v = new URLSearchParams(window.location.search).get('loader')
  return v === 'a' || v === 'b' || v === 'c' || v === 'd' || v === 'e' ? v : 'f'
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

  if (v === 'f') {
    // Logo motion: a needle drops in, a golden thread sews through it into the mark, the wordmark slides out, circle wipe into the app
    return (
      <div className="ldf" role="status" aria-label="Loading Threadora">
        <div className="ldf-lockup" aria-hidden="true">
          <svg className="ldf-mark" viewBox="0 0 120 120">
            <g className="ldf-needle">
              <path d="M60 22c3.4 0 5 2.2 5 5.5v63L60 108l-5-17.5v-63c0-3.3 1.6-5.5 5-5.5z" fill="#fff" />
              <ellipse cx="60" cy="34" rx="2" ry="5.5" fill="#14402f" />
            </g>
            <path className="ldf-thread" pathLength={100}
              d="M22 46 C 14 40, 16 30, 26 31 C 40 33, 50 35, 60 34 S 88 31, 104 33 C 110 34, 112 40, 106 44" />
          </svg>
          <span className="ldf-word">Threadora<span className="dot">.</span></span>
        </div>
        <div className="ldf-wipe" />
      </div>
    )
  }

  if (v === 'e') {
    // Boutique: arch reveal of the hero illustration, golden thread as the progress bar
    const word = 'Threadora'
    return (
      <div className={`lde ${leaving ? 'out' : ''}`} role="status" aria-label={label}>
        <div className="lde-col">
          <div className="lde-hero" aria-hidden="true">
            <picture>
              <source srcSet="/splash/boutique.webp" type="image/webp" />
              <img src="/splash/boutique.jpg" alt="" />
            </picture>
            <span className="lde-sheen" />
          </div>
          <h1 className="lde-word" aria-hidden="true">
            {word.split('').map((ch, i) => <span key={i} style={{ animationDelay: `${0.9 + i * 0.045}s` }}>{ch}</span>)}
            <span className="dot" style={{ animationDelay: `${0.9 + word.length * 0.045 + 0.05}s` }}>.</span>
          </h1>
          <p className="lde-tag">Wholesale fashion · Sales desk</p>
          <div className="lde-thread" aria-hidden="true">
            <svg viewBox="0 0 300 16" preserveAspectRatio="none">
              <path d="M2 8 C 40 2, 70 14, 110 8 S 180 2, 220 8 S 280 14, 298 8" className="lde-guide" />
              <path d="M2 8 C 40 2, 70 14, 110 8 S 180 2, 220 8 S 280 14, 298 8" className="lde-sewn" pathLength={100} style={{ strokeDasharray: `${pct} 100` }} />
            </svg>
          </div>
          <div className="lde-row"><span>{statusFor(pct)}</span><b>{pct}%</b></div>
        </div>
      </div>
    )
  }

  if (v === 'd') {
    // Illustrated: the shop shutter rolls up, dresses slide onto the rack, the sign pops on
    const G = '#1F7A4D', D = '#14402F', O = '#DE8A19', Y = '#E3A80F', S = '#9DB8A8', F = '#D8E3DC'
    const dresses = [
      { x: 74, c: O, d: 'M-9 6h18l6 52h-30z' },
      { x: 100, c: G, d: 'M-11 4h22l5 40h-32z' },
      { x: 126, c: D, d: 'M-10 6h20l8 58h-36z' },
      { x: 152, c: S, d: 'M-9 6h18l7 36h-32z' },
      { x: 176, c: Y, d: 'M-8 6h16l5 46h-26z' },
    ]
    return (
      <div className={`ldd ${leaving ? 'out' : ''}`} role="status" aria-label={label}>
        <svg className="ldd-art" viewBox="0 0 240 182" aria-hidden="true">
          <defs><clipPath id="ldd-door"><rect x="46" y="78" width="148" height="88" /></clipPath></defs>
          <ellipse cx="120" cy="172" rx="104" ry="4" fill={F} className="ldd-shadow" />
          <g className="ldd-shop">
            <rect x="30" y="58" width="180" height="110" fill="#EEF1EF" />
            <rect x="46" y="78" width="148" height="88" fill="#fff" />
            <rect x="54" y="88" width="132" height="4" rx="2" fill={D} />
            <path d="M60 92l-4 74M180 92l4 74" stroke={D} strokeWidth="3" strokeLinecap="round" />
            {dresses.map((g, i) => (
              <g key={i} className="ldd-slide" style={{ animationDelay: `${0.85 + i * 0.18}s` }}>
                <g transform={`translate(${g.x} 90)`}>
                  <g className="ldd-swing" style={{ animationDelay: `${1.2 + i * 0.18}s` }}>
                    <path d="M0 0v6" stroke={D} strokeWidth="1.6" />
                    <path d={g.d} fill={g.c} />
                  </g>
                </g>
              </g>
            ))}
            <g clipPath="url(#ldd-door)">
              <g className="ldd-shutter">
                <rect x="46" y="78" width="148" height="88" fill={S} />
                {Array.from({ length: 11 }, (_, i) => <rect key={i} x="46" y={82 + i * 8} width="148" height="1.6" fill="#86a493" />)}
                <rect x="112" y="158" width="16" height="4" rx="2" fill={D} />
              </g>
            </g>
            <path d="M20 36h200l10 24H10z" fill={D} />
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <path key={i} d={`M${30 + i * 21} 36h10l-2 24h-10z`} fill="#fff" />)}
            <path d="M10 60c0 6 6 8 11 8s11-2 11-8c0 6 6 8 11 8s11-2 11-8c0 6 6 8 11 8s11-2 11-8c0 6 6 8 11 8s11-2 11-8c0 6 6 8 11 8s11-2 11-8c0 6 6 8 11 8s11-2 11-8c0 6 6 8 11 8s11-2 11-8c0 6 6 8 11 8s11-2 11-8c0 6 6 8 11 8s11-2 11-8c0 6 6 8 11 8s11-2 11-8z" fill={D} />
            <rect x="22" y="166" width="196" height="4" rx="2" fill={S} />
          </g>
          <g className="ldd-sign">
            <rect x="72" y="8" width="96" height="22" rx="11" fill={O} />
            <text x="120" y="23.5" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff" fontFamily="Manrope, sans-serif">Threadora.</text>
          </g>
          <g className="ldd-spark" fill={Y}>
            <path d="M58 14l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
            <path d="M184 20l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" />
          </g>
        </svg>
        <div className="ldd-meta">
          <div className="ldd-bar"><span style={{ width: `${pct}%` }} /></div>
          <div className="ldd-row"><span>{statusFor(pct)}</span><b>{pct}%</b></div>
        </div>
      </div>
    )
  }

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
