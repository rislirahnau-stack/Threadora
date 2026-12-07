import type { CSSProperties, ReactNode } from 'react'
import './opening.css'

export const OPENING_MS = 3600

/* ---------- tiny isometric helper (1 unit = 26px) ---------- */
const CX = 22.5, CY = 13, CZ = 26
const iso = (x: number, y: number, z = 0) => `${((x - y) * CX).toFixed(1)},${((x + y) * CY - z * CZ).toFixed(1)}`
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
/** Rectangle on the front (y = const) face, spanning x0..x1 and z0..z1 */
const frontQuad = (y: number, x0: number, x1: number, z0: number, z1: number) => poly([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]])
/** Rectangle on the side (x = const) face, spanning y0..y1 and z0..z1 */
const sideQuad = (x: number, y0: number, y1: number, z0: number, z1: number) => poly([[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]])

const C = {
  wallTop: '#ffffff', wallL: '#eef4f0', wallR: '#d9e6de', green: '#1F7A4D', deep: '#14402F', amber: '#DE8A19', amberD: '#B86F10',
  gold: '#E3A80F', mint: '#8FC3A5', road: '#e4ebe6', plot: 'rgba(31,122,77,.07)',
}

function Pop({ delay, children, className = 'op-pop' }: { delay: number; children: ReactNode; className?: string }) {
  return <g className={className} style={{ animationDelay: `${delay}s` } as CSSProperties}>{children}</g>
}

function Shop({ x, y, delay }: { x: number; y: number; delay: number }) {
  const w = 3.2, d = 3, h = 2, r = 1.1, ym = y + d / 2
  return (
    <Pop delay={delay}>
      <polygon points={poly([[x - .5, y - .5], [x + w + .5, y - .5], [x + w + .5, y + d + .6], [x - .5, y + d + .6]])} fill={C.plot} stroke={C.green} strokeDasharray="5 4" strokeOpacity=".45" />
      <IsoBox x={x} y={y} w={w} d={d} h={h} top={C.wallTop} left={C.wallL} right={C.wallR} />
      {/* windows + door */}
      <polygon points={frontQuad(y + d, x + .35, x + 1.05, .9, 1.6)} fill={C.gold} />
      <polygon points={frontQuad(y + d, x + 2.15, x + 2.85, .9, 1.6)} fill={C.gold} />
      <polygon points={frontQuad(y + d, x + 1.3, x + 1.9, 0, 1.25)} fill={C.deep} />
      <polygon points={sideQuad(x + w, y + .5, y + 1.3, .9, 1.6)} fill={C.gold} opacity=".85" />
      <polygon points={sideQuad(x + w, y + 1.7, y + 2.5, .9, 1.6)} fill={C.gold} opacity=".85" />
      {/* awning */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <polygon key={i} points={poly([[x + i * .4, y + d, 1.85], [x + (i + 1) * .4, y + d, 1.85], [x + (i + 1) * .4, y + d + .55, 1.55], [x + i * .4, y + d + .55, 1.55]])}
          fill={i % 2 ? '#fff' : C.green} />
      ))}
      {/* gable roof */}
      <polygon points={poly([[x - .1, y - .1, h], [x + w + .1, y - .1, h], [x + w + .1, ym, h + r], [x - .1, ym, h + r]])} fill={C.amberD} />
      <polygon points={poly([[x + w, y, h], [x + w, y + d, h], [x + w, ym, h + r]])} fill={C.wallR} />
      <polygon points={poly([[x - .1, ym, h + r], [x + w + .1, ym, h + r], [x + w + .1, y + d + .15, h], [x - .1, y + d + .15, h]])} fill={C.amber} />
    </Pop>
  )
}

