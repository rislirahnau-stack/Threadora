import type { CSSProperties, ReactNode } from 'react'
import './opening.css'
import PorterBar from './PorterBar'
import type { T } from './i18n'


/* ---------- tiny isometric helper (1 unit = 26px) ---------- */
const CX = 22.5, CY = 13, CZ = 26
const pt = (x: number, y: number, z = 0): [number, number] => [(x - y) * CX, (x + y) * CY - z * CZ]
const iso = (x: number, y: number, z = 0) => pt(x, y, z).map((n) => n.toFixed(1)).join(',')
const poly = (pts: [number, number, number?][]) => pts.map(([x, y, z]) => iso(x, y, z ?? 0)).join(' ')

type Box = { x: number; y: number; z?: number; w: number; d: number; h: number; top: string; left: string; right: string }
function IsoBox({ x, y, z = 0, w, d, h, top, left, right }: Box) {
  return (
    <>
      <polygon points={poly([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]])} fill={right} />
      <polygon points={poly([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]])} fill={left} />
      <polygon points={poly([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]])} fill={top} />
    </>
  )
}
const frontQuad = (y: number, x0: number, x1: number, z0: number, z1: number) => poly([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]])
const sideQuad = (x: number, y0: number, y1: number, z0: number, z1: number) => poly([[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]])

const C = {
  wallTop: '#ffffff', wallL: '#F7F3EE', wallR: '#E9E2D8', green: '#F2620F', deep: '#1F2C44', amber: '#F2620F', amberD: '#C2410C',
  gold: '#2E7D57', mint: '#E4D6C3', plum: '#4A6FA5',
}

function Pop({ delay, children, className = 'op-pop' }: { delay: number; children: ReactNode; className?: string }) {
  return <g className={className} style={{ animationDelay: `${delay}s` } as CSSProperties}>{children}</g>
}

type ShopT = { x: number; y: number; roof: string; roofD: string; stripe: string }
const SW = 2.4, SD = 2.2, SH = 1.5, SR = .8
const shopPeak = (s: ShopT) => pt(s.x + SW / 2, s.y + SD / 2, SH + SR)

function Shop({ x, y, roof, roofD, stripe, delay }: ShopT & { delay: number }) {
  const w = SW, d = SD, h = SH, r = SR, ym = y + d / 2
  return (
    <Pop delay={delay}>
      <IsoBox x={x} y={y} w={w} d={d} h={h} top={C.wallTop} left={C.wallL} right={C.wallR} />
      <polygon points={frontQuad(y + d, x + .3, x + .85, .65, 1.15)} fill="#DCE6F2" />
      <polygon points={frontQuad(y + d, x + 1.55, x + 2.1, .65, 1.15)} fill="#DCE6F2" />
      <polygon points={frontQuad(y + d, x + .98, x + 1.42, 0, .95)} fill={C.deep} />
      <polygon points={sideQuad(x + w, y + .6, y + 1.6, .65, 1.15)} fill="#DCE6F2" opacity=".8" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <polygon key={i} points={poly([[x + i * .4, y + d, 1.38], [x + (i + 1) * .4, y + d, 1.38], [x + (i + 1) * .4, y + d + .42, 1.15], [x + i * .4, y + d + .42, 1.15]])}
          fill={i % 2 ? '#fff' : stripe} />
      ))}
      <polygon points={poly([[x - .08, y - .08, h], [x + w + .08, y - .08, h], [x + w + .08, ym, h + r], [x - .08, ym, h + r]])} fill={roofD} />
      <polygon points={poly([[x + w, y, h], [x + w, y + d, h], [x + w, ym, h + r]])} fill={C.wallR} />
      <polygon points={poly([[x - .08, ym, h + r], [x + w + .08, ym, h + r], [x + w + .08, y + d + .1, h], [x - .08, y + d + .1, h]])} fill={roof} />
    </Pop>
  )
}

