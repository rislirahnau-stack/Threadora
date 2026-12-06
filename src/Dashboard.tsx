import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import * as I from './components/Icons'
import { CATEGORIES, OFFICE } from './App'
import {
  ORDERS, OPEN_STAGES, PAYMENTS, PRODUCTS, STAGES, TODAY, WEEK,
  available, inr, lakh, stockStatus, type Stage,
} from './dashData'
import { translate, type Lang } from './i18n'
import { OrdersPage, type OrderFilter } from './Orders'
import './dash.css'

type Page = 'overview' | 'enquiries' | 'catalogue' | 'stock' | 'orders' | 'payments' | 'dispatch' | 'shops'
type Focus = 'orders' | 'stock' | 'payments' | 'catalogue' | null

const NAV: { id: Page; label: string; icon: ReactNode; badge?: number }[] = [
  { id: 'overview', label: 'Overview', icon: <I.Home size={19} /> },
  { id: 'enquiries', label: 'Enquiries', icon: <I.Chat size={19} />, badge: ORDERS.filter((x) => x.stage === 'enquiry').length },
  { id: 'catalogue', label: 'Catalogue', icon: <I.Tag size={19} /> },
  { id: 'stock', label: 'Stock', icon: <I.Box size={19} /> },
  { id: 'orders', label: 'Orders', icon: <I.Clipboard size={19} />, badge: ORDERS.filter((x) => OPEN_STAGES.includes(x.stage)).length },
  { id: 'payments', label: 'Payments', icon: <I.Card size={19} /> },
  { id: 'dispatch', label: 'Dispatch', icon: <I.Truck size={19} /> },
  { id: 'shops', label: 'Shops', icon: <I.Users size={19} /> },
]

const OFFICE_CHAT = 'https://wa.me/?text=' + encodeURIComponent('Hi, I need help with Threadora.')
const wa = (text: string) => 'https://wa.me/?text=' + encodeURIComponent(text)

