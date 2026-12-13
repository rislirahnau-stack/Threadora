import type { T } from './i18n'

/* App-open loader: a sales staff member rides a scooter with a bundle of shirts past Kerala shops.
   Drawn from the Figma "SRC · Scooter scene" (390 × 215); every layer loops smoothly in CSS. */

const shirt = 'M2.5 0H5C5.8 .8 6.6 .8 7.4 0H9.9L12.4 3.1L10.5 5L9.3 3.7V12.4H3.1V3.7L1.9 5L0 3.1L2.5 0Z'
const O = '#F7B48A', B = '#9AA6BD', G = '#A9CDB8'

type Bld = { x: number; y: number; w: number; h: number; cols: number[]; rows: number; wy?: number; big?: boolean }
const BLD: Bld[] = [
  { x: 0, y: 98, w: 40, h: 78, cols: [6, 16, 26], rows: 5 },
  { x: 78, y: 54, w: 50, h: 122, cols: [84, 94, 104, 114], rows: 8 },
  { x: 210, y: 84, w: 36, h: 92, cols: [216, 226, 236], rows: 6 },
  { x: 252, y: 36, w: 44, h: 140, cols: [258, 268, 278], rows: 10 },
  { x: 368, y: 110, w: 22, h: 66, cols: [374], rows: 4 },
]

function Cloud({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="#F6F2EC">
      <circle cx="6" cy="6" r="12" /><circle cx="20" cy="0" r="15" /><circle cx="36" cy="6" r="11" />
      <rect x="0" y="6" width="44" height="11" rx="5.5" />
    </g>
  )
}

function Far() {
  return (
    <g>
      <Cloud x={64} y={24} />
      <Cloud x={285} y={11} s={.8} />
      {BLD.map((b) => (
        <g key={b.x}>
          <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="2" fill="#F0EBE3" />
          {b.cols.map((cx) => Array.from({ length: b.rows }, (_, r) => (
            <rect key={`${cx}-${r}`} x={cx} y={b.y + 10 + r * 13} width="5" height="7" rx="1" fill="#FAF7F2" />
          )))}
        </g>
      ))}
      {/* clock tower */}
      <rect x="48" y="72" width="22" height="104" rx="1" fill="#F0EBE3" />
      <path d="M46 73L59 57L72 73H46Z" fill="#F0EBE3" />
      <circle cx="59" cy="88" r="6" fill="#FAF7F2" />
      <rect x="273" y="18" width="2" height="18" fill="#F0EBE3" />
      {/* two low houses with tiled roofs */}
      {[{ x: 140, w: 58, y: 136 }, { x: 308, w: 50, y: 142 }].map((h) => (
        <g key={h.x}>
          <rect x={h.x} y={h.y} width={h.w} height={176 - h.y} rx="1" fill="#F0EBE3" />
          <path d={`M${h.x - 4} ${h.y + 1}L${h.x + 8} ${h.y - 15}H${h.x + h.w - 8}L${h.x + h.w + 4} ${h.y + 1}Z`} fill="#F0EBE3" />
          <path d={`M${h.x + h.w * .27} ${h.y - 14}L${h.x + h.w * .41} ${h.y - 23}H${h.x + h.w * .59}L${h.x + h.w * .73} ${h.y - 14}Z`} fill="#F0EBE3" />
          {[0, 1, 2].map((i) => <rect key={i} x={h.x + 8 + i * 14} y={h.y + 10} width="7" height="10" rx="1" fill="#FAF7F2" />)}
        </g>
      ))}
    </g>
  )
}

const PALM = (x: number, y: number, s: number) =>
  `M${x} 178C${x + .9 * s} ${178 - 18 * s} ${x + 3.6 * s} ${178 - 34.2 * s} ${x + 9 * s} ${y}` +
  `M${x + 9 * s} ${y}C${x} ${y - 7.2 * s} ${x - 10.8 * s} ${y - 7.2 * s} ${x - 21.6 * s} ${y + 1.8 * s}` +
  `M${x + 9 * s} ${y}C${x + 18 * s} ${y - 9 * s} ${x + 28.8 * s} ${y - 9 * s} ${x + 37.8 * s} ${y - 1.8 * s}` +
  `M${x + 9 * s} ${y}C${x + 3.6 * s} ${y - 10.8 * s} ${x - 5.4 * s} ${y - 16.2 * s} ${x - 16.2 * s} ${y - 16.2 * s}` +
  `M${x + 9 * s} ${y}C${x + 14.4 * s} ${y - 12.6 * s} ${x + 23.4 * s} ${y - 18 * s} ${x + 34.2 * s} ${y - 16.2 * s}` +
  `M${x + 9 * s} ${y}C${x + 9 * s} ${y - 9 * s} ${x + 10.8 * s} ${y - 16.2 * s} ${x + 14.4 * s} ${y - 21.6 * s}`

