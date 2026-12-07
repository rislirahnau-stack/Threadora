/* Flat illustrations recreated from the Figma onboarding. Each viewBox is cropped to its drawing so all render at the same height. */
const G = '#1F7A4D'
const D = '#14402F'
const O = '#DE8A19'
const Y = '#E3A80F'
const L = '#8FC3A5'
const S = '#9DB8A8'
const F = '#D8E3DC'

export function Shop() {
  return (
    <svg viewBox="34 12 154 121" role="img" aria-label="Wholesale shop">
      <ellipse cx="110" cy="128" rx="74" ry="3" fill={F} />
      <rect x="92" y="14" width="38" height="9" rx="4.5" fill={O} />
      <rect x="54" y="52" width="112" height="74" fill="#EEF1EF" />
      <path d="M44 30h132l8 24H36z" fill={D} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <path key={i} d={`M${50 + i * 18} 30h9l-2 24h-9z`} fill="#fff" />
      ))}
      <path d="M36 54c0 6 6 9 10 9s10-3 10-9 6 9 12 9 10-3 10-9 6 9 12 9 10-3 10-9 6 9 12 9 10-3 10-9 6 9 12 9 10-3 10-9 6 9 12 9 10-3 10-9 6 9 12 9 8-3 8-9z" fill={D} />
      <rect x="66" y="76" width="26" height="40" fill="#fff" />
      <rect x="70" y="80" width="9" height="32" fill={O} />
      <rect x="81" y="80" width="9" height="32" fill={G} />
      <rect x="118" y="72" width="34" height="54" fill={D} />
      <circle cx="146" cy="100" r="2" fill={O} />
      <rect x="44" y="124" width="132" height="4" rx="2" fill={S} />
    </svg>
  )
}

export function Card() {
  return (
    <svg viewBox="52 8 116 126" role="img" aria-label="Staff ID card">
      <rect x="54" y="128" width="112" height="4" rx="2" fill={F} />
      <rect x="80" y="10" width="60" height="94" rx="6" fill="#fff" stroke={D} strokeWidth="3" />
      <circle cx="110" cy="21" r="4" fill="none" stroke={D} strokeWidth="2" />
      <circle cx="110" cy="48" r="12" fill={G} />
      <rect x="90" y="70" width="40" height="4" rx="2" fill={D} />
      <rect x="95" y="79" width="30" height="3" rx="1.5" fill={S} />
      <rect x="95" y="86" width="30" height="3" rx="1.5" fill={S} />
    </svg>
  )
}

export function Rack() {
  return (
    <svg viewBox="46 4 128 130" role="img" aria-label="Clothing rack">
      <rect x="48" y="128" width="124" height="4" rx="2" fill={F} />
      <rect x="92" y="6" width="38" height="9" rx="4.5" fill={O} />
      <rect x="50" y="20" width="120" height="5" rx="2.5" fill={D} />
      <path d="M60 25l-6 103M160 25l6 103" stroke={D} strokeWidth="4" strokeLinecap="round" />
      <path d="M68 28h18l6 64H62z" fill={O} />
      <path d="M90 26h24l6 52H84z" fill={G} />
      <path d="M116 26h22l8 70h-38z" fill={D} />
      <path d="M140 28h18l8 46h-30z" fill={S} />
      {[77, 102, 127, 149].map((x) => (
        <path key={x} d={`M${x - 3} 22v6`} stroke={D} strokeWidth="2" />
      ))}
    </svg>
  )
}

export function BundlesPhone({ sent = false }: { sent?: boolean }) {
  return (
    <svg viewBox={sent ? '18 18 180 114' : '36 13 148 116'} role="img" aria-label="Stock bundles and phone">
      {sent && <ellipse cx="108" cy="126" rx="88" ry="4" fill={F} />}
      <rect x="54" y="40" width="58" height="14" rx="2" fill={Y} />
      <rect x="50" y="56" width="66" height="16" rx="2" fill={D} />
      <rect x="54" y="74" width="60" height="16" rx="2" fill={L} />
      <rect x="50" y="92" width="68" height="18" rx="2" fill={G} />
      <rect x="38" y="110" width="94" height="5" rx="2" fill={D} />
      <path d="M48 115v12M122 115v12" stroke={D} strokeWidth="4" />
      {sent ? (
        <>
          <path d="M98 34c8-14 26-18 36-10" stroke={D} strokeWidth="1.6" strokeDasharray="3 3" fill="none" />
          <rect x="138" y="20" width="44" height="90" rx="6" fill="#fff" stroke={D} strokeWidth="3" />
          <rect x="141" y="24" width="38" height="10" rx="2" fill={G} />
          <rect x="144" y="40" width="32" height="18" rx="2" fill="#EEF6F1" />
          <rect x="147" y="50" width="20" height="2" rx="1" fill={G} />
          <circle cx="160" cy="76" r="9" fill={G} />
          <path d="M155.5 76l3 3 6-6" stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="148" y="91" width="24" height="3" rx="1.5" fill={D} />
          <rect x="120" y="90" width="14" height="12" rx="2" fill="#fff" stroke={G} strokeWidth="1.6" />
          <path d="M123.5 96l2.5 2.5 5-5" stroke={G} strokeWidth="1.6" fill="none" />
        </>
      ) : (
        <>
          <path d="M128 24c4-8 12-10 18-8" stroke={D} strokeWidth="1.6" strokeDasharray="3 3" fill="none" />
          <rect x="140" y="20" width="42" height="84" rx="6" fill="#fff" stroke={D} strokeWidth="3" />
          <rect x="148" y="34" width="26" height="14" rx="2" fill="#DCEDE3" />
          <circle cx="161" cy="70" r="10" fill={G} />
          <path d="M156 70l3.5 3.5 6.5-6.5" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </svg>
  )
}

export function PhoneSms() {
  return (
    <svg viewBox="52 8 116 126" role="img" aria-label="Phone showing the SMS code">
      <rect x="54" y="128" width="112" height="4" rx="2" fill={F} />
      <rect x="86" y="10" width="48" height="102" rx="6" fill={D} />
      <rect x="91" y="16" width="38" height="90" rx="3" fill="#fff" />
      <rect x="97" y="26" width="26" height="4" rx="2" fill="#DCEDE3" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={97 + i * 4.6} y="42" width="3.4" height="7" rx="1" fill={i < 3 ? D : S} />
      ))}
      <rect x="97" y="62" width="26" height="9" rx="3" fill={O} />
    </svg>
  )
}

