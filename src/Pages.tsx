import { useState, type ReactNode } from 'react'
import * as I from './components/Icons'
import { ORDERS, PAYMENTS, inr, lakh } from './dashData'
import './pages.css'

// Demo pages built from the Figma suggestion screens. Payments reuse the Overview data,
// so the totals agree with the "Pending payments" card.

type T = (s: string) => string
type Notify = (m: string) => void
const wa = (text: string) => 'https://wa.me/?text=' + encodeURIComponent(text)
const initials = (s: string) => s.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase()
const TINTS: [string, string][] = [['#dcefe4', '#1f7a4d'], ['#fde6c8', '#8f5406'], ['#dfe8f8', '#2459a8'], ['#ece3f6', '#6b4aa0'], ['#f9dede', '#b3261e']]
const tint = (s: string) => TINTS[[...s].reduce((n, c) => n + c.charCodeAt(0), 0) % TINTS.length]

function Ava({ name }: { name: string }) {
  const [bg, fg] = tint(name)
  return <span className="pg-ava" style={{ background: bg, color: fg }} aria-hidden="true">{initials(name)}</span>
}

function Head({ title, sub, children }: { title: string; sub: string; children?: ReactNode }) {
  return (
    <div className="pg-head">
      <div><h1>{title}</h1><p>{sub}</p></div>
      {children && <div className="pg-actions">{children}</div>}
    </div>
  )
}

function Chips<K extends string>({ items, value, onChange, label }: { items: [K, string][]; value: K; onChange: (k: K) => void; label: string }) {
  return (
    <div className="pg-chips" role="group" aria-label={label}>
      {items.map(([k, l]) => (
        <button key={k} aria-pressed={value === k} onClick={() => onChange(k)}>{l}</button>
      ))}
    </div>
  )
}

type Tone = 'green' | 'amber' | 'red' | 'blue' | 'grey' | 'purple'
const Pill = ({ tone, children }: { tone: Tone; children: ReactNode }) => <span className={`pg-pill ${tone}`}><i />{children}</span>

function Dress({ hex }: { hex: string }) {
  return (
    <span className="pg-thumb">
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <path d="M15 6h10l2.4 5.5-3.4 3.3 6.5 19.2H9.5L16 14.8l-3.4-3.3z" fill={hex} stroke={hex === '#f4f1ea' ? '#d8d3c8' : 'none'} />
      </svg>
    </span>
  )
}

/* ---------------- Products (Stock + Catalogue) ---------------- */

const SIZES = ['S', 'M', 'L', 'XL', 'XXL'] as const
type Design = { code: string; name: string; colour: string; hex: string; cat: string; rate: number; sizes: (number | null)[] }
const DESIGNS: Design[] = [
  { code: 'KT-101', name: 'Cotton kurti', colour: 'Navy', hex: '#2f4f8f', cat: 'Kurtis', rate: 420, sizes: [60, 80, 90, 70, 40] },
  { code: 'KT-102', name: 'Cotton kurti', colour: 'Mustard', hex: '#d98b1c', cat: 'Kurtis', rate: 420, sizes: [40, 55, 50, 45, 20] },
  { code: 'GW-210', name: 'Rayon gown', colour: 'Maroon', hex: '#7a2333', cat: 'Gowns', rate: 780, sizes: [null, 30, 36, 30, null] },
  { code: 'GW-214', name: 'Net gown', colour: 'Peach', hex: '#e8a383', cat: 'Gowns', rate: 950, sizes: [null, 4, 0, 4, null] },
  { code: 'KT-118', name: 'Printed A-line kurti', colour: 'Teal', hex: '#1f7f7a', cat: 'Kurtis', rate: 520, sizes: [35, 45, 40, 30, null] },
  { code: 'TP-305', name: 'Chiffon top', colour: 'Lavender', hex: '#a98bd3', cat: 'Tops', rate: 360, sizes: [0, 0, 0, null, null] },
  { code: 'AN-402', name: 'Anarkali', colour: 'Bottle green', hex: '#1f5c40', cat: 'Anarkali', rate: 1150, sizes: [null, 20, 18, 16, 10] },
  { code: 'KT-103', name: 'Cotton kurti', colour: 'White', hex: '#f4f1ea', cat: 'Kurtis', rate: 400, sizes: [90, 100, 110, 80, 40] },
]
const total = (d: Design) => d.sizes.reduce<number>((s, n) => s + (n ?? 0), 0)
const ALL_PCS = DESIGNS.reduce((s, d) => s + total(d), 0)