function Shop({ x, awn, mid, left, right }: { x: number; awn: string; mid: string[]; left: string[]; right: string[] }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <rect y="114" width="100" height="62" rx="2" fill="#EFE8DE" />
      <rect x="-4" y="110" width="108" height="6" rx="2" fill="#E2D6C6" />
      <rect x="10" y="117" width="80" height="13" rx="2" fill={awn} />
      <rect x="22" y="121.5" width="40" height="2" rx="1" fill="#fff" />
      <rect x="66" y="121.5" width="12" height="2" rx="1" fill="#fff" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i} fill={i % 2 ? '#fff' : awn}>
          <rect x={i * 16.67} y="132" width="16.7" height="9" />
          <circle cx={i * 16.67 + 8.3} cy="141" r="4.6" />
        </g>
      ))}
      <rect x="26" y="148" width="48" height="28" rx="1" fill="#E6DCCE" />
      <rect x="28" y="148" width="44" height="1.5" fill="#D9CCBA" />
      {mid.map((c, i) => <path key={i} d={shirt} transform={`translate(${30 + i * 14} 151)`} fill={c} />)}
      {[[4, left], [80, right]].map(([bx, cs]) => (
        <g key={bx as number}>
          <rect x={bx as number} y="148" width="16" height="16" rx="1" fill="#F7F2EA" />
          {(cs as string[]).map((c, i) => <rect key={i} x={(bx as number) + 2} y={151 + i * 4} width="12" height="3" rx="1" fill={c} />)}
        </g>
      ))}
    </g>
  )
}

function Shops() {
  return (
    <g>
      <g stroke="#E5DDD0" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d={PALM(117.6, 127.6, 1)} strokeWidth="4.1" />
        <path d={PALM(251.2, 119.2, 1.167)} strokeWidth="4.7" />
        <path d={PALM(376.4, 130.4, .944)} strokeWidth="3.8" />
      </g>
      <Shop x={0} awn="#F9DCC8" mid={[O, B, G]} left={[O, B, G]} right={[B, G, O]} />
      <Shop x={130} awn="#D8DEE9" mid={[B, G, O]} left={[B, G, O]} right={[G, O, B]} />
      <Shop x={260} awn="#D5E8DD" mid={[G, O, B]} left={[G, O, B]} right={[O, B, G]} />
    </g>
  )
}

function Wheel({ cx }: { cx: number }) {
  return (
    <g className="sc-wheel">
      <circle cx={cx} cy="180" r="14" fill="#1F2C44" />
      <circle cx={cx} cy="180" r="7" fill="#DCDDE4" />
      {[[3.6, 0], [0, 3.6], [-3.6, 0], [0, -3.6]].map(([dx, dy], i) => <circle key={i} cx={cx + dx} cy={180 + dy} r="1.5" fill="#1F2C44" />)}
    </g>
  )
}