function Person({ x, y, vest, delay }: { x: number; y: number; vest: string; delay: number }) {
  const [px, py] = iso(x, y).split(',').map(Number)
  return (
    <Pop delay={delay}>
      <g transform={`translate(${px} ${py})`}><g className="op-bob" style={{ animationDelay: `${delay + .4}s` }}>
        <ellipse cx="0" cy="0" rx="7" ry="3" fill="rgba(20,64,47,.12)" />
        <rect x="-3.6" y="-12" width="3" height="12" rx="1.4" fill={C.deep} />
        <rect x=".6" y="-12" width="3" height="12" rx="1.4" fill={C.deep} />
        <rect x="-5" y="-25" width="10" height="14" rx="3" fill={vest} />
        <circle cx="0" cy="-30" r="4.6" fill="#e9b58f" />
        <path d="M-5 -31 a5 5 0 0 1 10 0z" fill={C.deep} />
      </g></g>
    </Pop>
  )
}

function Tree({ x, y, delay }: { x: number; y: number; delay: number }) {
  const [px, py] = iso(x, y).split(',').map(Number)
  return (
    <Pop delay={delay}>
      <g transform={`translate(${px} ${py})`}>
        <ellipse cx="0" cy="0" rx="11" ry="4" fill="rgba(20,64,47,.1)" />
        <rect x="-1.8" y="-22" width="3.6" height="22" rx="1.5" fill="#8a6a4a" />
        <circle cx="0" cy="-30" r="12" fill={C.mint} />
        <circle cx="-5" cy="-36" r="7" fill="#a9d4bb" />
      </g>
    </Pop>
  )
}

