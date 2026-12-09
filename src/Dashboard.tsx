import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import * as I from './components/Icons'
import { CATEGORIES, OFFICE } from './App'
import {
  ORDERS, OPEN_STAGES, PAYMENTS, PRODUCTS, STAGES, TODAY,
  available, inr, lakh, stockStatus, type Order,
} from './dashData'
import { translate, type Lang } from './i18n'
import { OrdersPage, type OrderFilter } from './Orders'
import { AiStudio } from './AiStudio'
import { CataloguePage, DispatchPage, EnquiriesPage, PaymentsPage, ShipmentsPage, ShopsPage, StockPage } from './Pages'
import './dash.css'

type Page = 'overview' | 'enquiries' | 'catalogue' | 'ai' | 'stock' | 'orders' | 'payments' | 'dispatch' | 'shipments' | 'shops'
type Focus = 'orders' | 'stock' | 'payments' | 'catalogue' | null
type T = (s: string) => string

const NAV: { id: Page; label: string; icon: ReactNode; badge?: number }[] = [
  { id: 'overview', label: 'Overview', icon: <I.Home size={18} /> },
  { id: 'enquiries', label: 'Enquiries', icon: <I.Chat size={18} />, badge: ORDERS.filter((x) => x.stage === 'enquiry').length },
  { id: 'orders', label: 'Orders', icon: <I.Clipboard size={18} />, badge: ORDERS.filter((x) => OPEN_STAGES.includes(x.stage)).length },
  { id: 'stock', label: 'Stock', icon: <I.Box size={18} /> },
  { id: 'catalogue', label: 'Catalogue', icon: <I.Tag size={18} /> },
  { id: 'ai', label: 'AI Design', icon: <I.Sparkles size={18} /> },
  { id: 'payments', label: 'Payments', icon: <I.Wallet size={18} /> },
  { id: 'dispatch', label: 'Dispatch', icon: <I.Truck size={18} /> },
  { id: 'shipments', label: 'Shipments', icon: <I.Route size={18} /> },
  { id: 'shops', label: 'Shops', icon: <I.Store size={18} /> },
]

const OFFICE_CHAT = 'https://wa.me/?text=' + encodeURIComponent('Hi, I need help with Threadora.')
const wa = (text: string) => 'https://wa.me/?text=' + encodeURIComponent(text)
const initials = (s: string) => s.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase()
const TINTS = ['#dcefe4', '#fde6c8', '#dfe8f8', '#ece3f6', '#f9dede', '#e6ecea']
const tint = (s: string) => TINTS[[...s].reduce((n, c) => n + c.charCodeAt(0), 0) % TINTS.length]

function Avatar({ name }: { name: string }) {
  return <span className="ava" style={{ background: tint(name) }} aria-hidden="true">{initials(name)}</span>
}