export function Dashboard({ name, photo, cats, task }: { name: string; photo: string | null; cats: string[]; task?: Focus }) {
  const [page, setPage] = useState<Page>('overview')
  const [filter, setFilter] = useState<OrderFilter>('open')
  const [query, setQuery] = useState('')
  const [lang, setLang] = useState<Lang>('en')
  const [toast, setToast] = useState<string | null>(null)
  const t = translate(lang)

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), 3200)
    return () => clearTimeout(id)
  }, [toast])

  const first = name.trim().split(/\s+/)[0] || 'there'
  const initial = (first[0] || '?').toUpperCase()
  const picked = cats.length ? cats : ['kurtis', 'gowns']

  const openOrders = (f: OrderFilter) => { setFilter(f); setPage('orders'); window.scrollTo(0, 0) }
  const onSearch = (q: string) => { setQuery(q); if (q && page !== 'orders') { setFilter('all'); setPage('orders') } }

  return (
    <div className="dash" lang={lang === 'ml' ? 'ml' : 'en'}>
      <nav className="side" aria-label="Main">
        <div className="logo">Threadora<span className="dot">.</span></div>
        <ul>
          {NAV.map((n) => (
            <li key={n.id}>
              <button className={`nav ${page === n.id ? 'on' : ''}`} aria-current={page === n.id ? 'page' : undefined}
                onClick={() => { setPage(n.id); if (n.id === 'orders') setFilter('open'); window.scrollTo(0, 0) }}>
                {n.icon}<span className="lbl">{t(n.label)}</span>
                {n.badge ? <span className="badge">{n.badge}</span> : null}
              </button>
            </li>
          ))}
        </ul>
        <div className="helpcard">
          <b>{t('Need help?')}</b>
          <p>{t('Chat with the office on WhatsApp.')}</p>
          <a className="btn-out" href={OFFICE_CHAT} target="_blank" rel="noreferrer">{t('Chat with office')}</a>
        </div>
      </nav>

      <div className="main">
        <header className="dtop">
          <label className="dsearch">
            <I.Search size={18} />
            <span className="sr">{t('Search shop, dress or order')}</span>
            <input type="search" placeholder={t('Search shop, dress or order')} value={query} onChange={(e) => onSearch(e.target.value)} />
          </label>
          <div className="dtop-right">
            <div className="lang" role="group" aria-label="Language">
              <button aria-pressed={lang === 'en'} onClick={() => setLang('en')}>English</button>
              <span aria-hidden="true">|</span>
              <button aria-pressed={lang === 'ml'} onClick={() => setLang('ml')} lang="ml">മലയാളം</button>
            </div>
            <Bell t={t} />
            <div className="me">
              <span className="av">{photo ? <img src={photo} alt="" /> : initial}</span>
              <span className="nm">{first}</span>
            </div>
          </div>
        </header>

        <nav className="mnav" aria-label="Main">
          {NAV.map((n) => (
            <button key={n.id} className={page === n.id ? 'on' : ''} aria-current={page === n.id ? 'page' : undefined}
              onClick={() => { setPage(n.id); if (n.id === 'orders') setFilter('open') }}>
              {t(n.label)}{n.badge ? <span className="badge">{n.badge}</span> : null}
            </button>
          ))}
        </nav>

        {page === 'overview' && (
          <Overview t={t} lang={lang} first={first} picked={picked} focus={task ?? null}
            openOrders={openOrders} notify={setToast} />
        )}
        {page === 'orders' && (
          <OrdersPage filter={filter} setFilter={setFilter} query={query} setQuery={setQuery} t={t}
            onBack={() => { setQuery(''); setPage('overview') }} />
        )}
        {page !== 'overview' && page !== 'orders' && (
          <section className="soon">
            <h1>{t(NAV.find((n) => n.id === page)!.label)}</h1>
            <p>This page is being designed next. Overview and Orders work today.</p>
            <button className="btn primary" onClick={() => setPage('overview')}><I.ArrowLeft size={16} /> {t('Overview')}</button>
          </section>
        )}
      </div>

      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  )
}

function Bell({ t }: { t: (s: string) => string }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close); document.addEventListener('keydown', close)
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', close) }
  }, [open])
  return (
    <div className="bellwrap" ref={ref}>
      <button className="bell" aria-label={`${t('Notifications')}, 3 new`} aria-expanded={open} onClick={() => setOpen(!open)}>
        <I.Bell size={20} /><span className="ping" />
      </button>
      {open && (
        <div className="pop" role="dialog" aria-label={t('Notifications')}>
          <b>{t('Notifications')}</b>
          <p><I.Alert size={15} /> Washing batch K-204 is delayed. Returns Thursday.</p>
          <p><I.Card size={15} /> Lakshmi Textiles payment is 2 days overdue.</p>
          <p><I.Chat size={15} /> 2 enquiries waiting over 1 hour.</p>
        </div>
      )}
    </div>
  )
}

/* ---------------- Overview ---------------- */