function Scene() {
  // Godown
  const g = { x: 1, y: 1.5, w: 6, d: 4, h: 2.6 }
  const bundles: [number, number, number, string][] = [
    [1.4, 6.2, 0, C.green], [2.3, 6.2, 0, C.amber], [1.4, 6.2, .7, C.gold], [3.2, 6.2, 0, C.mint], [2.3, 6.2, .7, C.green],
  ]
  return (
    <svg className="op-scene" viewBox="-250 -40 820 560" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      {/* road */}
      <polygon points={poly([[-6, 9], [28, 9], [28, 11.2], [-6, 11.2]])} fill={C.road} />
      {Array.from({ length: 17 }, (_, i) => (
        <polygon key={i} points={poly([[-6 + i * 2, 10.02], [-5.2 + i * 2, 10.02], [-5.2 + i * 2, 10.18], [-6 + i * 2, 10.18]])} fill="#fff" />
      ))}

      <Tree x={-1.5} y={2} delay={.15} />
      <Tree x={8.6} y={0} delay={.3} />

      {/* godown */}
      <Pop delay={.05}>
        <polygon points={poly([[g.x - .6, g.y - .6], [g.x + g.w + .6, g.y - .6], [g.x + g.w + .6, g.y + g.d + 2.2], [g.x - .6, g.y + g.d + 2.2]])} fill={C.plot} stroke={C.green} strokeDasharray="5 4" strokeOpacity=".45" />
        <IsoBox {...g} top="#f6faf7" left={C.wallL} right={C.wallR} />
        <polygon points={frontQuad(g.y + g.d, g.x + 1.6, g.x + 4.4, 0, 1.55)} fill={C.deep} />
        {[[1.9, C.amber], [2.6, C.green], [3.3, C.gold], [4.0, C.mint]].map(([xx, col]) => (
          <polygon key={xx as number} points={frontQuad(g.y + g.d, g.x + (xx as number) - .3, g.x + (xx as number) + .25, 0, .7)} fill={col as string} />
        ))}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <polygon key={i} points={frontQuad(g.y + g.d, g.x + 1.6, g.x + 4.4, .25 * i, .25 * i + .17)} fill={i % 2 ? '#c9d8cf' : '#b8cbbf'} className="op-shutter" style={{ animationDelay: `${1 + (5 - i) * .06}s` }} />
        ))}
        <polygon points={frontQuad(g.y + g.d, g.x + 1.6, g.x + 4.4, 0, 1.55)} fill="none" stroke={C.deep} strokeWidth="1.5" />
        {[.6, 1.6, 2.6, 3.4].map((yy) => <polygon key={yy} points={sideQuad(g.x + g.w, g.y + yy - .25, g.y + yy + .25, 1.6, 2.15)} fill={C.green} />)}
        <polygon points={frontQuad(g.y + g.d, g.x + 1.3, g.x + 4.7, 1.95, 2.45)} fill={C.deep} />
      </Pop>

      {/* bundles popping out of the godown */}
      {bundles.map(([x, y, z, col], i) => (
        <Pop key={i} delay={.9 + i * .14} className="op-drop">
          <IsoBox x={x} y={y} z={z} w={.8} d={.8} h={.7} top={col} left={col} right={col} />
          <polygon points={poly([[x, y, z + .7], [x + .8, y, z + .7], [x + .8, y + .8, z + .7], [x, y + .8, z + .7]])} fill="rgba(255,255,255,.35)" />
          <polygon points={poly([[x + .8, y, z], [x + .8, y + .8, z], [x + .8, y + .8, z + .7], [x + .8, y, z + .7]])} fill="rgba(0,0,0,.14)" />
        </Pop>
      ))}

      <Shop x={10} y={3.6} delay={.35} />
      <Shop x={15.2} y={3.6} delay={.55} />

      <Person x={4.6} y={7.3} vest={C.amber} delay={1.1} />
      <Person x={11.2} y={7.6} vest={C.green} delay={1.3} />
      <Person x={17.6} y={7.8} vest={C.gold} delay={1.5} />

      <Tree x={20.5} y={2.5} delay={.7} />
      <Tree x={21.5} y={13} delay={.8} />
      <Tree x={6} y={13.2} delay={.6} />

      {/* delivery van driving along the road */}
      <g className="op-van">
        <IsoBox x={-4} y={9.35} z={.15} w={1.9} d={1.1} h={1.05} top="#ffffff" left="#f1f5f2" right="#dfe8e2" />
        <polygon points={frontQuad(10.45, -3.85, -2.25, .45, .85)} fill={C.green} />
        <IsoBox x={-2.1} y={9.35} z={.15} w={.8} d={1.1} h={.8} top={C.gold} left="#f0bb2b" right={C.amberD} />
        <polygon points={sideQuad(-1.3, 9.5, 10.3, .5, .85)} fill="#bfe0f0" />
        {[[-3.5], [-1.8]].map(([wx]) => (
          <ellipse key={wx} cx={Number(iso(wx, 10.45, .12).split(',')[0])} cy={Number(iso(wx, 10.45, .12).split(',')[1])} rx="5" ry="5" fill={C.deep} />
        ))}
      </g>
    </svg>
  )
}

export default function Opening({ name }: { name: string }) {
  const first = name.trim().split(/\s+/)[0]
  return (
    <div className="op" role="status" aria-label="Opening your sales desk">
      <div className="op-copy">
        <p className="op-hi">{first ? `Welcome, ${first}` : 'Welcome'}</p>
        <h1>
          <span style={{ animationDelay: '.05s' }}>Every shop.</span>
          <span style={{ animationDelay: '.18s' }}>Every order.</span>
          <span style={{ animationDelay: '.31s' }}>One sales desk.</span>
        </h1>
      </div>

      <div className="op-card">
        <div className="op-card-h"><b>Your sales desk</b><span className="op-live"><i />Live</span></div>
        <ul>
          <li style={{ animationDelay: '1.0s' }}><span className="ok">✓</span>Stock synced · 1,240 pcs</li>
          <li style={{ animationDelay: '1.5s' }}><span className="ok">✓</span>6 orders ready to pack</li>
          <li style={{ animationDelay: '2.0s' }}><span className="due">!</span>3 payments due today</li>
        </ul>
        <div className="op-bar"><span /></div>
      </div>

      <Scene />
    </div>
  )
}