function Person({ x, y, shirt, delay, walk = [0, 0] }: { x: number; y: number; shirt: string; delay: number; walk?: [number, number] }) {
  const [px, py] = pt(x, y)
  const [wx, wy] = pt(walk[0], walk[1])
  const stroll = { '--sx': `${wx}px`, '--sy': `${wy}px`, animationDelay: `${delay + .5}s` } as CSSProperties
  return (
    <Pop delay={delay}>
      <g transform={`translate(${px} ${py})`}><g className="op-stroll" style={stroll}><g className="op-bob" style={{ animationDelay: `${delay + .4}s` }}>
        <ellipse cx="0" cy="0" rx="6" ry="2.6" fill="rgba(31,44,68,.14)" />
        <g transform="translate(-1.8 -10)"><rect className="op-leg" x="-1.4" y="0" width="2.7" height="10" rx="1.3" fill={C.deep} /></g>
        <g transform="translate(1.8 -10)"><rect className="op-leg b" x="-1.4" y="0" width="2.7" height="10" rx="1.3" fill={C.deep} /></g>
        <rect x="-4.5" y="-21" width="9" height="12" rx="3" fill={shirt} />
        <circle cx="0" cy="-25.5" r="4.1" fill="#d9a27c" />
        <path d="M-4.3 -26.5 a4.3 4.3 0 0 1 8.6 0z" fill="#2b2b2b" />
      </g></g></g>
    </Pop>
  )
}

function Tree({ x, y, delay }: { x: number; y: number; delay: number }) {
  const [px, py] = pt(x, y)
  return (
    <Pop delay={delay}>
      <g transform={`translate(${px} ${py})`}>
        <ellipse cx="0" cy="0" rx="9" ry="3.4" fill="rgba(31,44,68,.12)" />
        <g className="op-sway" style={{ animationDelay: `${-x * .4}s` }}>
          <rect x="-1.5" y="-14" width="3" height="14" rx="1.4" fill="#8a6a4a" />
          <ellipse cx="0" cy="-26" rx="9.5" ry="13" fill="#2f8f5f" />
          <path d="M0 -39 A9.5 13 0 0 1 0 -13 Z" fill={C.deep} opacity=".28" />
          <ellipse cx="-3.4" cy="-31" rx="3" ry="4.2" fill="#fff" opacity=".16" />
        </g>
      </g>
    </Pop>
  )
}

/** A thread spool standing on the hub roof */
function Spool({ x, y, z, color, delay }: { x: number; y: number; z: number; color: string; delay: number }) {
  const [px, py] = pt(x, y, z)
  return (
    <Pop delay={delay}>
      <g transform={`translate(${px} ${py})`}>
        <ellipse cx="0" cy="0" rx="10" ry="5" fill="#c9a374" />
        <rect x="-7.5" y="-22" width="15" height="21" fill={color} />
        <rect x="-7.5" y="-22" width="15" height="21" fill="url(#opSpoolShade)" />
        <ellipse cx="0" cy="-22" rx="10" ry="5" fill="#dcbb8f" />
        <ellipse cx="0" cy="-22" rx="2.6" ry="1.3" fill="#9c7a52" />
      </g>
    </Pop>
  )
}