export function Dashboard({ name, photo, cats, task, onLogout }: { name: string; photo: string | null; cats: string[]; task?: Focus; onLogout: () => void }) {
  const [page, setPage] = useState<Page>('overview')
  const [menu, setMenu] = useState(false)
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
  const picked = cats.length ? cats : ['kurtis', 'gowns']

  const go = (p: Page) => { setPage(p); setMenu(false); if (p === 'orders') setFilter('open'); window.scrollTo(0, 0) }
  const openOrders = (f: OrderFilter) => { setFilter(f); setPage('orders'); window.scrollTo(0, 0) }
  const onSearch = (q: string) => { setQuery(q); if (q && page !== 'orders') { setFilter('all'); setPage('orders') } }

  return (
    <div className="dash side" lang={lang === 'ml' ? 'ml' : 'en'}>
      <aside className={`snav ${menu ? 'open' : ''}`} aria-label="Main">
        <div className="snav-top">
          <div className="logo">Threadora<span className="dot">.</span></div>
          <button className="iconbtn sm snav-close" aria-label="Close menu" onClick={() => setMenu(false)}><I.X size={18} /></button>
        </div>
        <nav className="snav-list">
          {NAV.map((n) => (
            <button key={n.id} className={page === n.id ? 'on' : ''} aria-current={page === n.id ? 'page' : undefined} onClick={() => go(n.id)}>
              {n.icon}<span>{t(n.label)}</span>{n.badge ? <span className="badge">{n.badge}</span> : null}
            </button>
          ))}
        </nav>
        <div className="snav-me">
          <span className="av">{photo ? <img src={photo} alt="" /> : initials(name || first)}</span>
          <span className="nm"><b>{first}</b><span>{OFFICE.role}</span></span>
          <button className="iconbtn sm" aria-label={t('Log out')} title={t('Log out')} onClick={onLogout}><I.LogOut size={18} /></button>
        </div>
      </aside>
      {menu && <div className="scrim" onClick={() => setMenu(false)} aria-hidden="true" />}

      <div className="dbody">
      <header className="dtop">
        <button className="iconbtn menu-btn" aria-label="Open menu" aria-expanded={menu} onClick={() => setMenu(true)}><I.Menu size={18} /></button>
        <div className="logo m-logo">Threadora<span className="dot">.</span></div>
        <label className="dsearch">
          <I.Search size={17} />
          <span className="sr">{t('Search shop, dress or order')}</span>
          <input type="search" placeholder={t('Search shop, dress or order')} value={query}
            onChange={(e) => onSearch(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Escape') onSearch('') }} />
        </label>
        <div className="dtop-right">
          <div className="lang" role="group" aria-label="Language">
            <button aria-pressed={lang === 'en'} onClick={() => setLang('en')}>EN</button>
            <button aria-pressed={lang === 'ml'} onClick={() => setLang('ml')} lang="ml">മല</button>
          </div>
          <a className="iconbtn wa" href={OFFICE_CHAT} target="_blank" rel="noreferrer" aria-label={t('Chat with office')} title={t('Chat with office')}>
            <I.WhatsApp size={18} />
          </a>
          <Bell t={t} />
        </div>
      </header>

      <main className="main">
        {page === 'overview' && (
          <Overview t={t} lang={lang} first={first} picked={picked} focus={task ?? null} openOrders={openOrders} notify={setToast} />
        )}
        {page === 'orders' && (
          <OrdersPage filter={filter} setFilter={setFilter} query={query} setQuery={setQuery} t={t}
            onBack={() => { setQuery(''); setPage('overview') }} />
        )}
        {page === 'ai' && <AiStudio t={t} picked={picked} notify={setToast} />}
        {page === 'enquiries' && <EnquiriesPage t={t} notify={setToast} />}
        {page === 'stock' && <StockPage t={t} notify={setToast} />}
        {page === 'catalogue' && <CataloguePage t={t} notify={setToast} />}
        {page === 'payments' && <PaymentsPage t={t} notify={setToast} />}
        {page === 'dispatch' && <DispatchPage t={t} notify={setToast} />}
        {page === 'shipments' && <ShipmentsPage t={t} notify={setToast} />}
        {page === 'shops' && <ShopsPage t={t} />}
      </main>
      </div>

      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  )
}

function Bell({ t }: { t: T }) {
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
      <button className="iconbtn" aria-label={`${t('Notifications')}, 3 new`} aria-expanded={open} onClick={() => setOpen(!open)}>
        <I.Bell size={18} /><span className="ping" />
      </button>
      {open && (
        <div className="pop" role="dialog" aria-label={t('Notifications')}>
          <b>{t('Notifications')}</b>
          <p><I.Alert size={15} /> Washing batch K-204 is 6 hours late on the way to Punjab.</p>
          <p><I.Card size={15} /> Lakshmi Textiles payment is 2 days overdue.</p>
          <p><I.Chat size={15} /> 2 enquiries waiting over 1 hour.</p>
        </div>
      )}
    </div>
  )
}

/* ---------------- Overview ---------------- */

function Overview({ t, lang, first, picked, focus, openOrders, notify }: {
  t: T; lang: Lang; first: string; picked: string[]; focus: Focus
  openOrders: (f: OrderFilter) => void; notify: (m: string) => void
}) {
  const [alert, setAlert] = useState<'open' | 'sent' | 'closed'>('open')
  const stockRef = useRef<HTMLElement>(null)
  const payRef = useRef<HTMLElement>(null)
  const ml = lang === 'ml'

  const hour = new Date().getHours()
  const greet = t(hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening')

  const open = ORDERS.filter((x) => OPEN_STAGES.includes(x.stage))
  const today = ORDERS.filter((x) => x.dispatch)
  const bus = today.filter((x) => x.dispatch === 'bus').length
  const due = PAYMENTS.reduce((s, x) => s + x.amount, 0)
  const overdue = PAYMENTS.filter((x) => x.days < 0)
  const products = PRODUCTS.filter((x) => picked.includes(x.cat))
  const enquiries = ORDERS.filter((x) => x.stage === 'enquiry')
  const catName = (id: string) => CATEGORIES.find((c) => c.id === id)?.t ?? id

  const jump = (el: HTMLElement | null) => {
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    el?.focus({ preventScroll: true })
  }

  // The task picked in onboarding ("Your work") goes first in the bottom row, and first on phones.
  const tag = (f: Focus) => (focus === f ? <span className="yw">{t('Your work')}</span> : null)
  const ord = (desk: number, mobile: number) => ({ '--o': desk, '--om': mobile } as CSSProperties)
  const pos = {
    pipe: ord(0, focus === 'orders' ? 0 : 3),
    today: ord(focus === 'payments' || focus === 'stock' ? 2 : 1, 1),
    pay: ord(focus === 'payments' ? 1 : 2, focus === 'payments' ? 0 : 2),
    stock: ord(focus === 'stock' ? 1 : 3, focus === 'stock' ? 0 : 4),
  }

  return (
    <div className="ov">
      <div className="hello">
        <div>
          <p className="eyebrow">{OFFICE.area} · {picked.map(catName).join(', ')}</p>
          <h1>{greet}, {first}</h1>
        </div>
        <div className="hello-actions">
          <a className={`pbtn ${focus === 'catalogue' ? 'dark' : 'light'}`} target="_blank" rel="noreferrer"
            href={wa(`New ${picked.map(catName).join(', ')} stock is in. See the Threadora wholesale catalogue and prices.`)}>
            <I.Share size={16} /> {t('Share catalogue')}
          </a>
          <button className={`pbtn ${focus === 'catalogue' ? 'light' : 'dark'}`} onClick={() => notify('The new order form is the next screen we build.')}>
            <I.Plus size={17} /> {t('New order')}
          </button>
        </div>
      </div>

      {alert !== 'closed' && (
        <div className={`dalert ${alert === 'sent' ? 'ok' : ''}`} role={alert === 'open' ? 'alert' : 'status'}>
          <span className="aic">{alert === 'open' ? <I.Alert size={18} /> : <I.Check size={18} />}</span>
          <p>
            {alert === 'open'
              ? <><b>{t('Washing delayed.')}</b> {t('Batch K-204 is 6 hours late on the way to Punjab. 2 orders are affected.')}</>
              : <><b>{t('Buyers notified.')}</b> {t('Lakshmi Textiles and Anu Garments got a WhatsApp update about the delay.')}</>}
          </p>
          {alert === 'open' && <button className="pbtn warn" onClick={() => setAlert('sent')}>{t('Notify buyers')}</button>}
          <button className="iconbtn sm" aria-label={t('Dismiss')} onClick={() => setAlert('closed')}><I.X size={16} /></button>
        </div>
      )}

      <section className="dkpis" aria-label="Summary">
        <Kpi icon={<I.Clipboard size={17} />} label={t('Open orders')} value={String(open.length)}
          note={t('across 4 stages')} onClick={() => openOrders('open')} />
        <Kpi icon={<I.Wallet size={17} />} label={t('Pending payments')} value={lakh(due)}
          note={ml ? `${overdue.length} ${t('overdue')}` : `${overdue.length} shops overdue`} urgent onClick={() => jump(payRef.current)} />
        <Kpi icon={<I.Message size={17} />} label={t('Enquiries')} value={String(enquiries.length)}
          note={t('waiting for a reply')} urgent={enquiries.length > 0} onClick={() => openOrders('enquiry')} />
        <Kpi icon={<I.Truck size={17} />} label={t('To dispatch today')} value={String(today.length)}
          note={`${bus} bus · ${today.length - bus} courier`} onClick={() => openOrders('today')} />
      </section>

      <div className="dgrid">
        <section className={`dcard pipe ${focus === 'orders' ? 'focus' : ''}`} style={pos.pipe}>
          <Pipeline t={t} tag={tag('orders')} today={today} openOrders={openOrders} />
        </section>

        <section className="dcard today" style={pos.today}>
          <Today t={t} />
        </section>

        <section className={`dcard pay ${focus === 'payments' ? 'focus' : ''}`} style={pos.pay} ref={payRef} tabIndex={-1}>
          <Payments t={t} total={due} tag={tag('payments')} notify={notify} />
        </section>

        <section className={`dcard stock ${focus === 'stock' ? 'focus' : ''}`} style={pos.stock} ref={stockRef} tabIndex={-1}>
          <LowStock t={t} products={products} catName={catName} tag={tag('stock')} />
        </section>
      </div>
    </div>
  )
}

function Kpi({ icon, label, value, note, urgent, onClick }: {
  icon: ReactNode; label: string; value: string; note: string; urgent?: boolean; onClick: () => void
}) {
  return (
    <button className="dkpi" onClick={onClick}>
      <span className="k">{label}</span>
      <span className="ic">{icon}</span>
      <span className="v">{value}</span>
      <span className={`knote ${urgent ? 'urgent' : ''}`}>{urgent && <i />}{note}</span>
    </button>
  )
}

/* ---------------- Order pipeline ---------------- */

function Pipeline({ t, tag, today, openOrders }: { t: T; tag: ReactNode; today: Order[]; openOrders: (f: OrderFilter) => void }) {
  const [view, setView] = useState<'pipeline' | 'today'>('pipeline')
  return (
    <>
      <div className="dhead">
        <h2>{t('Order pipeline')} {tag}</h2>
        <div className="seg" role="tablist" aria-label="Orders view">
          <button role="tab" aria-selected={view === 'pipeline'} onClick={() => setView('pipeline')}>{t('Pipeline')}</button>
          <button role="tab" aria-selected={view === 'today'} onClick={() => setView('today')}>{t('To dispatch today')} <span className="n">{today.length}</span></button>
        </div>
        <button className="more" onClick={() => openOrders('all')}>{`All ${ORDERS.length}`} ›</button>
      </div>

      {view === 'pipeline' ? (
        <div className="cols">
          {STAGES.map((s) => {
            const list = ORDERS.filter((x) => x.stage === s.id)
            return (
              <div className="col" key={s.id}>
                <button className="colhead" onClick={() => openOrders(s.id)} style={{ '--c': s.dot } as CSSProperties}>
                  <i />{t(s.id)}<span className="n">{list.length}</span>
                </button>
                {list.slice(0, 3).map((x) => (
                  <div className="pcard" key={x.id}>
                    <Avatar name={x.shop} />
                    <div><b>{x.shop}</b><span>{x.pcs ? `${x.pcs} pcs · ${lakh(x.amount!)}` : x.note}</span></div>
                  </div>
                ))}
                {list.length > 3 && <button className="more" onClick={() => openOrders(s.id)}>+{list.length - 3} {t('more')}</button>}
              </div>
            )
          })}
        </div>
      ) : (
        <ul className="rows">
          {today.map((x) => (
            <li key={x.id} className="prow">
              <Avatar name={x.shop} />
              <div className="grow"><b>{x.shop}</b><span>{x.town} · #{x.id}</span></div>
              <span className="mid">{x.pcs} pcs</span>
              <span className="chip blue"><I.Truck size={14} />{x.dispatch === 'bus' ? 'Bus, 4 PM' : 'Courier'}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

/* ---------------- Today ---------------- */

function Today({ t }: { t: T }) {
  const [done, setDone] = useState<string[]>([])
  return (
    <>
      <div className="dhead">
        <h2>{t('Today')}</h2>
        <span className="meta">{done.length} / {TODAY.length} {t('done')}</span>
      </div>
      <ul className="rows">
        {TODAY.map((x) => {
          const on = done.includes(x.id)
          return (
            <li key={x.id} className={`prow ${on ? 'done' : ''}`}>
              <span className="time">{x.time}</span>
              <div className="grow"><b>{x.t}</b><span>{x.d}</span></div>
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

/* ---------------- Payments ---------------- */

function Payments({ t, total, tag, notify }: { t: T; total: number; tag: ReactNode; notify: (m: string) => void }) {
  const [all, setAll] = useState(false)
  const [sent, setSent] = useState<string[]>([])
  const sorted = [...PAYMENTS].sort((a, b) => a.days - b.days)
  const rows = all ? sorted : sorted.slice(0, 4)
  const when = (d: number) => (d < 0 ? `${-d} days overdue` : `Due in ${d} days`)
  return (
    <>
      <div className="dhead">
        <h2>{t('Pending payments')} {tag}</h2>
        <span className="meta">{lakh(total)}</span>
      </div>
      <ul className="rows">
        {rows.map((x) => {
          const done = sent.includes(x.shop)
          return (
            <li key={x.shop} className="prow">
              <div className="grow">
                <b>{x.shop} · {inr(x.amount)}</b>
                <span className={x.days < 0 ? 'late' : ''}>{x.days < 0 && <I.Alert size={13} />}{when(x.days)}</span>
              </div>
              {done
                ? <span className="reminded"><I.Check size={14} /> {t('Reminded')}</span>
                : <a className="pbtn sm light" target="_blank" rel="noreferrer"
                    href={wa(`Hi ${x.shop}, a reminder from Threadora: ${inr(x.amount)} is ${x.days < 0 ? `${-x.days} days overdue` : `due in ${x.days} days`}. Please let us know when you can pay. Thank you!`)}
                    onClick={() => { setSent([...sent, x.shop]); notify(`WhatsApp reminder ready for ${x.shop}`) }}>
                    {t('Remind')}
                  </a>}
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

/* ---------------- Running low ---------------- */

function Dress({ hex, big }: { hex: string; big?: boolean }) {
  return (
    <svg viewBox="0 0 40 40" className={big ? 'dress big' : 'dress'} aria-hidden="true">
      <path d="M15 6h10l2.4 5.5-3.4 3.3 6.5 19.2H9.5L16 14.8l-3.4-3.3z" fill={hex} />
      <path d="M15 6c1 2.4 2.6 3.6 5 3.6S24 8.4 25 6" fill="none" stroke="rgba(0,0,0,.25)" strokeWidth=".8" />
      <path d="M16 14.8h8" stroke="rgba(255,255,255,.45)" strokeWidth=".8" />
    </svg>
  )
}

function LowStock({ t, products, catName, tag }: { t: T; products: typeof PRODUCTS; catName: (id: string) => string; tag: ReactNode }) {
  const [all, setAll] = useState(false)
  const sorted = useMemo(() => [...products].sort((a, b) => available(a) / a.min - available(b) / b.min), [products])
  const short = sorted.filter((x) => stockStatus(x) !== 'healthy')
  const [hero, ...rest] = short.length ? short : sorted
  const list = all ? sorted.filter((x) => x !== hero) : rest.slice(0, 2)
  const st = (x: typeof hero) => stockStatus(x)
  return (
    <>
      <div className="dhead">
        <h2>{t('Running low')} {tag}</h2>
        <button className="more" onClick={() => setAll(!all)}>{all ? t('Show less') : `${t('Show all')} (${sorted.length})`}</button>
      </div>
      {hero && (
        <div className="hero">
          <div className="stage-art"><Dress hex={hero.hex} big /></div>
          <div className="hero-txt">
            <span className={`chip ${st(hero)}`}>{t(st(hero))}</span>
            <b>{hero.name}, {hero.colour}</b>
            <span>{catName(hero.cat)} · {hero.reserved} reserved</span>
            <p><strong>{available(hero)}</strong> / {hero.inStock} {t('available')}</p>
          </div>
        </div>
      )}
      <ul className="rows">
        {list.map((x) => (
          <li key={x.name + x.colour} className="prow">
            <span className="thumb"><Dress hex={x.hex} /></span>
            <div className="grow"><b>{x.name}, {x.colour}</b><span>{available(x)} {t('available')}</span></div>
            <span className={`chip ${st(x)}`}>{t(st(x))}</span>
          </li>
        ))}
      </ul>
    </>
  )
}