function Overview({ t, lang, first, picked, focus, openOrders, notify }: {
  t: (s: string) => string; lang: Lang; first: string; picked: string[]; focus: Focus
  openOrders: (f: OrderFilter) => void; notify: (m: string) => void
}) {
  const [alert, setAlert] = useState<'open' | 'sent' | 'closed'>('open')
  const stockRef = useRef<HTMLElement>(null)
  const payRef = useRef<HTMLElement>(null)

  const hour = new Date().getHours()
  const greet = t(hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening')

  const open = ORDERS.filter((x) => OPEN_STAGES.includes(x.stage))
  const today = ORDERS.filter((x) => x.dispatch)
  const bus = today.filter((x) => x.dispatch === 'bus').length
  const due = PAYMENTS.reduce((s, x) => s + x.amount, 0)
  const overdue = PAYMENTS.filter((x) => x.days < 0).length
  const products = PRODUCTS.filter((x) => picked.includes(x.cat))
  const low = products.filter((x) => stockStatus(x) === 'low')
  const lowCats = [...new Set(low.map((x) => CATEGORIES.find((c) => c.id === x.cat)?.t ?? x.cat))]
  const catName = (id: string) => CATEGORIES.find((c) => c.id === id)?.t ?? id

  const jump = (el: HTMLElement | null) => {
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    el?.focus({ preventScroll: true })
  }

  // The task picked during onboarding ("Your work") moves its card to the top.
  const rowBFirst = focus === 'stock' || focus === 'payments'
  const order = (desk: number, mobile: number) => ({ '--o': desk, '--om': mobile } as CSSProperties)
  const tag = (f: Focus) => (focus === f ? <span className="yw">{t('Your work')}</span> : null)
  const pos = {
    pipeline: order(rowBFirst ? 4 : 1, focus === 'orders' ? 0 : 3),
    chart: order(rowBFirst ? 5 : 2, 6),
    stock: order(rowBFirst ? (focus === 'stock' ? 1 : 2) : 3, focus === 'stock' ? 0 : 4),
    pay: order(rowBFirst ? (focus === 'payments' ? 1 : 2) : 4, focus === 'payments' ? 0 : 2),
    today: order(rowBFirst ? 3 : 5, 1),
  }

  const ml = lang === 'ml'

  return (
    <div className="ov">
      <div className="hello">
        <div>
          <h1>{greet}, {first}</h1>
          <div className="chips">
            <span className="lbl">{t('Your area and categories')}</span>
            <span className="chip">{OFFICE.area}</span>
            {picked.map((c) => <span className="chip" key={c}>{catName(c)}</span>)}
          </div>
        </div>
        <div className="hello-actions">
          <a className={`btn ${focus === 'catalogue' ? 'primary' : 'outline'}`} target="_blank" rel="noreferrer"
            href={wa(`New ${picked.map(catName).join(', ')} stock is in. See the Threadora wholesale catalogue and prices.`)}>
            <I.Share size={17} /> {t('Share catalogue')}
          </a>
          <button className={`btn ${focus === 'catalogue' ? 'outline' : 'primary'}`} onClick={() => notify('The new order form is the next screen we build.')}>
            <I.Plus size={18} /> {t('New order')}
          </button>
        </div>
      </div>

      {alert !== 'closed' && (
        <div className={`dalert ${alert === 'sent' ? 'ok' : ''}`} role={alert === 'open' ? 'alert' : 'status'}>
          {alert === 'open' ? <I.Alert size={22} /> : <I.Check size={22} />}
          <p>
            {alert === 'open'
              ? <><b>{t('Washing delayed.')}</b> {t('Batch K-204 is in Punjab and returns Thursday. 2 orders are affected.')}</>
              : <><b>{t('Buyers notified.')}</b> {t('Lakshmi Textiles and Anu Garments got a WhatsApp update about the delay.')}</>}
          </p>
          {alert === 'open' && <button className="btn warn" onClick={() => setAlert('sent')}>{t('Notify buyers')}</button>}
          <button className="x" aria-label={t('Dismiss')} onClick={() => setAlert('closed')}><I.X size={18} /></button>
        </div>
      )}

      <section className="dkpis" aria-label="Summary">
        <Kpi tone="green" icon={<I.Clipboard size={20} />} label={t('Open orders')} value={String(open.length)}
          pill={`+5 ${t('this week')}`} note={t('across 4 stages')} onClick={() => openOrders('open')} />
        <Kpi tone="orange" icon={<I.Wallet size={20} />} label={t('Pending payments')} value={lakh(due)}
          pill={`${overdue} ${t('overdue')}`} pillTone="red" note={ml ? `${PAYMENTS.length} ${t('from')}` : `from ${PAYMENTS.length} shops`}
          onClick={() => jump(payRef.current)} />
        <Kpi tone="red" icon={<I.Box size={20} />} label={t('Low stock items')} value={String(low.length)}
          pill={lowCats.join(', ') || '—'} pillTone="orange" note={t('below minimum')} onClick={() => jump(stockRef.current)} />
        <Kpi tone="blue" icon={<I.Truck size={20} />} label={t('To dispatch today')} value={String(today.length)}
          pill={`${bus} bus, ${today.length - bus} courier`} pillTone="blue" note={t('first at 4 PM')} onClick={() => openOrders('today')} />
      </section>

      <div className="dgrid">
        {/* Order pipeline */}
        <section className={`dcard pipe ${focus === 'orders' ? 'focus' : ''}`} style={pos.pipeline}>
          <div className="dhead">
            <h2>{t('Order pipeline')} {tag('orders')}</h2>
            <span className="meta">{ml ? `${ORDERS.length} ${t('orders, enquiry to delivery')}` : `Your ${ORDERS.length} orders, enquiry to delivery`}</span>
          </div>
          <div className="cols">
            {STAGES.map((s) => {
              const list = ORDERS.filter((x) => x.stage === s.id)
              return (
                <div className="col" key={s.id} style={{ '--c': s.dot } as CSSProperties}>
                  <div className="colhead"><span className="sdot" />{t(s.id)}<span className="n">{list.length}</span></div>
                  {list.slice(0, 2).map((x) => (
                    <div className="mini" key={x.id}>
                      <b>{x.shop}</b>
                      <span>{x.pcs ? `${x.pcs} pcs · ${lakh(x.amount!)}` : x.note}</span>
                    </div>
                  ))}
                  {list.length > 2 && (
                    <button className="more" onClick={() => openOrders(s.id as Stage)}>+{list.length - 2} {t('more')}</button>
                  )}
                </div>
              )
            })}
          </div>
        </section>

        {/* This week */}
        <section className="dcard week" style={pos.chart}>
          <WeekChart t={t} />
        </section>

        {/* Stock */}
        <section className={`dcard stock ${focus === 'stock' ? 'focus' : ''}`} style={pos.stock} ref={stockRef} tabIndex={-1}>
          <StockTable t={t} products={products} catName={catName} tag={tag('stock')} />
        </section>

        {/* Payments */}
        <section className={`dcard pay ${focus === 'payments' ? 'focus' : ''}`} style={pos.pay} ref={payRef} tabIndex={-1}>
          <Payments t={t} total={due} tag={tag('payments')} notify={notify} />
        </section>

        {/* Today */}
        <section className="dcard today" style={pos.today}>
          <Today t={t} />
        </section>
      </div>
    </div>
  )
}

function Kpi({ tone, icon, label, value, pill, pillTone = 'green', note, onClick }: {
  tone: string; icon: ReactNode; label: string; value: string; pill: string; pillTone?: string; note: string; onClick: () => void
}) {
  return (
    <button className="dkpi" onClick={onClick}>
      <span className="k">{label}</span>
      <span className={`ic ${tone}`}>{icon}</span>
      <span className="v">{value}</span>
      <span className="foot"><span className={`dpill ${pillTone}`}>{pill}</span><span className="knote">{note}</span></span>
    </button>
  )
}

/* ---------------- This week chart ---------------- */

function WeekChart({ t }: { t: (s: string) => string }) {
  const [hover, setHover] = useState<number | null>(null)
  const max = 300, H = 170, W = 360, L = 34, B = 22
  const T = 20, plotH = H - B - T
  const step = (W - L) / WEEK.length
  const bw = Math.min(16, step / 2 - 4)
  const y = (v: number) => T + plotH - (v / max) * plotH
  const conf = WEEK.reduce((s, d) => s + d.c, 0)
  const sent = WEEK.reduce((s, d) => s + d.s, 0)
  // Bar with 4px rounded top, square at the baseline
  const bar = (x: number, v: number) => {
    const top = y(v), base = y(0), r = Math.min(4, base - top)
    return `M${x},${base}V${top + r}Q${x},${top} ${x + r},${top}H${x + bw - r}Q${x + bw},${top} ${x + bw},${top + r}V${base}Z`
  }
  return (
    <>
      <div className="dhead">
        <h2>{t('This week')}</h2>
        <div className="legend">
          <span><i className="sw c" />{t('Confirmed')}</span>
          <span><i className="sw s" />{t('Dispatched')}</span>
        </div>
      </div>
      <p className="wsum"><b>{conf.toLocaleString('en-IN')}</b> pcs confirmed · <b>{sent.toLocaleString('en-IN')}</b> dispatched</p>
      <div className="chart" onMouseLeave={() => setHover(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${t('Pieces')} confirmed and dispatched each day this week. ${conf} confirmed, ${sent} dispatched.`}>
          <text x="0" y="6" className="axt">{t('Pieces')}</text>
          {[0, 100, 200, 300].map((v) => (
            <g key={v}>
              <line x1={L} x2={W} y1={y(v)} y2={y(v)} className={v ? 'grid' : 'base'} />
              {v > 0 && <text x={L - 6} y={y(v) + 4} textAnchor="end" className="axt">{v}</text>}
            </g>
          ))}
          {WEEK.map((d, i) => {
            const cx = L + step * i + step / 2
            return (
              <g key={d.d} className={hover !== null && hover !== i ? 'dim' : ''}>
                <rect x={L + step * i} y="0" width={step} height={H} fill="transparent"
                  onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} tabIndex={0}
                  aria-label={`${d.d}: ${d.c} confirmed, ${d.s} dispatched`} />
                <path d={bar(cx - bw - 1, d.c)} className="bc" />
                <path d={bar(cx + 1, d.s)} className="bs" />
                <text x={cx} y={H - 4} textAnchor="middle" className="axt">{d.d}</text>
              </g>
            )
          })}
        </svg>
        {hover !== null && (
          <div className="tip" style={{ left: `${((L + step * hover + step / 2) / W) * 100}%` }}>
            <b>{WEEK[hover].d}</b>
            <span><i className="sw c" />{WEEK[hover].c} {t('Confirmed').toLowerCase()}</span>
            <span><i className="sw s" />{WEEK[hover].s} {t('Dispatched').toLowerCase()}</span>
          </div>
        )}
      </div>
      <table className="sr">
        <caption>Pieces this week</caption>
        <thead><tr><th>Day</th><th>Confirmed</th><th>Dispatched</th></tr></thead>
        <tbody>{WEEK.map((d) => <tr key={d.d}><td>{d.d}</td><td>{d.c}</td><td>{d.s}</td></tr>)}</tbody>
      </table>
    </>
  )
}

/* ---------------- Stock ---------------- */

function Dress({ hex }: { hex: string }) {
  return (
    <svg viewBox="0 0 40 40" className="thumb" aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="#f2f4f3" />
      <path d="M15 8h10l2 5-3 3 6 17H10l6-17-3-3z" fill={hex} stroke="rgba(0,0,0,.18)" strokeWidth="1" />
    </svg>
  )
}

function StockTable({ t, products, catName, tag }: {
  t: (s: string) => string; products: typeof PRODUCTS; catName: (id: string) => string; tag: ReactNode
}) {
  const [all, setAll] = useState(false)
  const sorted = useMemo(() => [...products].sort((a, b) => available(a) / a.min - available(b) / b.min), [products])
  const rows = all ? sorted : sorted.slice(0, 4)
  return (
    <>
      <div className="dhead">
        <h2>{t('Stock for your categories')} {tag}</h2>
        <span className="meta">{t('Lowest available first')}</span>
      </div>
      <table className="stbl">
        <thead>
          <tr><th>{t('Product')}</th><th>{t('In stock')}</th><th>{t('Reserved')}</th><th>{t('Available')}</th><th><span className="sr">Status</span></th></tr>
        </thead>
        <tbody>
          {rows.map((x) => {
            const st = stockStatus(x), av = available(x)
            return (
              <tr key={x.name + x.colour}>
                <td>
                  <div className="prod"><Dress hex={x.hex} />
                    <div><b>{x.name}, {x.colour}</b><span>{catName(x.cat)} · min {x.min}</span></div>
                  </div>
                </td>
                <td data-l={t('In stock')}>{x.inStock}</td>
                <td data-l={t('Reserved')}>{x.reserved}</td>
                <td data-l={t('Available')}>
                  <b className="av">{av} pcs</b>
                  <span className={`bar ${st}`}><span style={{ width: `${Math.max(4, (av / x.inStock) * 100)}%` }} /></span>
                </td>
                <td><span className={`dpill ${st === 'low' ? 'red' : st === 'watch' ? 'orange' : 'green'}`}>{t(st)}</span></td>
              </tr>
            )
          })}
        </tbody>
      </table>
      {sorted.length > 4 && (
        <button className="more" onClick={() => setAll(!all)}>{all ? t('Show less') : `${t('Show all')} (${sorted.length})`}</button>
      )}
    </>
  )
}

/* ---------------- Payments ---------------- */

function Payments({ t, total, tag, notify }: { t: (s: string) => string; total: number; tag: ReactNode; notify: (m: string) => void }) {
  const [all, setAll] = useState(false)
  const [sent, setSent] = useState<string[]>([])
  const sorted = [...PAYMENTS].sort((a, b) => a.days - b.days)
  const rows = all ? sorted : sorted.slice(0, 4)
  const when = (d: number) => (d < 0 ? `Due ${-d} days ago` : `Due in ${d} days`)
  return (
    <>
      <div className="dhead">
        <h2>{t('Pending payments')} {tag}</h2>
        <span className="meta">{lakh(total)}</span>
      </div>
      <ul className="plist">
        {rows.map((x) => {
          const done = sent.includes(x.shop)
          return (
            <li key={x.shop}>
              <div><b>{x.shop}</b><span className={x.days < 0 ? 'late' : ''}>{x.days < 0 && <I.Alert size={13} />} {when(x.days)}</span></div>
              <div className="pr"><b className="amt">{inr(x.amount)}</b>
              {done
                ? <span className="reminded"><I.Check size={14} /> {t('Reminded')}</span>
                : <a className="remind" target="_blank" rel="noreferrer"
                    href={wa(`Hi ${x.shop}, a reminder from Threadora: ${inr(x.amount)} is ${x.days < 0 ? `${-x.days} days overdue` : `due in ${x.days} days`}. Please let us know when you can pay. Thank you!`)}
                    onClick={() => { setSent([...sent, x.shop]); notify(`WhatsApp reminder ready for ${x.shop}`) }}>
                    {t('Remind')}
                  </a>}</div>
            </li>
          )
        })}
      </ul>
      {sorted.length > 4 && (
        <button className="more" onClick={() => setAll(!all)}>{all ? t('Show less') : `+${sorted.length - 4} ${t('more')}`}</button>
      )}
    </>
  )
}

/* ---------------- Today ---------------- */

function Today({ t }: { t: (s: string) => string }) {
  const [done, setDone] = useState<string[]>([])
  return (
    <>
      <div className="dhead">
        <h2>{t('Today')}</h2>
        <span className="meta">{done.length} / {TODAY.length} {t('done')}</span>
      </div>
      <ul className="tlist">
        {TODAY.map((x) => {
          const on = done.includes(x.id)
          return (
            <li key={x.id} className={on ? 'done' : ''}>
              <span className="time">{x.time}</span>
              <div><b>{x.t}</b><span>{x.d}</span></div>
              <label className="tick">
                <input type="checkbox" checked={on} onChange={() => setDone(on ? done.filter((d) => d !== x.id) : [...done, x.id])} />
                <span aria-hidden="true">{on && <I.Check size={13} strokeWidth={3} />}</span>
                <span className="sr">Mark “{x.t}” done</span>
              </label>
            </li>
          )
        })}
      </ul>
    </>
  )
}
