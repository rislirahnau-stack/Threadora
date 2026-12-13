import type { CSSProperties } from 'react'
import './porter.css'

const LOT = ['#2B3E63', '#2B3E63', '#F2620F', '#F2620F', '#F2620F', '#4A6FA5', '#4A6FA5']
const SHADE: Record<string, string> = { '#2B3E63': '#1F2C44', '#F2620F': '#C2410C', '#4A6FA5': '#35527D' }

/** One kurti on a hanger, hung from the rack's top rail at x = cx */
function Kurti({ cx, c }: { cx: number; c: string }) {
  return (
    <g>
      <path d={`M${cx} -78.5 V-80.5 M${cx - 5} -73.5 L${cx} -78 L${cx + 5} -73.5`} fill="none" stroke="#9A8F80" strokeWidth=".9" strokeLinecap="round" />
      <path d={`M${cx - 5} -74 L${cx - 9.5} -71 L${cx - 11.5} -61 L${cx - 8.2} -60 L${cx - 7.5} -48 L${cx + 7.5} -48 L${cx + 8.2} -60 L${cx + 11.5} -61 L${cx + 9.5} -71 L${cx + 5} -74 Q${cx} -69 ${cx - 5} -74Z`}
        fill={c} stroke="#000" strokeOpacity=".16" strokeWidth=".8" />
      <path d={`M${cx - 3} -73 Q${cx} -68 ${cx + 3} -73`} fill={SHADE[c]} />
      <path d={`M${cx + 1} -70 L${cx + 5} -74 L${cx + 9.5} -71 L${cx + 11.5} -61 L${cx + 8.2} -60 L${cx + 7.5} -48 L${cx + 1} -48Z`} fill="#000" opacity=".1" />
      <path d={`M${cx - 7.5} -54 H${cx + 7.5}`} stroke="#fff" strokeOpacity=".6" strokeWidth="1.2" />
    </g>
  )
}