export function TaskBoard() {
  const rows = [
    { y: 34, c: G, on: true },
    { y: 56, c: O, on: false },
    { y: 78, c: D, on: false },
    { y: 100, c: L, on: false },
  ]
  return (
    <svg viewBox="52 7 116 127" role="img" aria-label="Clipboard with a list of work">
      <rect x="54" y="128" width="112" height="4" rx="2" fill={F} />
      <rect x="66" y="16" width="88" height="110" rx="8" fill="#fff" stroke={D} strokeWidth="3" />
      <rect x="92" y="9" width="36" height="12" rx="4" fill={O} />
      {rows.map((r) => (
        <g key={r.y}>
          {r.on && <rect x="72" y={r.y - 3} width="76" height="18" rx="4" fill="#EEF6F1" />}
          <rect x="77" y={r.y} width="12" height="12" rx="3" fill={r.c} />
          <rect x="95" y={r.y + 2} width={r.on ? 32 : 36} height="3" rx="1.5" fill={r.on ? D : S} />
          <rect x="95" y={r.y + 8} width="24" height="2.5" rx="1.25" fill={F} />
          {r.on && (
            <>
              <circle cx="140" cy={r.y + 6} r="5.5" fill={G} />
              <path d={`M137.5 ${r.y + 6}l1.8 1.8 3.4-3.4`} stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </>
          )}
        </g>
      ))}
    </svg>
  )
}

/** "Account ready": the shop with an OPEN sign, a tick badge and a little confetti. */
export function ShopOpen() {
  return (
    <svg viewBox="30 0 168 133" role="img" aria-label="Your shop is open">
      <ellipse cx="110" cy="128" rx="74" ry="3" fill={F} />
      <rect x="54" y="52" width="112" height="74" fill="#EEF1EF" />
      <path d="M44 30h132l8 24H36z" fill={D} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <path key={i} d={`M${50 + i * 18} 30h9l-2 24h-9z`} fill="#fff" />
      ))}
      <path d="M36 54c0 6 6 9 10 9s10-3 10-9 6 9 12 9 10-3 10-9 6 9 12 9 10-3 10-9 6 9 12 9 10-3 10-9 6 9 12 9 10-3 10-9 6 9 12 9 10-3 10-9 6 9 12 9 8-3 8-9z" fill={D} />
      <rect x="66" y="76" width="26" height="40" fill="#fff" />
      <rect x="70" y="80" width="9" height="32" fill={O} />
      <rect x="81" y="80" width="9" height="32" fill={G} />
      <rect x="118" y="72" width="34" height="54" fill={D} />
      <circle cx="146" cy="100" r="2" fill={O} />
      <path d="M128 72l7-6 7 6" fill="none" stroke={S} strokeWidth="1.5" />
      <rect x="123" y="78" width="24" height="11" rx="2.5" fill={Y} />
      <text x="135" y="86.2" textAnchor="middle" fontSize="7" fontWeight="800" fill={D} fontFamily="Manrope, sans-serif">OPEN</text>
      <rect x="44" y="124" width="132" height="4" rx="2" fill={S} />
      <circle cx="178" cy="22" r="13" fill={G} />
      <path d="M172 22.5l4 4 8-8.5" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="40" y="10" width="6" height="3" rx="1.5" fill={O} transform="rotate(-30 43 11)" />
      <circle cx="62" cy="6" r="2.5" fill={L} />
      <rect x="150" y="4" width="6" height="3" rx="1.5" fill={Y} transform="rotate(25 153 5)" />
      <circle cx="194" cy="46" r="2" fill={O} />
      <rect x="32" y="34" width="5" height="3" rx="1.5" fill={G} transform="rotate(40 34 35)" />
    </svg>
  )
}