function Rider() {
  return (
    <g className="sc-body">
      <path d="M239 164L242 178" strokeWidth="3" strokeLinejoin="round" stroke="#3A4A66" />
      <rect x="125" y="147" width="32" height="2.5" rx="1.2" fill="#141D2E" />
      {/* bundle of folded shirts, tied with string */}
      {[['#2E7D57', '#25664A', 139], ['#F2620F', '#C2410C', 130.5], ['#2B3E63', '#1F2C44', 122]].map(([c, d, y]) => (
        <g key={c as string}>
          <rect x="126" y={y as number} width="30" height="8" rx="2" fill={c as string} />
          <rect x="126" y={(y as number) + 6} width="30" height="2" rx="1" fill={d as string} />
          <rect x="137" y={(y as number) + .6} width="8" height="3" rx="1.5" fill="#fff" opacity=".9" />
          <rect x="140.6" y={(y as number) + 3.4} width=".9" height="3.2" rx=".4" fill={d as string} />
        </g>
      ))}
      <rect x="131" y="122" width="1.6" height="25" rx=".8" fill="#D9C7AE" />
      <rect x="149.4" y="122" width="1.6" height="25" rx=".8" fill="#D9C7AE" />
      {/* scooter */}
      <path d="M128 168C128 156 136 149 150 148L180 146C188 146 190 152 186 158L182 166C180.7 168.7 178 170 174 170H170C168 161 162 156 152 156C142 156 136 162 135 170L128 168Z" fill="#1F2C44" />
      <path d="M136 157C142 152 152 151 162 151L180 150" strokeWidth="2" stroke="#F2620F" fill="none" />
      <path d="M142 146C144 141 150 139 156 139H180C186 139 188 143 186 146H142Z" fill="#141D2E" />
      <rect x="178" y="164" width="38" height="6" rx="3" fill="#1F2C44" />
      <path d="M212 170L220 130C221 125 224 123 229 123H233L225 164L212 170Z" fill="#1F2C44" />
      <path d="M218 160L225 129" strokeWidth="2" strokeLinejoin="round" stroke="#F2620F" />
      <path d="M226 170C228 162 235 158 243 158C251 158 257 163 258 170H253C251 165 247 163 242 163C237 163 233 165 231 170H226Z" fill="#1F2C44" />
      <rect x="134" y="171" width="22" height="3" rx="1.5" fill="#C9CCD6" />
      <path d="M226 124L224 112" strokeWidth="3.5" strokeLinejoin="round" stroke="#1F2C44" />
      <path d="M217 112L234 110" strokeWidth="3.5" strokeLinejoin="round" stroke="#141D2E" />
      <circle cx="232.5" cy="125" r="3.2" fill="#FFB561" />
      {/* rider */}
      <path d="M164 140L188 144L194 163" strokeWidth="9" stroke="#1F2C44" fill="none" />
      <rect x="190" y="161" width="13" height="5" rx="2" fill="#141D2E" />
      <path d="M156 140L162 116C163.3 112 166.7 110 172 110L178 111C182 113 183.3 116.7 182 122L176 140H156Z" fill="#F2620F" />
      <path d="M174 112L159 136" strokeWidth="2.4" strokeLinejoin="round" stroke="#1F2C44" />
      <rect x="151" y="131" width="16" height="13" rx="3" fill="#C2410C" />
      <rect x="151" y="131" width="16" height="5" rx="2.5" fill="#1F2C44" />
      <path d="M176 117L188 130C190.7 132 193.7 132 197 130" strokeWidth="7" stroke="#F2620F" fill="none" strokeLinecap="round" />
      <path d="M197 130L218 112" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" stroke="#D9A27C" />
      <circle cx="219" cy="111.5" r="3.3" fill="#D9A27C" />
      <rect x="170" y="104" width="8" height="8" rx="2" fill="#C98B63" />
      <circle cx="174" cy="98" r="10.5" fill="#1F2C44" />
      <path d="M164.6 93.2C165.4 91.8 166.5 90.5 167.8 89.5C169.2 88.5 170.7 87.9 172.4 87.6C174 87.4 175.7 87.5 177.2 88C178.8 88.5 180.3 89.4 181.4 90.6L179.3 92.7C178.5 91.8 177.5 91.2 176.3 90.8C175.2 90.4 174 90.3 172.8 90.5C171.6 90.7 170.5 91.2 169.6 91.9C168.6 92.6 167.8 93.5 167.3 94.6L164.6 93.2Z" fill="#F2620F" />
      <rect x="175" y="94" width="9" height="8" rx="3" fill="#DCE6F2" />
    </g>
  )
}

export function ScooterScene() {
  return (
    <svg className="sc" viewBox="0 0 390 215" aria-hidden="true">
      <defs>
        <linearGradient id="scHill" x1="195" y1="170" x2="195" y2="330" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F1ECE5" /><stop offset=".3" stopColor="#fff" />
        </linearGradient>
        <linearGradient id="scFadeL" x1="0" x2="1"><stop stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <linearGradient id="scFadeR" x1="1" x2="0"><stop stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <clipPath id="scClip"><rect width="390" height="215" /></clipPath>
      </defs>
      <g clipPath="url(#scClip)">
        <rect width="390" height="215" fill="#fff" />
        <g className="sc-far"><Far /><g transform="translate(390 0)"><Far /></g></g>
        <g className="sc-shops"><Shops /><g transform="translate(390 0)"><Shops /></g></g>
        <ellipse cx="195" cy="250" rx="550" ry="80" fill="url(#scHill)" />
        <g className="sc-road" fill="#E6DFD4">
          {Array.from({ length: 13 }, (_, i) => <rect key={i} x={i * 36} y="200" width="14" height="3" rx="1.5" />)}
        </g>
        <ellipse cx="197" cy="195" rx="65" ry="4" fill="#1F2C44" fillOpacity=".1" />
        <Wheel cx={152} />
        <Wheel cx={242} />
        <Rider />
        <g stroke="#E4DED4" strokeWidth="2" strokeLinecap="round">
          <path className="sc-speed" d="M108 154H118" />
          <path className="sc-speed b" d="M102 164H116" />
        </g>
        <rect width="50" height="215" fill="url(#scFadeL)" />
        <rect x="340" width="50" height="215" fill="url(#scFadeR)" />
      </g>
    </svg>
  )
}

export default function ScooterLoader({ t }: { t: T }) {
  return (
    <div className="loader" role="status" aria-live="polite">
      <ScooterScene />
      <h1 className="loader-title">{t.opening}</h1>
      <p className="loader-sub">{t.moment}</p>
    </div>
  )
}