export function StockPage({ t, notify }: { t: T; notify: Notify }) {
  const [only, setOnly] = useState<'all' | 'short'>('all')
  const short = (d: Design) => d.sizes.some((n) => n !== null && n < 10)
  const rows = only === 'all' ? DESIGNS : DESIGNS.filter(short)
  const low = DESIGNS.flatMap((d) => d.sizes).filter((n) => n !== null && n > 0 && n < 10).length
  const out = DESIGNS.flatMap((d) => d.sizes).filter((n) => n === 0).length
  return (
    <div className="pg">
      <Head title={t('Stock')} sub="Updated today, 9:00 AM · Kottakkal godown">
        <button className="pbtn light" onClick={() => notify('Stock list download is coming soon.')}><I.Download size={16} /> Download list</button>
        <a className="pbtn dark" target="_blank" rel="noreferrer"
          href={wa(`Hi office, please refill: ${DESIGNS.filter(short).map((d) => `${d.name} ${d.colour} (${d.code})`).join(', ')}.`)}>Ask office to refill</a>
      </Head>
      <section className="pg-card">
        <div className="pg-card-head">
          <h2>Stock by size <span className="pg-muted">· {ALL_PCS.toLocaleString('en-IN')} pcs in {DESIGNS.length} designs</span></h2>
          <Chips label="Show" value={only} onChange={setOnly}
            items={[['all', `All ${DESIGNS.length}`], ['short', `Low or out ${DESIGNS.filter(short).length}`]]} />
        </div>
        <p className="pg-legend"><span className="lg low" /> Low (under 10): {low} sizes <span className="lg out" /> Out of stock: {out} sizes</p>
        <div className="pg-scroll">
          <table className="pg-tbl stock">
            <thead><tr><th>Design</th>{SIZES.map((s) => <th key={s} className="c">{s}</th>)}<th className="r">Total</th></tr></thead>
            <tbody>
              {rows.map((d) => (
                <tr key={d.code}>
                  <td><div className="pg-prod"><Dress hex={d.hex} /><div><b>{d.name}, {d.colour}</b><span>{d.code}</span></div></div></td>
                  {d.sizes.map((n, i) => (
                    <td key={i} className="c">
                      {n === null ? <span className="pg-dash">–</span>
                        : <span className={`pg-size ${n === 0 ? 'out' : n < 10 ? 'low' : ''}`}>{n}</span>}
                    </td>
                  ))}
                  <td className="r"><b>{total(d)} pcs</b></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export function CataloguePage({ t, notify }: { t: T; notify: Notify }) {
  const cats = ['All', ...Array.from(new Set(DESIGNS.map((d) => d.cat)))]
  const [cat, setCat] = useState('All')
  const [q, setQ] = useState('')
  const [picked, setPicked] = useState<string[]>([])
  const rows = DESIGNS.filter((d) => (cat === 'All' || d.cat === cat) && (`${d.name} ${d.colour} ${d.code}`).toLowerCase().includes(q.toLowerCase()))
  const share = (picked.length ? DESIGNS.filter((d) => picked.includes(d.code)) : rows)
  const toggle = (c: string) => setPicked(picked.includes(c) ? picked.filter((x) => x !== c) : [...picked, c])
  return (
    <div className="pg">
      <Head title={t('Catalogue')} sub={`${DESIGNS.length} designs · wholesale rates`}>
        <label className="pg-search"><I.Search size={16} /><input placeholder="Search design or code…" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <a className="pbtn dark" target="_blank" rel="noreferrer" onClick={() => notify(`Sharing ${share.length} designs on WhatsApp`)}
          href={wa(`Threadora wholesale rates:\n${share.map((d) => `${d.name}, ${d.colour} (${d.code}) – ${inr(d.rate)}`).join('\n')}`)}>
          <I.WhatsApp size={16} /> {picked.length ? `Share ${picked.length}` : 'Share to WhatsApp'}
        </a>
      </Head>
      <Chips label="Category" value={cat} onChange={setCat}
        items={cats.map((c) => [c, `${c} ${c === 'All' ? DESIGNS.length : DESIGNS.filter((d) => d.cat === c).length}`] as [string, string])} />
      <section className="pg-card">
        <div className="pg-card-head"><h2>Designs</h2>{picked.length > 0 && <button className="more" onClick={() => setPicked([])}>Clear {picked.length} selected</button>}</div>
        <div className="pg-scroll">
          <table className="pg-tbl">
            <thead><tr><th className="w-ck"><span className="sr">Select</span></th><th>Design</th><th>Code</th><th>Sizes</th><th>Colour</th><th>Rate</th><th>Stock</th></tr></thead>
            <tbody>
              {rows.map((d) => {
                const n = total(d)
                const sz = SIZES.filter((_, i) => d.sizes[i] !== null)
                return (
                  <tr key={d.code}>
                    <td className="w-ck"><input type="checkbox" className="pg-ck" checked={picked.includes(d.code)} onChange={() => toggle(d.code)} aria-label={`Select ${d.name}, ${d.colour}`} /></td>
                    <td><div className="pg-prod"><Dress hex={d.hex} /><b>{d.name}, {d.colour}</b></div></td>
                    <td className="pg-muted">{d.code}</td>
                    <td>{sz[0]}–{sz[sz.length - 1]}</td>
                    <td><span className="pg-colour"><i style={{ background: d.hex }} />{d.colour}</span></td>
                    <td><b>{inr(d.rate)}</b></td>
                    <td>{n === 0 ? <Pill tone="red">Out of stock</Pill> : n < 10 ? <Pill tone="amber">{n} left</Pill> : `${n} pcs`}</td>
                  </tr>
                )
              })}
              {rows.length === 0 && <tr><td colSpan={7} className="pg-empty">No design matches “{q}”.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

/* ---------------- Payments ---------------- */

const BILLS: Record<string, { bill: string; town: string }> = {
  'Lakshmi Textiles': { bill: 'BL-2218', town: 'Kottakkal' },
  'Noor Boutique': { bill: 'BL-2231', town: 'Kottakkal' },
  'Anu Garments': { bill: 'BL-2240', town: 'Tirur' },
  'Green Hanger': { bill: 'BL-2246', town: 'Manjeri' },
  'Star Kurtis': { bill: 'BL-2249', town: 'Manjeri' },
  'Rose Fabrics': { bill: 'BL-2251', town: 'Tirur' },
}

export function PaymentsPage({ t, notify }: { t: T; notify: Notify }) {
  const [f, setF] = useState<'all' | 'late' | 'week'>('all')
  const [sent, setSent] = useState<string[]>([])
  const sorted = [...PAYMENTS].sort((a, b) => a.days - b.days)
  const late = sorted.filter((x) => x.days < 0)
  const week = sorted.filter((x) => x.days >= 0 && x.days <= 7)
  const rows = f === 'late' ? late : f === 'week' ? week : sorted
  const sum = (l: typeof sorted) => l.reduce((s, x) => s + x.amount, 0)
  return (
    <div className="pg">
      <Head title={t('Payments')} sub={`${sorted.length} shops have bills to pay`}>
        <button className="pbtn light" onClick={() => notify('Statement download is coming soon.')}><I.Download size={16} /> Download statement</button>
        <button className="pbtn dark" onClick={() => notify('Recording a payment is the next form we build.')}><I.Plus size={16} /> Record payment</button>
      </Head>
      <div className="pg-kpis">
        <div className="pg-kpi dark"><span>To collect</span><b>{inr(sum(sorted))}</b><small>from {sorted.length} shops</small></div>
        <div className="pg-kpi"><span>Due this week</span><b className="amber">{inr(sum(week))}</b><small>{week.length} shops</small></div>
        <div className="pg-kpi"><span>Late</span><b className="red">{late.length} shops</b><small>{inr(sum(late))} overdue</small></div>
      </div>
      <section className="pg-card">
        <div className="pg-card-head">
          <h2>Bills to collect</h2>
          <Chips label="Filter" value={f} onChange={setF} items={[['all', `All ${sorted.length}`], ['late', `Late ${late.length}`], ['week', `This week ${week.length}`]]} />
        </div>
        <div className="pg-scroll">
          <table className="pg-tbl">
            <thead><tr><th>Shop</th><th>Bill</th><th>Amount</th><th>Status</th><th className="r"><span className="sr">Action</span></th></tr></thead>
            <tbody>
              {rows.map((x) => {
                const b = BILLS[x.shop] ?? { bill: '—', town: '' }
                const done = sent.includes(x.shop)
                return (
                  <tr key={x.shop}>
                    <td><div className="pg-prod"><Ava name={x.shop} /><div><b>{x.shop}</b><span>{b.town}</span></div></div></td>
                    <td className="pg-muted">{b.bill}</td>
                    <td><b>{inr(x.amount)}</b></td>
                    <td>{x.days < 0 ? <Pill tone="red">{-x.days} {-x.days === 1 ? 'day' : 'days'} late</Pill>
                      : x.days <= 3 ? <Pill tone="amber">Due in {x.days} days</Pill> : <Pill tone="grey">Due in {x.days} days</Pill>}</td>
                    <td className="r">
                      {done ? <span className="reminded"><I.Check size={14} /> {t('Reminded')}</span>
                        : <a className="pbtn sm light" target="_blank" rel="noreferrer"
                            onClick={() => { setSent([...sent, x.shop]); notify(`WhatsApp reminder ready for ${x.shop}`) }}
                            href={wa(`Hi ${x.shop}, a reminder from Threadora: bill ${b.bill} for ${inr(x.amount)} is ${x.days < 0 ? `${-x.days} days overdue` : `due in ${x.days} days`}. Thank you!`)}>
                            {t('Remind')}
                          </a>}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

/* ---------------- Enquiries ---------------- */

type Via = 'WhatsApp' | 'Phone call' | 'Shop visit'
const ENQ: { shop: string; town: string; ask: string; meta: string; via: Via; when: string; fresh?: boolean }[] = [
  { shop: 'Fathima Fashions', town: 'Tirur', ask: 'Wants the new gown catalogue', meta: 'Gowns · about 50 pcs · M–XL', via: 'WhatsApp', when: '10 min ago', fresh: true },
  { shop: 'Star Kurtis', town: 'Manjeri', ask: 'Asked the rate for Cotton kurti, Navy', meta: 'Kurtis · 120 pcs · S–XXL', via: 'Phone call', when: '35 min ago', fresh: true },
  { shop: 'Zainab Collections', town: 'Kondotty', ask: 'Wants Anarkali in 3 colours', meta: 'Anarkali · 60 pcs', via: 'Shop visit', when: '1 hr ago' },
  { shop: 'Malabar Trends', town: 'Perinthalmanna', ask: 'Asked for a 50 pcs sample', meta: 'Kurtis · 50 pcs', via: 'WhatsApp', when: 'Yesterday' },
  { shop: 'Amina Boutique', town: 'Valanchery', ask: 'Asked for the size chart', meta: 'Gowns · size chart', via: 'Phone call', when: 'Yesterday' },
  { shop: 'Rahma Textiles', town: 'Tanur', ask: 'Asked about cash on delivery', meta: 'Delivery query', via: 'WhatsApp', when: '2 days ago' },
]

export function EnquiriesPage({ t, notify }: { t: T; notify: Notify }) {
  const [f, setF] = useState<'all' | 'new' | Via>('all')
  const [done, setDone] = useState<string[]>([])
  const list = ENQ.filter((x) => !done.includes(x.shop))
  const rows = list.filter((x) => f === 'all' || (f === 'new' ? x.fresh : x.via === f))
  const n = (v: Via) => list.filter((x) => x.via === v).length
  const tone: Record<Via, Tone> = { 'WhatsApp': 'green', 'Phone call': 'blue', 'Shop visit': 'purple' }
  return (
    <div className="pg">
      <Head title={t('Enquiries')} sub={`${list.length} shops are waiting for a reply`}>
        <Chips label="Filter" value={f} onChange={setF}
          items={[['all', `All ${list.length}`], ['new', `New ${list.filter((x) => x.fresh).length}`], ['WhatsApp', `WhatsApp ${n('WhatsApp')}`], ['Phone call', `Calls ${n('Phone call')}`], ['Shop visit', `Visits ${n('Shop visit')}`]]} />
        <button className="pbtn dark" onClick={() => notify('Adding an enquiry is the next form we build.')}><I.Plus size={16} /> Add enquiry</button>
      </Head>
      <section className="pg-card flush">
        {rows.length === 0 && <p className="pg-empty">No enquiries here. Nice work!</p>}
        <ul className="pg-list">
          {rows.map((x) => (
            <li key={x.shop} className={x.fresh ? 'fresh' : ''}>
              <Ava name={x.shop} />
              <div className="grow">
                <p className="who"><b>{x.shop}</b> <span>· {x.town}</span>{x.fresh && <i className="dot" aria-label="new" />}</p>
                <p className="ask">{x.ask}</p>
                <p className="meta">{x.meta} <Pill tone={tone[x.via]}>{x.via}</Pill></p>
              </div>
              <div className="side">
                <span className="when">{x.when}</span>
                <div className="btns">
                  <a className="pbtn sm light" target="_blank" rel="noreferrer" href={wa(`Hi ${x.shop}, thank you for your enquiry. `)}>Reply</a>
                  <button className="pbtn sm dark" onClick={() => { setDone([...done, x.shop]); notify(`${x.shop} moved to Orders as a new order`) }}>{t('Make order')}</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

/* ---------------- Dispatch: Delivery + Washing tabs ---------------- */

// The van route matches the Figma Dispatch screen. Bus and courier parcels come from the
// same orders as the Overview "To dispatch today" card.
type Stop = { k: string; shop: string; town: string; pcs?: number; time: string; x: number; y: number; side: 'r' | 'b' | 'l' }
const STOPS: Stop[] = [
  { k: 'G', shop: 'Godown', town: 'Kottakkal', time: '9:00', x: 330, y: 42, side: 'r' },
  { k: '01', shop: 'Fathima Fashions', town: 'Tirur', pcs: 120, time: '9:40', x: 180, y: 112, side: 'b' },
  { k: '02', shop: 'Mehar Boutique', town: 'Valanchery', pcs: 100, time: '10:30', x: 500, y: 118, side: 'r' },
  { k: '03', shop: 'Safa Fashions', town: 'Kuttippuram', pcs: 90, time: '11:15', x: 420, y: 165, side: 'r' },
  { k: '04', shop: 'Bismi Fashions', town: 'Edappal', pcs: 40, time: '12:00', x: 372, y: 205, side: 'r' },
  { k: '05', shop: 'Sana Collections', town: 'Ponnani', pcs: 120, time: '1:00', x: 192, y: 226, side: 'l' },
]
const VAN_PCS = STOPS.reduce((s, x) => s + (x.pcs ?? 0), 0)

function RouteMap({ reached }: { reached: number }) {
  const W = 632, H = 263
  const line = (a: Stop, b: Stop) => `M${a.x} ${a.y} L${b.x} ${b.y}`
  const done = STOPS.slice(0, reached).map((s, i, arr) => (i ? line(arr[i - 1], s) : '')).join(' ')
  const todo = STOPS.slice(Math.max(reached - 1, 0)).map((s, i, arr) => (i ? line(arr[i - 1], s) : '')).join(' ')
  const last = STOPS[reached - 1], next = STOPS[reached]
  return (
    <div className="pg-route">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Van route map. ${reached - 1} of ${STOPS.length - 1} shops done.`}>
        <rect width={W} height={H} fill="#edf1eb" />
        <path d={`M0 0 L104 0 C116 80 128 170 150 ${H} L0 ${H} Z`} fill="#dceaf0" />
        <path d={`M${W} 150 C540 148 470 176 410 184 C320 196 240 214 146 236`} fill="none" stroke="#cfe3ea" strokeWidth="7" strokeLinecap="round" />
        <g fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round">
          <path d={`M150 0 C164 90 172 170 202 ${H}`} />
          <path d={`M330 0 L330 42 C380 70 450 90 500 118 L${W} 128`} />
          <path d="M180 112 C240 80 290 60 330 42" />
          <path d={`M500 118 C470 140 440 152 420 165 C400 180 385 195 372 205 L360 ${H}`} />
          <path d="M372 205 C300 210 240 220 192 226" />
          <path d="M0 60 C80 70 130 95 180 112" />
          <path d={`M420 165 C470 200 520 230 560 ${H}`} />
        </g>
        {todo && <path d={todo} fill="none" stroke="#1f7a4d" strokeWidth="2.5" strokeDasharray="6 6" strokeLinecap="round" opacity=".75" />}
        {done && <path d={done} fill="none" stroke="#1f7a4d" strokeWidth="3.5" strokeLinecap="round" />}
        {STOPS.map((s, i) => {
          const state = i < reached ? 'done' : i === reached ? 'next' : 'todo'
          const lw = s.town === 'Kottakkal' ? 54 : s.town.length * 6.3 + 14
          const lx = s.side === 'r' ? s.x + 18 : s.side === 'l' ? s.x - 18 - lw : s.x - lw / 2
          const ly = s.side === 'b' ? s.y + 17 : s.y - 9
          return (
            <g key={s.k} className={`stop ${state}`}>
              <rect x={lx} y={ly} width={lw} height={18} rx={5} className="lbl" />
              <text x={lx + lw / 2} y={ly + 12.5} textAnchor="middle" className="lt">{i === 0 ? 'Godown' : s.town}</text>
              <circle cx={s.x} cy={s.y} r={13} className="dot" />
              <text x={s.x} y={s.y + 4} textAnchor="middle" className="dt">{s.k}</text>
            </g>
          )
        })}
      </svg>
      <p className="pg-van"><i />{next ? `Van left ${last.town} · next ${next.shop}, ${next.time}` : 'All shops done · van going back to Kottakkal'}</p>
    </div>
  )
}

function DeliveryTab({ notify }: { notify: Notify }) {
  const today = ORDERS.filter((x) => x.dispatch)
  const [reached, setReached] = useState(2)
  const [done, setDone] = useState<string[]>([])
  const shopsDone = reached - 1
  return (
    <div className="pg-dl">
      <section className="pg-card">
        <div className="pg-card-head"><h2>Today's van route</h2></div>
        <div className="pg-driver">
          <Ava name="Shaji K" /><div className="grow"><b>Shaji K · Driver</b><span>Van KL-10 AB 4521 · left 9:00 AM</span></div>
          <a className="pbtn sm light" href="tel:+910000000000"><I.Phone size={14} /> Call</a>
        </div>
        <ol className="pg-stops">
          {STOPS.map((s, i) => {
            const state = i < reached ? 'done' : i === reached ? 'next' : 'todo'
            return (
              <li key={s.k} className={state}>
                <span className="n">{s.k}</span>
                <div className="grow"><b>{s.shop}</b><span>{s.town}{s.pcs ? ` · ${s.pcs} pcs` : ''}</span></div>
                <span className="tm">{s.time}</span>
                {state === 'done' ? <span className="ok" aria-label="Done"><I.Check size={14} /></span>
                  : state === 'next' ? <button className="pg-next" onClick={() => { setReached(reached + 1); notify(`${s.shop} marked as delivered`) }}>Delivered?</button>
                  : <span className="ok blank" />}
              </li>
            )
          })}
        </ol>
      </section>
      <div className="pg-col">
        <section className="pg-card">
          <div className="pg-card-head">
            <h2>Route map</h2>
            <p className="pg-tags">
              <span className="pg-tag">{STOPS.length - 1} stops</span><span className="pg-tag">{VAN_PCS} pcs</span>
              <span className="pg-tag green">{shopsDone} of {STOPS.length - 1} done</span>
            </p>
          </div>
          <RouteMap reached={reached} />
        </section>
        <section className="pg-card">
          <div className="pg-card-head"><h2>Bus & courier parcels</h2><span className="pg-muted">{done.length} of {today.length} handed over</span></div>
          <ul className="pg-rows tight">
            {today.map((x) => {
              const ok = done.includes(x.id)
              return (
                <li key={x.id} className={ok ? 'done' : ''}>
                  <span className="pg-ic">{x.dispatch === 'bus' ? <I.Truck size={16} /> : <I.Box size={16} />}</span>
                  <div className="grow"><b>{x.shop}</b><span>{x.town} · {x.pcs} pcs · {x.dispatch === 'bus' ? 'KSRTC bus, 4 PM' : 'DTDC courier'}</span></div>
                  {ok ? <Pill tone="green">Handed over</Pill>
                    : <button className="pbtn sm light" onClick={() => { setDone([...done, x.id]); notify(`${x.shop} marked as handed over`) }}>Hand over</button>}
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </div>
  )
}

// The two Overview orders that wait for washing batch K-204.
const WAITING = ORDERS.filter((x) => x.note.includes('K-204'))
const UPDATES = [
  { when: '20 min ago', what: 'Crossed Nagpur toll plaza', now: true },
  { when: 'Today, 6:10 AM', what: 'Driver stopped for breakfast · Adilabad' },
  { when: 'Sun, 7:40 PM', what: 'Reached Hyderabad · 1,120 km done' },
  { when: 'Sat, 2:15 PM', what: 'Passed Bengaluru' },
  { when: 'Fri, 6:00 PM', what: 'Loaded at Kottakkal godown · 24 bundles' },
]

function WashingTab({ notify }: { notify: Notify }) {
  const [told, setTold] = useState(false)
  const [more, setMore] = useState(false)
  const msg = 'Hi, an update from Threadora: the washing batch for your order is running 6 hours late because of traffic. It now reaches Kottakkal on 19 Dec, one day later. Sorry for the wait!'
  return (
    <>
      <div className={`pg-alert ${told ? 'ok' : ''}`} role={told ? 'status' : 'alert'}>
        <span className="aic">{told ? <I.Check size={18} /> : <I.Clock size={18} />}</span>
        <p>{told
          ? <span><b>{WAITING.length} shops told.</b> They got a WhatsApp update about the delay.</span>
          : <><span><b>#K-204 is running 6 hours late.</b> Slow traffic after Nagpur.</span><small>New time: Thu 10 Dec, around 8 PM · Back in Kottakkal now 19 Dec, not 18 Dec</small></>}</p>
        {!told && <a className="pbtn sm dark" target="_blank" rel="noreferrer" href={wa(msg)} onClick={() => { setTold(true); notify(`WhatsApp message ready for ${WAITING.length} shops`) }}>Tell {WAITING.length} waiting shops</a>}
      </div>
      <div className="pg-ship">
        <div className="pg-col">
          <section className="pg-card">
            <div className="pg-card-head"><h2 className="big">#K-204</h2><Pill tone="amber">On the way</Pill></div>
            <div className="pg-trip"><b>2,860 km</b><b>6 days</b><b>Thu, 10 Dec</b></div>
            <div className="pg-bar" role="progressbar" aria-valuenow={57} aria-valuemin={0} aria-valuemax={100} aria-label="Trip done"><i style={{ width: '57%' }} /></div>
            <ul className="pg-legs">
              <li><i className="g" /><div><b>Kottakkal, Kerala</b><span>Left Fri 4 Dec, 6:00 PM</span></div></li>
              <li><i className="a" /><div><b>Ludhiana, Punjab</b><span>Ludhiana Wash House</span></div></li>
            </ul>
          </section>
          <section className="pg-card">
            <div className="pg-card-head"><h2>Shops waiting for this batch</h2></div>
            <ul className="pg-rows tight">
              {WAITING.map((w) => (
                <li key={w.id}>
                  <Ava name={w.shop} />
                  <div className="grow"><b>{w.shop}</b><span>#{w.id} · {w.pcs} pcs · {w.town}</span></div>
                  <Pill tone={told ? 'green' : 'red'}>{told ? 'Told' : 'Will be late'}</Pill>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <section className="pg-card">
          <div className="pg-card-head wrap">
            <h2>Truck PB-10 HK 4421 <span className="pg-amber">· near Nagpur</span></h2>
            <div className="pg-driver bare">
              <Ava name="Gurpreet Singh" /><div className="grow"><b>Gurpreet Singh</b><span>Driver · Punjab Roadlines</span></div>
              <a className="pbtn sm dark" href="tel:+910000000000"><I.Phone size={14} /> Call</a>
            </div>
          </div>
          <img className="pg-map" src="/shipment-map.svg" alt="Route map from Kottakkal to Ludhiana. The truck is near Nagpur, about 1,640 km done." />
          <ul className="pg-updates">
            {(more ? UPDATES : UPDATES.slice(0, 3)).map((u) => (
              <li key={u.when} className={u.now ? 'now' : ''}><i /><span className="w">{u.when}</span><span>{u.what}</span></li>
            ))}
          </ul>
          <button className="more" onClick={() => setMore(!more)}>{more ? 'Show less' : 'Show all updates'}</button>
        </section>
      </div>
    </>
  )
}

export function DispatchPage({ t, notify }: { t: T; notify: Notify }) {
  const [tab, setTab] = useState<'delivery' | 'washing'>('delivery')
  return (
    <div className="pg">
      <div className="pg-head">
        <div>
          <h1>{t('Dispatch')}</h1>
          <div className="pg-tabs flat" role="tablist" aria-label="Dispatch">
            <button role="tab" aria-selected={tab === 'delivery'} onClick={() => setTab('delivery')}>{t('Delivery')}</button>
            <button role="tab" aria-selected={tab === 'washing'} onClick={() => setTab('washing')}>{t('Washing')} <span className="late">1 late</span></button>
          </div>
        </div>
        {tab === 'washing' && <div className="pg-actions"><button className="pbtn dark" onClick={() => notify('Adding a shipment is the next form we build.')}><I.Plus size={16} /> New shipment</button></div>}
      </div>
      {tab === 'delivery' ? <DeliveryTab notify={notify} /> : <WashingTab notify={notify} />}
    </div>
  )
}

/* ---------------- Shops ---------------- */

const SHOP_ORDERS = [
  { id: 'TH-1065', date: '4 Dec', pcs: 180, amount: 126000, state: ['amber', 'Waiting for washing'] as [Tone, string] },
  { id: 'TH-0987', date: '28 Nov', pcs: 150, amount: 98500, state: ['grey', 'Delivered'] as [Tone, string] },
  { id: 'TH-0931', date: '10 Nov', pcs: 200, amount: 132000, state: ['grey', 'Delivered'] as [Tone, string] },
  { id: 'TH-0876', date: '24 Oct', pcs: 90, amount: 61200, state: ['grey', 'Delivered'] as [Tone, string] },
  { id: 'TH-0815', date: '2 Oct', pcs: 140, amount: 92000, state: ['grey', 'Delivered'] as [Tone, string] },
]

export function ShopsPage({ t }: { t: T }) {
  const [tab, setTab] = useState<'orders' | 'payments' | 'messages'>('orders')
  const due = PAYMENTS.find((x) => x.shop === 'Lakshmi Textiles')
  return (
    <div className="pg">
      <p className="pg-crumb">{t('Shops')} › <b>Lakshmi Textiles</b></p>
      <div className="pg-shop">
        <div className="pg-col">
          <section className="pg-card">
            <div className="pg-shophead"><Ava name="Lakshmi Textiles" /><div className="grow"><h2>Lakshmi Textiles</h2><span>Kottakkal, Malappuram</span></div></div>
            <p className="pg-tags"><Pill tone="green">Regular buyer</Pill><span className="pg-tag">Kurtis, Gowns</span></p>
            <dl className="pg-facts">
              <div><dt>Owner</dt><dd>Abdul Rasheed</dd></div>
              <div><dt>Phone</dt><dd><a href="tel:+919847012345">+91 98470 12345</a></dd></div>
              <div><dt>Credit limit</dt><dd>{inr(200000)}</dd></div>
              <div><dt>Payment terms</dt><dd>15 days</dd></div>
              <div><dt>Buying since</dt><dd>2021</dd></div>
            </dl>
          </section>
          <section className="pg-card">
            <div className="pg-card-head"><h2>Notes</h2></div>
            <p className="pg-note">Likes new gown designs first. Send by KSRTC bus to Kottakkal stand.</p>
          </section>
        </div>
        <section className="pg-card">
          <div className="pg-tabs" role="tablist">
            {([['orders', 'Orders', 12], ['payments', 'Payments', 4], ['messages', 'Messages', 9]] as const).map(([k, l, n]) => (
              <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>{l} <span>{n}</span></button>
            ))}
          </div>
          <div className="pg-mini">
            <div><span>Orders this year</span><b>12</b></div>
            <div><span>To pay</span><b className={due && due.days < 0 ? 'red' : ''}>{due ? inr(due.amount) : '₹0'}</b></div>
            <div><span>Last order</span><b>4 Dec</b></div>
          </div>
          {tab === 'orders' ? (
            <div className="pg-scroll">
              <table className="pg-tbl">
                <thead><tr><th>Order</th><th>Date</th><th>Pieces</th><th>Amount</th><th>Status</th></tr></thead>
                <tbody>
                  {SHOP_ORDERS.map((o) => (
                    <tr key={o.id}><td><b>#{o.id}</b></td><td>{o.date}</td><td>{o.pcs} pcs</td><td><b>{inr(o.amount)}</b></td><td><Pill tone={o.state[0]}>{o.state[1]}</Pill></td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : tab === 'payments' ? (
            <p className="pg-empty">{due ? `Bill BL-2218 for ${inr(due.amount)} is ${-due.days} days late.` : 'No bills due.'} Total paid this year {lakh(980000)}.</p>
          ) : (
            <p className="pg-empty">Messages with this shop open in WhatsApp. <a className="more" href={wa('Hi Lakshmi Textiles, ')} target="_blank" rel="noreferrer">Open chat</a></p>
          )}
        </section>
      </div>
    </div>
  )
}
