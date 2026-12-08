import type { CSSProperties } from 'react'
import './porter.css'

const LOT = ['#3d73b8', '#3d73b8', '#DE8A19', '#DE8A19', '#DE8A19', '#8c5aa8', '#8c5aa8']
const SHADE: Record<string, string> = { '#3d73b8': '#28568f', '#DE8A19': '#a8640d', '#8c5aa8': '#64407a' }

/** One kurti on a hanger, hung from the rack's top rail at x = cx */
function Kurti({ cx, c }: { cx: number; c: string }) {
  return (
    <g>
      <path d={`M${cx} -78.5 V-80.5 M${cx - 5} -73.5 L${cx} -78 L${cx + 5} -73.5`} fill="none" stroke="#7d968a" strokeWidth=".9" strokeLinecap="round" />
      <path d={`M${cx - 5} -74 L${cx - 9.5} -71 L${cx - 11.5} -61 L${cx - 8.2} -60 L${cx - 7.5} -36 L${cx + 7.5} -36 L${cx + 8.2} -60 L${cx + 11.5} -61 L${cx + 9.5} -71 L${cx + 5} -74 Q${cx} -69 ${cx - 5} -74Z`}
        fill={c} stroke="#000" strokeOpacity=".16" strokeWidth=".8" />
      <path d={`M${cx - 3} -73 Q${cx} -68 ${cx + 3} -73`} fill={SHADE[c]} />
      <path d={`M${cx + 1} -70 L${cx + 5} -74 L${cx + 9.5} -71 L${cx + 11.5} -61 L${cx + 8.2} -60 L${cx + 7.5} -36 L${cx + 1} -36Z`} fill="#000" opacity=".1" />
      <path d={`M${cx - 7.5} -42 H${cx + 7.5}`} stroke="#fff" strokeOpacity=".6" strokeWidth="1.2" />
    </g>
  )
}