function Scene() {
  const hub = { x: 4.3, y: 4.3, w: 3.4, d: 3.4, h: 2.3 }
  const shops: ShopT[] = [
    { x: .4, y: .4, roof: '#2B3E63', roofD: '#1F2C44', stripe: '#2B3E63' },
    { x: 9, y: .8, roof: C.green, roofD: C.deep, stripe: C.green },
    { x: .8, y: 9, roof: C.plum, roofD: '#35527D', stripe: C.plum },
    { x: 9, y: 9, roof: C.gold, roofD: '#1F5C3F', stripe: C.gold },
  ]
  const spools: [number, number, string][] = [[5.1, 5.1, '#2B3E63'], [6.9, 5.1, C.green], [5.1, 6.9, C.plum], [6.9, 6.9, C.gold]]
  const threads = shops.map((s, i) => {
    const [sx, sy0] = pt(spools[i][0], spools[i][1], hub.h)
    const sy = sy0 - 20
    const [ex, ey] = i === 0 ? pt(s.x + SW, s.y + SD * .55, SH * .75) : shopPeak(s)
    // side shops arc up and over; back/front shops swing out sideways so threads don't cross the hub
    const bend = [[45, -35], [0, -70], [0, -70], [150, 20]][i]
    const cx = (sx + ex) / 2 + bend[0], cy = Math.min(sy, ey) + bend[1]
    return { d: `M${sx.toFixed(1)} ${sy.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`, color: spools[i][2] }
  })
  const [shx, shy] = pt(6, 6, -1.4)

  return (
    <svg className="op-scene" viewBox="-300 -70 600 460" aria-hidden="true">
      <defs>
        <linearGradient id="opSpoolShade" x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".28" /><stop offset=".55" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".18" />
        </linearGradient>
      </defs>

      <ellipse className="op-shadow" cx={shx} cy={shy + 40} rx="230" ry="34" fill="rgba(31,44,68,.12)" />

      <g className="op-float">
        {/* island */}
        <Pop delay={0}>
          <IsoBox x={.35} y={.35} z={-2} w={11.3} d={11.3} h={1} top="#c7a27a" left="#c9a57e" right="#a9865f" />
          <IsoBox x={0} y={0} z={-1} w={12} d={12} h={1} top="#F6EFE6" left="#E4D6C3" right="#CDB89C" />
          <polygon points={poly([[0, 12, -.2], [12, 12, -.2], [12, 12, 0], [0, 12, 0]])} fill="#EADFCF" />
          <polygon points={poly([[12, 0, -.2], [12, 12, -.2], [12, 12, 0], [12, 0, 0]])} fill="#D9C7AE" />
          {/* paved ring road around the hub + spokes to every shop */}
          <polygon points={poly([[2.9, 2.9], [9.1, 2.9], [9.1, 9.1], [2.9, 9.1]])} fill="#f4efe4" />
          <polygon points={poly([[3.7, 3.7], [8.3, 3.7], [8.3, 8.3], [3.7, 8.3]])} fill="#FBF7F1" />
          {([[1.6, 2.9, 2.6, 1.6], [9.1, 1.9, 10.4, 2.6], [1.9, 9.1, 2.6, 10.4], [9.1, 9.1, 10.2, 10.2]] as const).map(([x0, y0, x1, y1], i) => (
            <polygon key={i} points={poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]])} fill="#f4efe4" />
          ))}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <polygon key={i} points={poly([[3.2 + i * .75, 3.25], [3.55 + i * .75, 3.25], [3.55 + i * .75, 3.35], [3.2 + i * .75, 3.35]])} fill="#e2d8c4" />)}
        </Pop>

        {/* delivery van looping the ring road */}
        <g className="op-van-in">
          <g>
            <IsoBox x={-.7} y={-.38} z={.06} w={1} d={.76} h={.68} top="#ffffff" left="#f1f5f2" right="#dbe6df" />
            <IsoBox x={.3} y={-.38} z={.06} w={.46} d={.76} h={.5} top={C.gold} left="#F47A33" right={C.amberD} />
            <polygon points={sideQuad(.76, -.28, .28, .26, .46)} fill="#DCE6F2" />
            <polygon points={frontQuad(.38, -.62, .22, .28, .5)} fill={C.green} />
            <ellipse cx={pt(-.4, .38, .06)[0]} cy={pt(-.4, .38, .06)[1]} rx="3.6" ry="3.6" fill={C.deep} />
            <ellipse cx={pt(.5, .38, .06)[0]} cy={pt(.5, .38, .06)[1]} rx="3.6" ry="3.6" fill={C.deep} />
            <animateMotion dur="7s" begin="1s" repeatCount="indefinite" path="M0.0 85.8 L121.5 156.0 L0.0 226.2 L-121.5 156.0 Z" />
          </g>
        </g>
        <Shop {...shops[0]} delay={.35} />
        <Tree x={4.2} y={1.2} delay={.5} />
        <Shop {...shops[1]} delay={.45} />
        <Shop {...shops[2]} delay={.55} />
        <Tree x={1.3} y={6.2} delay={.6} />

        {/* Kuppayam hub */}
        <Pop delay={.15}>
          <IsoBox {...hub} top="#fbfdfc" left={C.wallL} right={C.wallR} />
          <polygon points={frontQuad(hub.y + hub.d, hub.x + .35, hub.x + hub.w - .35, .9, 1.7)} fill={C.deep} />
          {[0, 1, 2].map((i) => (
            <polygon key={i} points={frontQuad(hub.y + hub.d, hub.x + .55 + i * .9, hub.x + 1.2 + i * .9, 1.05, 1.55)} fill="#DCE6F2" className="op-glow" style={{ animationDelay: `${1.2 + i * .35}s` }} />
          ))}
          <polygon points={frontQuad(hub.y + hub.d, hub.x + 1.35, hub.x + 2.05, 0, .75)} fill={C.green} />
          <polygon points={frontQuad(hub.y + hub.d, hub.x, hub.x + hub.w, hub.h - .12, hub.h)} fill={C.green} />
          <polygon points={sideQuad(hub.x + hub.w, hub.y, hub.y + hub.d, hub.h - .12, hub.h)} fill={C.deep} />
          <polygon points={sideQuad(hub.x + hub.w, hub.y + .35, hub.y + hub.d - .35, .9, 1.7)} fill={C.green} />
          {[0, 1, 2].map((i) => (
            <polygon key={i} points={sideQuad(hub.x + hub.w, hub.y + .55 + i * .9, hub.y + 1.2 + i * .9, 1.05, 1.55)} fill="#FBE3D3" className="op-glow" style={{ animationDelay: `${1.4 + i * .35}s` }} />
          ))}
        </Pop>
        {spools.map(([x, y, col], i) => <Spool key={i} x={x} y={y} z={hub.h} color={col} delay={.75 + i * .08} />)}

        <Person x={3.4} y={11} shirt={C.amber} delay={1.05} walk={[1.6, 0]} />
        <Person x={11} y={3.4} shirt={C.green} delay={1.15} walk={[0, 1.6]} />
        <Shop {...shops[3]} delay={.65} />
        <Tree x={10.8} y={6.6} delay={.7} />
        <Person x={8.4} y={11.2} shirt={C.plum} delay={1.25} walk={[-1.4, 0]} />

        {/* threads: hub spools → every shop */}
        {threads.map((t, i) => (
          <g key={i}>
            <path d={t.d} fill="none" stroke={t.color} strokeWidth="2.2" strokeLinecap="round" strokeDasharray="1" pathLength={1}
              className="op-thread" style={{ animationDelay: `${1 + i * .15}s` }} />
            {[0, .55].map((off) => (
              <circle key={off} r="4.5" fill={t.color} stroke="#fff" strokeWidth="2" opacity="0">
                <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.85;1" dur="1.4s" begin={`${1.7 + i * .15 + off}s`} repeatCount="indefinite" />
                <animateMotion dur="1.4s" begin={`${1.7 + i * .15 + off}s`} repeatCount="indefinite" path={t.d} />
              </circle>
            ))}
          </g>
        ))}
        {/* each shop gets a ✓ once its thread arrives */}
        {shops.map((sh, i) => {
          const [bx, by] = pt(sh.x + SW + .1, sh.y + SD / 2, SH + SR * .5)
          return (
            <g key={i} transform={`translate(${(bx + 6).toFixed(1)} ${(by - 22).toFixed(1)})`}>
              <g className="op-badge" style={{ animationDelay: `${1.65 + i * .15}s` }}>
                <path d="M0 9 L-4 4 H4 Z" fill="#fff" />
                <circle r="11" fill="#fff" />
                <circle r="8" fill={threads[i].color} />
                <path d="M-3.6 .2 L-1 2.8 L3.8 -2.4" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            </g>
          )
        })}
      </g>
    </svg>
  )
}

