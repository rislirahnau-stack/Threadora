import type { CSSProperties } from 'react'
import './porter.css'

/** A porter carrying a wholesale bale of kurtis along the loading bar */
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
        {/* wholesale bale: a lot of one kurti, wrapped in cloth and tied with rope */}
        <g className="pb-stack">
          {[0, 1, 2, 3].map((i) => {
            const y = -131 - i * 6.5
            return (
              <g key={i}>
                <rect x="-27" y={y} width="54" height="7" rx="3" fill={i % 2 ? '#d07e14' : '#DE8A19'} />
                <rect x="-27" y={y + 5} width="54" height="2" rx="1" fill="#000" opacity=".12" />
              </g>
            )
          })}
          <path d="M-34 -88 Q-39 -110 -31 -126 L31 -126 Q39 -110 34 -88 Q0 -82 -34 -88Z" fill="#efe4cc" stroke="#d6c29c" strokeWidth="1" />
          <path d="M-31 -126 L-12 -126 L-27 -141Z" fill="#e6d7b8" />
          <path d="M31 -126 L12 -126 L27 -141Z" fill="#e6d7b8" />
          <path d="M-24 -120 Q-27 -104 -23 -92 M22 -118 Q26 -104 21 -91" fill="none" stroke="#d6c29c" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M-36 -107 Q0 -100 36 -107" fill="none" stroke="#9a6b3f" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M0 -126 L0 -86" stroke="#9a6b3f" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M0 -127 q-9 -7 -12 -1 q5 4 12 1z M0 -127 q9 -7 12 -1 q-5 4 -12 1z" fill="#e6d7b8" stroke="#d6c29c" strokeWidth="1" />
          <circle cx="0" cy="-127" r="3.4" fill="#9a6b3f" />
          <rect x="-15" y="-103" width="30" height="12" rx="3" fill="#1F7A4D" />
          <text x="0" y="-94.4" textAnchor="middle" fontSize="7.6" fontWeight="800" fill="#fff" fontFamily="Manrope, sans-serif">50 pcs</text>
        </g>
        {/* arms holding the bundle */}
        <path d="M-10 -56 L-21 -72 L-26 -89" fill="none" stroke="#dca07a" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M10 -56 L21 -72 L26 -89" fill="none" stroke="#dca07a" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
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

/** Loading bar with a porter carrying a wholesale bale; the bar fills as he walks. */
export default function PorterBar({ duration = 3, delay = .2 }: { duration?: number; delay?: number }) {
  const style = { '--pb-dur': `${duration}s`, '--pb-delay': `${delay}s` } as CSSProperties
  return (
    <svg className="pb" style={style} viewBox="18 0 324 192" aria-hidden="true">
      <rect x="30" y="172" width="300" height="12" rx="6" fill="#dcebe2" />
      <rect className="pb-fill" x="30" y="172" width="300" height="12" rx="6" fill="#1F7A4D" />
      <rect className="pb-fill" x="36" y="174.5" width="288" height="2.5" rx="1.25" fill="#fff" opacity=".28" />
      <g transform="translate(48 172)"><Porter /></g>
    </svg>
  )
}