/** A porter pushing a wholesale garment rack: a lot of kurtis on hangers, cartons on the base */
function Porter() {
  return (
    <g className="pb-porter">
      <ellipse cx="30" cy="-.5" rx="50" ry="2.6" fill="#14402F" opacity=".12" />
      {/* rack */}
      <g className="pb-rack">
        <rect x="14" y="-80" width="3" height="68" rx="1.2" fill="#14402F" />
        <rect x="69" y="-80" width="3" height="68" rx="1.2" fill="#14402F" />
        <rect x="11" y="-82" width="64" height="3.5" rx="1.75" fill="#14402F" />
        <g className="pb-hang">
          {LOT.map((c, i) => <Kurti key={i} cx={24 + i * 6.4} c={c} />)}
        </g>
        <rect x="20" y="-30" width="22" height="16" rx="1.5" fill="#c99257" />
        <rect x="20" y="-30" width="22" height="3.5" rx="1.5" fill="#dcae78" />
        <rect x="29" y="-30" width="4" height="16" fill="#1F7A4D" />
        <rect x="44" y="-27" width="22" height="13" rx="1.5" fill="#c99257" />
        <rect x="44" y="-27" width="22" height="2.5" rx="1.2" fill="#dcae78" />
        <rect x="46" y="-24.5" width="18" height="8" rx="1.5" fill="#fff" />
        <text x="55" y="-18.6" textAnchor="middle" fontSize="5.6" fontWeight="800" fill="#1F7A4D" fontFamily="Manrope, sans-serif">50 pcs</text>
        <rect x="11" y="-14" width="64" height="4" rx="2" fill="#14402F" />
        {[19, 67].map((x) => (
          <g key={x} transform={`translate(${x} -5)`}>
            <g className="pb-wheel">
              <circle r="4.6" fill="#1d2b3a" />
              <circle r="1.6" fill="#9DB8A8" />
              <path d="M0 -3.4 V3.4 M-3.4 0 H3.4" stroke="#9DB8A8" strokeWidth=".8" />
            </g>
          </g>
        ))}
      </g>
      <g transform="translate(-9 0)">
      <g className="pb-bob">
        {/* legs (pivot at hip) */}
        <g transform="translate(-3 -30)"><g className="pb-leg a"><rect x="-3" y="0" width="6.5" height="30" rx="3.2" fill="#1d2b3a" /><rect x="-3.6" y="27" width="9.5" height="3.6" rx="1.8" fill="#fff" stroke="#c9d6cf" strokeWidth=".6" /></g></g>
        <g transform="translate(3 -30)"><g className="pb-leg b"><rect x="-3" y="0" width="6.5" height="30" rx="3.2" fill="#1d2b3a" /><rect x="-3.6" y="27" width="9.5" height="3.6" rx="1.8" fill="#fff" stroke="#c9d6cf" strokeWidth=".6" /></g></g>
        {/* body, leaning into the push */}
        <g transform="rotate(8 0 -30)">
          <rect x="-11" y="-60" width="22" height="33" rx="8" fill="#1F7A4D" />
          <rect x="-11" y="-38" width="22" height="9" rx="3" fill="#14402F" />
          <path d="M-6 -60 L0 -52 L6 -60" fill="none" stroke="#E3A80F" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="-3" y="-66" width="6" height="7" fill="#c98b63" />
          <circle cx="0" cy="-74" r="10" fill="#dca07a" />
          <path d="M-10.3 -73 q-1 -6 3 -9" fill="none" stroke="#2b2b2b" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M-10.8 -76 a10.8 10.8 0 0 1 21.6 0z" fill="#14402F" />
          <path d="M6 -76.6 h9.5 a2 2 0 0 1 0 3.2 h-9.5z" fill="#14402F" />
          <circle cx="0" cy="-86.6" r="1.4" fill="#E3A80F" />
          <path d="M-6 -80.5 a8 8 0 0 1 5 -4" fill="none" stroke="#fff" strokeOpacity=".25" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="5" cy="-73" r="1.3" fill="#2b2b2b" />
          <path d="M4 -68.5 q2.5 1.5 5 -.5" fill="none" stroke="#9a5a3c" strokeWidth="1.3" strokeLinecap="round" />
        </g>
        {/* arms: elbows down, both hands on the rack's grip */}
        <rect x="21.5" y="-52" width="6" height="6" rx="2" fill="#E3A80F" />
        <path d="M0 -55 L7 -45 L22 -48.5" fill="none" stroke="#c98b63" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M5 -56 L11 -45.5 L23.5 -49" fill="none" stroke="#dca07a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M4.6 -57 L7 -50.5" stroke="#1F7A4D" strokeWidth="7" strokeLinecap="round" />
        <circle cx="24" cy="-49" r="2.8" fill="#dca07a" />
      </g>
      </g>
      {/* dust puffs behind the feet */}
      <g className="pb-dust">
        <circle cx="-25" cy="-3" r="3" fill="#9cc9ae" opacity=".7" />
        <circle cx="-32" cy="-5" r="2" fill="#9cc9ae" opacity=".5" />
      </g>
    </g>
  )
}

/** Loading bar with a porter pushing a wholesale garment rack; the bar fills as he walks. */
export default function PorterBar({ duration = 3, delay = .2 }: { duration?: number; delay?: number }) {
  const style = { '--pb-dur': `${duration}s`, '--pb-delay': `${delay}s` } as CSSProperties
  return (
    <svg className="pb" style={style} viewBox="18 66 324 126" aria-hidden="true">
      <rect x="30" y="172" width="300" height="12" rx="6" fill="#dcebe2" />
      <rect className="pb-fill" x="30" y="172" width="300" height="12" rx="6" fill="#1F7A4D" />
      <rect className="pb-fill" x="36" y="174.5" width="288" height="2.5" rx="1.25" fill="#fff" opacity=".28" />
      <g transform="translate(30 172) scale(1.2)"><Porter /></g>
    </svg>
  )
}