const WALK = 4.2, START = .3

export default function SetupLoader({ name, t, onRestart }: { name: string; t: T; onRestart: () => void }) {
  const first = name.trim().split(/\s+/)[0]
  return (
    <div className="op" role="status" aria-label={t.openingDash}>
      <div className="op-cloud c1" /><div className="op-cloud c2" /><div className="op-cloud c3" />
      <Scene />
      <section className="op-card">
        <PorterBar duration={WALK} delay={START} />
        <div className="op-head">
          <p className="op-hi">{t.hi(first || 'there')}</p>
          <span className="op-pct" style={{ animationDuration: `${WALK}s`, animationDelay: `${START}s` }} />
        </div>
        <h1>{t.openingDash}</h1>
        <div className="op-status" style={{ '--d': `${(WALK * .85) / 3}s` } as CSSProperties}>
          {t.setupSteps.map((m, i) => (
            <p key={m} className="op-msg" style={{ '--t': `${START + (WALK * .85 * i) / 3}s` } as CSSProperties}><i className="spin" />{m}</p>
          ))}
          <p className="op-msg last" style={{ '--t': `${START + WALK * .85}s` } as CSSProperties}><i className="tick" />{t.setupDone}</p>
          <span className="op-dots" aria-hidden="true">
            {t.setupSteps.map((m, i) => <b key={m} style={{ '--t': `${START + (WALK * .85 * (i + 1)) / 3}s` } as CSSProperties} />)}
          </span>
        </div>
      </section>
      <div className="op-after" style={{ animationDelay: `${START + WALK + .4}s` }}>
        <p>{t.dashNext}</p>
        <button type="button" className="link" onClick={onRestart}>{t.restart}</button>
      </div>
    </div>
  )
}
