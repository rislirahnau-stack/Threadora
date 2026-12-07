import type { CSSProperties } from 'react'
import './porter.css'

const STACK = ['#DE8A19', '#ffffff', '#8c5aa8', '#E3A80F', '#3d73b8', '#F2B8C6']

/** A porter carrying a bundle of folded clothes along the loading bar */
function Porter() {
  return (
    <g className="pb-porter">
      <g className="pb-bob">
        {/* legs (pivot at hip) */}
        <g transform="translate(-3 -30)"><rect className="pb-leg a" x="-3" y="0" width="6.5" height="30" rx="3.2" fill="#1d2b3a" /></g>
        <g transform="translate(3 -30)"><rect className="pb-leg b" x="-3" y="0" width="6.5" height="30" rx="3.2" fill="#1d2b3a" /></g>
        {/* body */}
        <rect x="-11" y="-60" width="22" height="33" rx="8" fill="#1F7A4D" />
        <rect x="-11" y="-38" width="22" height="9" rx="3" fill="#14402F" />
        <path d="M-6 -60 L0 -52 L6 -60" fill="none" stroke="#E3A80F" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        {/* head */}
        <rect x="-3" y="-66" width="6" height="7" fill="#c98b63" />
        <circle cx="0" cy="-74" r="10" fill="#dca07a" />
        <path d="M-10.5 -75 a10.5 10.5 0 0 1 21 0 q-6 -3 -10.5 -2 q-5 -1 -10.5 2z" fill="#2b2b2b" />
        <circle cx="5" cy="-73" r="1.3" fill="#2b2b2b" />
        <path d="M4 -68.5 q2.5 1.5 5 -.5" fill="none" stroke="#9a5a3c" strokeWidth="1.3" strokeLinecap="round" />
        {/* head cushion */}
        <ellipse cx="0" cy="-84.5" rx="12" ry="3.2" fill="#E3A80F" />
        {/* clothes bundle, wobbling */}
        <g className="pb-stack">
          {STACK.map((c, i) => {
            const y = -96 - i * 10.5, dx = [0, 3, -2, 2, -3, 1][i]
            return (
              <g key={i} transform={`translate(${dx} 0)`}>
                <rect x="-25" y={y} width="50" height="11" rx="3.5" fill={c} stroke="rgba(0,0,0,.12)" strokeWidth="1" />
                <rect x="-25" y={y + 7.5} width="50" height="3.5" rx="1.75" fill="#000" opacity=".1" />
                <line x1="-4" y1={y + 2.5} x2="-4" y2={y + 8.5} stroke="#000" strokeOpacity=".14" strokeWidth="1.2" />
              </g>
            )
          })}
          {/* price tag */}
          <g className="pb-tag">
            <line x1="25" y1="-118" x2="33" y2="-106" stroke="#14402F" strokeWidth="1.3" />
            <rect x="27" y="-106" width="20" height="12" rx="2.5" fill="#fff" />
            <circle cx="30.5" cy="-100" r="1.4" fill="#14402F" />
            <rect x="34" y="-101.5" width="10" height="3" rx="1.5" fill="#1F7A4D" />
          </g>
        </g>
        {/* arms holding the bundle */}
        <path d="M-10 -56 L-19 -72 L-22 -88" fill="none" stroke="#dca07a" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M10 -56 L19 -72 L22 -88" fill="none" stroke="#dca07a" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M-10 -58 L-15 -66" stroke="#1F7A4D" strokeWidth="7" strokeLinecap="round" />
        <path d="M10 -58 L15 -66" stroke="#1F7A4D" strokeWidth="7" strokeLinecap="round" />
      </g>
      {/* dust puffs behind the feet */}
      <g className="pb-dust">
        <circle cx="-16" cy="-3" r="3" fill="#9cc9ae" opacity=".7" />
        <circle cx="-23" cy="-5" r="2" fill="#9cc9ae" opacity=".5" />
      </g>
    </g>
  )
}

/** Loading bar with a porter carrying a bundle of clothes; the bar fills as he walks. */
export default function PorterBar({ duration = 3, delay = .2 }: { duration?: number; delay?: number }) {
  const style = { '--pb-dur': `${duration}s`, '--pb-delay': `${delay}s` } as CSSProperties
  return (
    <svg className="pb" style={style} viewBox="18 0 324 192" aria-hidden="true">
      <rect x="30" y="172" width="300" height="12" rx="6" fill="#1F7A4D" opacity=".13" />
      <rect className="pb-fill" x="30" y="172" width="300" height="12" rx="6" fill="url(#pbGrad)" />
      <rect className="pb-fill" x="36" y="174.5" width="288" height="2.5" rx="1.25" fill="#fff" opacity=".55" />
      <defs><linearGradient id="pbGrad" x1="0" x2="1"><stop offset="0" stopColor="#1F7A4D" /><stop offset="1" stopColor="#E3A80F" /></linearGradient></defs>
      <g transform="translate(48 172)"><Porter /></g>
    </svg>
  )
}