/** A porter pushing a wholesale garment rack: a lot of kurtis on hangers, cartons on the base */
function Porter() {
  return (
    <g className="pb-porter">
      <ellipse cx="30" cy="-.5" rx="50" ry="2.6" fill="#1F2C44" opacity=".12" />
      {/* rack */}
      <g className="pb-rack">
        <rect x="14" y="-80" width="3" height="68" rx="1.2" fill="#1F2C44" />
        <rect x="69" y="-80" width="3" height="68" rx="1.2" fill="#1F2C44" />
        <rect x="11" y="-82" width="64" height="3.5" rx="1.75" fill="#1F2C44" />
        <g className="pb-hang">
          {LOT.map((c, i) => <Kurti key={i} cx={24 + i * 6.4} c={c} />)}
        </g>
        <rect x="20" y="-30" width="22" height="16" rx="1.5" fill="#c99257" />
        <rect x="20" y="-30" width="22" height="3.5" rx="1.5" fill="#dcae78" />
        <rect x="29" y="-30" width="4" height="16" fill="#F2620F" />
        <rect x="44" y="-27" width="22" height="13" rx="1.5" fill="#c99257" />
        <rect x="44" y="-27" width="22" height="2.5" rx="1.2" fill="#dcae78" />
        <rect x="46" y="-24.5" width="18" height="8" rx="1.5" fill="#fff" />
        <text x="55" y="-18.6" textAnchor="middle" fontSize="5.6" fontWeight="800" fill="#F2620F" fontFamily="Manrope, sans-serif">50 pcs</text>
        <rect x="11" y="-14" width="64" height="4" rx="2" fill="#1F2C44" />
        {[19, 67].map((x) => (
          <g key={x} transform={`translate(${x} -5)`}>
            <g className="pb-wheel">
              <circle r="4.6" fill="#1d2b3a" />
              <circle r="1.6" fill="#D9D2C6" />
              <path d="M0 -3.4 V3.4 M-3.4 0 H3.4" stroke="#D9D2C6" strokeWidth=".8" />
            </g>
          </g>
        ))}
      </g>
      <g transform="translate(-9 0)">
      <g className="pb-bob">
        {/* legs (pivot at hip) */}
        <g transform="translate(-3 -30)"><g className="pb-leg a"><rect x="-3" y="0" width="6.5" height="30" rx="3.2" fill="#1d2b3a" /><rect x="-3.6" y="27" width="9.5" height="3.6" rx="1.8" fill="#fff" stroke="#E4DED4" strokeWidth=".6" /></g></g>
        <g transform="translate(3 -30)"><g className="pb-leg b"><rect x="-3" y="0" width="6.5" height="30" rx="3.2" fill="#1d2b3a" /><rect x="-3.6" y="27" width="9.5" height="3.6" rx="1.8" fill="#fff" stroke="#E4DED4" strokeWidth=".6" /></g></g>
        {/* body, leaning into the push */}
        <g transform="rotate(8 0 -30)">
          <rect x="-11" y="-60" width="22" height="33" rx="8" fill="#F2620F" />
          <rect x="-11" y="-38" width="22" height="9" rx="3" fill="#1F2C44" />
          <path d="M-6 -60 L0 -52 L6 -60" fill="none" stroke="#2E7D57" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="-3" y="-66" width="6" height="7" fill="#c98b63" />
          <circle cx="0" cy="-74" r="10" fill="#dca07a" />
          <path d="M-10.3 -73 q-1 -6 3 -9" fill="none" stroke="#2b2b2b" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M-10.8 -76 a10.8 10.8 0 0 1 21.6 0z" fill="#1F2C44" />
          <path d="M6 -76.6 h9.5 a2 2 0 0 1 0 3.2 h-9.5z" fill="#1F2C44" />
          <circle cx="0" cy="-86.6" r="1.4" fill="#2E7D57" />
          <path d="M-6 -80.5 a8 8 0 0 1 5 -4" fill="none" stroke="#fff" strokeOpacity=".25" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="5" cy="-73" r="1.3" fill="#2b2b2b" />
          <path d="M4 -68.5 q2.5 1.5 5 -.5" fill="none" stroke="#9a5a3c" strokeWidth="1.3" strokeLinecap="round" />
        </g>
        {/* near arm from the shoulder, elbow down, hand on the rack's grip (far arm hidden behind the body) */}
        <rect x="21.5" y="-52" width="6" height="6" rx="2" fill="#2E7D57" />
        <path d="M11 -54 L14 -43.5 L23.5 -48.6" fill="none" stroke="#dca07a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M10.6 -55.5 L12.4 -50" stroke="#F2620F" strokeWidth="7.4" strokeLinecap="round" />
        <circle cx="24.2" cy="-49" r="2.9" fill="#dca07a" />
      </g>
      </g>
      {/* dust puffs behind the feet */}
      <g className="pb-dust">
        <circle cx="-25" cy="-3" r="3" fill="#E4D6C3" opacity=".7" />
        <circle cx="-32" cy="-5" r="2" fill="#E4D6C3" opacity=".5" />
      </g>
    </g>
  )
}

/** Loading bar with a porter pushing a wholesale garment rack; the bar fills as he walks. */
export default function PorterBar({ duration = 3, delay = .2 }: { duration?: number; delay?: number }) {
  const style = { '--pb-dur': `${duration}s`, '--pb-delay': `${delay}s` } as CSSProperties
  return (
    <svg className="pb" style={style} viewBox="18 66 324 126" aria-hidden="true">
      <rect x="30" y="172" width="300" height="12" rx="6" fill="#F1E7DA" />
      <rect className="pb-fill" x="30" y="172" width="300" height="12" rx="6" fill="#F2620F" />
      <rect className="pb-fill" x="36" y="174.5" width="288" height="2.5" rx="1.25" fill="#fff" opacity=".28" />
      <g transform="translate(30 172) scale(1.2)"><Porter /></g>
    </svg>
  )
}
