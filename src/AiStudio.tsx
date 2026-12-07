import { useEffect, useMemo, useState } from 'react'
import * as I from './components/Icons'
import { CATEGORIES } from './App'
import { ORDERS } from './dashData'
import { OrderSheet, type OrderDraft } from './OrderSheet'
import { inr } from './dashData'
import './ai.css'

// AI Design Studio (demo). The staff describe a buyer's idea, get 4 designs,
// share them on WhatsApp, and turn the one the buyer likes into an order.
// Images are fixed samples until a real image model is connected.

type T = (s: string) => string
type DState = 'new' | 'shared' | 'liked' | 'ordered'
type Design = { id: string; name: string; detail: string; img: string; state: DState; sharedAt?: string; orderId?: string; order?: OrderDraft }

type Sample = { id: string; name: string; detail: string; img: string }
const set = (key: string, details: string[]): Sample[] =>
  details.map((detail, i) => { const x = 'abcd'[i]; return { id: x, name: `Design ${x.toUpperCase()}`, detail, img: `/ai/${key}-${x}.jpg` } })
// Demo images per kind of request. Picked from the category, or "new colour" in the text.
const SETS: Record<string, Sample[]> = {
  gowns: set('design', ['Halter neck · satin · mint green', 'Halter, draped waist · satin', 'Cowl neck · satin · sage', 'Halter with side slit · satin']),
  kurtis: set('kurti', ['Round neck · block print · peach', 'Mandarin collar, pockets · sky blue', 'V neck, A-line · mint', 'Notched neck · floral print · lavender']),
  kids: set('kids', ['Puff sleeves · floral · yellow', 'Peter Pan collar · daisy print · pink', 'Bow waist · big florals · aqua', 'Frill sleeves, tiered · coral']),
  ethnic: set('ethnic', ['Anarkali · zari border · maroon', 'Straight kurta · zari yoke · emerald', 'Kasavu border · cream and gold', 'Flared gown · zari bodice · royal blue']),
  recolour: set('new', ['Same halter gown · rose pink', 'Same draped gown · dusty mauve', 'Same cowl gown · navy', 'Same slit gown · lilac']),
}
const SET_FOR_CAT: Record<string, string> = { kurtis: 'kurtis', night: 'kurtis', kids: 'kids', ethnic: 'ethnic' }
const pickSet = (cat: string, text: string) =>
  /new colou?r|same design|last order/i.test(text) ? 'recolour' : SET_FOR_CAT[cat] ?? 'gowns'
const IDEAS: { label: string; text: string; cat?: string }[] = [
  { label: 'Party gown', text: 'Mint green satin gown with a halter neck, floor length, for wedding parties. Simple, no heavy work. Sizes M to XXL.', cat: 'gowns' },
  { label: 'Office kurti', text: 'Straight cotton kurti for office wear, pastel colours, small block print, 3/4 sleeves, with pockets. Sizes S to XXL.', cat: 'kurtis' },
  { label: 'Kids frock', text: 'Cotton frock for girls 3 to 8 years, bright floral print, puff sleeves, comfortable for daily wear.', cat: 'kids' },
  { label: 'Last order, new colour', text: 'Same design as the last order, but in new colours for the season. Keep the same sizes and fabric.' },
  { label: 'Festival collection', text: 'Festival wear for Onam and Eid: rich colours, light zari work, comfortable fabric, sizes M to XXL.', cat: 'ethnic' },
]
const FABRICS = ['Satin', 'Cotton', 'Rayon', 'Georgette', 'Net', 'Chiffon']
const STEPS = ['Describe the dress', 'Share with the buyer', 'Buyer likes it → make order', 'Production starts']
const MAX = 300

const wa = (text: string) => 'https://wa.me/?text=' + encodeURIComponent(text)
const initials = (s: string) => s.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase()
const now = () => new Date().toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })

export function AiStudio({ t, picked, notify }: { t: T; picked: string[]; notify: (m: string) => void }) {
  const shops = useMemo(() => {
    const seen = new Map<string, { shop: string; town: string; n: number }>()
    for (const o of ORDERS) {
      const s = seen.get(o.shop)
      if (s) s.n++
      else seen.set(o.shop, { shop: o.shop, town: o.town, n: 1 })
    }
    return [...seen.values()].sort((a, b) => a.shop.localeCompare(b.shop))
  }, [])
  const [buyer, setBuyer] = useState('Lakshmi Textiles')
  const [text, setText] = useState('')
  const [cat, setCat] = useState(picked.includes('gowns') ? 'gowns' : picked[0] ?? 'gowns')
  const [fabric, setFabric] = useState('Satin')
  const [pcs, setPcs] = useState('120')
  const [phase, setPhase] = useState<'idle' | 'loading' | 'done'>('idle')
  const [designs, setDesigns] = useState<Design[]>([])
  const [madeFor, setMadeFor] = useState(buyer)
  const [nextOrder, setNextOrder] = useState(1072)
  const [sheetFor, setSheetFor] = useState<string | null>(null)

  useEffect(() => {
    if (phase !== 'loading') return
    const id = setTimeout(() => setPhase('done'), 1600)
    return () => clearTimeout(id)
  }, [phase])

  const ready = text.trim().length >= 10
  const shop = shops.find((s) => s.shop === buyer)!
  const catName = CATEGORIES.find((c) => c.id === cat)?.t ?? cat

  const generate = (shuffle = false) => {
    if (!ready) return
    const base = SETS[pickSet(cat, text)]
    const list = shuffle ? [...base].sort(() => Math.random() - 0.5) : base
    setDesigns(list.map((d) => ({ ...d, state: 'new' })))
    setMadeFor(buyer)
    setPhase('loading')
  }
  const update = (id: string, patch: Partial<Design>) => setDesigns((ds) => ds.map((d) => (d.id === id ? { ...d, ...patch } : d)))

  // Which step of the flow we are on, for the strip at the top.
  const step = phase !== 'done' ? 0
    : designs.some((d) => d.state === 'ordered') ? 3
    : designs.some((d) => d.state === 'shared' || d.state === 'liked') ? 2 : 1

  return (
    <section className="ai">
      <div className="hello">
        <div>
          <p className="eyebrow">{t('Catalogue')} · {t('New idea for a buyer')}</p>
          <h1 className="ai-title"><I.Sparkles size={30} /> AI Design Studio</h1>
          <p className="ai-sub">{t("Turn a buyer's idea into a dress they can see. When they like it, make the order and production starts.")}</p>
        </div>
      </div>

      <ol className="ai-steps" aria-label="How it works">
        {STEPS.map((s, i) => (
          <li key={s} className={i === step ? 'on' : i < step ? 'done' : ''} aria-current={i === step ? 'step' : undefined}>
            <span className="num">{i < step ? <I.Check size={14} strokeWidth={3} /> : i + 1}</span>{t(s)}
          </li>
        ))}
      </ol>

      <div className="ai-cols">
        <form className="dcard ai-form" onSubmit={(e) => { e.preventDefault(); generate() }}>
          <h2>{t('Describe the dress')}</h2>

          <div className="fld">
            <label htmlFor="ai-buyer">{t('For buyer')}</label>
            <div className="buyer">
              <span className="ava" style={{ background: '#e6ecea' }} aria-hidden="true">{initials(buyer)}</span>
              <span className="bt"><b>{buyer}</b><span>{shop.town} · {shop.n} {shop.n === 1 ? 'order' : 'orders'}</span></span>
              <span className="chg">{t('Change')}</span>
              <select id="ai-buyer" value={buyer} onChange={(e) => setBuyer(e.target.value)}>
                {shops.map((s) => <option key={s.shop} value={s.shop}>{s.shop}, {s.town}</option>)}
              </select>
            </div>
          </div>

          <div className="fld">
            <label htmlFor="ai-text">{t('What does the buyer want?')}</label>
            <div className="box">
              <textarea id="ai-text" rows={4} maxLength={MAX} value={text} onChange={(e) => setText(e.target.value)}
                placeholder={t('Colour, fabric, neck, sleeves, length, occasion, sizes…')} />
              <div className="boxfoot">
                <span><I.Chat size={14} /> {t('Type in English or Malayalam')}</span>
                <span>{text.length} / {MAX}</span>
              </div>
            </div>
          </div>

          <div className="fld">
            <span className="lbl">{t('Try an idea')}</span>
            <div className="ideas">
              {IDEAS.map((x) => (
                <button type="button" key={x.label} className="idea" onClick={() => { setText(x.text); if (x.cat) setCat(x.cat) }}>
                  <I.Sparkles size={14} /> {t(x.label)}
                </button>
              ))}
            </div>
          </div>

          <div className="fld">
            <span className="lbl">{t('Details')}</span>
            <div className="opts">
              <label className="opt"><span>{t('Category')}</span>
                <select value={cat} onChange={(e) => setCat(e.target.value)}>
                  {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.t}</option>)}
                </select>
              </label>
              <label className="opt"><span>{t('Fabric')}</span>
                <select value={fabric} onChange={(e) => setFabric(e.target.value)}>
                  {FABRICS.map((f) => <option key={f}>{f}</option>)}
                </select>
              </label>
              <label className="opt"><span>{t('Pieces')}</span>
                <input inputMode="numeric" value={pcs} onChange={(e) => setPcs(e.target.value.replace(/\D/g, '').slice(0, 5))} />
              </label>
            </div>
          </div>

          <button className="pbtn dark wide" type="submit" disabled={!ready || phase === 'loading'}>
            <I.Sparkles size={16} /> {phase === 'loading' ? t('Making designs…') : t('Generate 4 designs')}
          </button>
          {!ready && <p className="hint">{t('Write at least a few words, or tap an idea above.')}</p>}
          <p className="note"><I.Info size={15} /> {t('These are ideas, not final samples. The office checks fabric and cost before production starts.')}</p>
        </form>

        <section className="dcard ai-res" aria-live="polite">
          {phase === 'idle' ? (
            <div className="ai-empty">
              <span className="spark"><I.Sparkles size={26} /></span>
              <b>{t('Designs will show here')}</b>
              <p>{t('Describe what the buyer wants and tap Generate. You get 4 ideas to share on WhatsApp.')}</p>
            </div>
          ) : (
            <>
              <div className="dhead">
                <h2>
                  <span>{phase === 'loading' ? t('Making 4 designs…') : `4 designs for ${madeFor}`}</span>
                  <small>{phase === 'loading' ? `${catName} · ${fabric} · ${pcs || '—'} pcs` : `${catName} · ${fabric} · ${pcs || '—'} pcs · demo images`}</small>
                </h2>
                <button className="pbtn light" type="button" onClick={() => generate(true)} disabled={phase === 'loading'}>
                  <I.Refresh size={16} /> {t('Generate again')}
                </button>
              </div>
              <ul className="ai-grid">
                {phase === 'loading'
                  ? SETS.gowns.map((d) => <li key={d.id} className="dz skel" aria-hidden="true"><div className="img" /><i /><i /></li>)
                  : designs.map((d) => (
                    <DesignCard key={d.id} d={d} t={t} pcs={pcs}
                      shareHref={wa(`Hi ${madeFor}, a new design idea from Threadora for you: ${d.name}, ${d.detail}. ${text.trim()} Do you like it? Reply and we will make the order.`)}
                      onShare={() => { update(d.id, { state: 'shared', sharedAt: now() }); notify(`WhatsApp ready: ${d.name} for ${madeFor}`) }}
                      onLiked={() => update(d.id, { state: 'liked' })}
                      onOrder={() => setSheetFor(d.id)} />
                  ))}
              </ul>
            </>
          )}
        </section>
      </div>

      <OrderSheet t={t} open={!!sheetFor} design={designs.find((d) => d.id === sheetFor) ?? null}
        buyer={madeFor} cat={cat} catName={catName} fabric={fabric} pcs={pcs} orderId={`TH-${nextOrder}`}
        onClose={() => setSheetFor(null)}
        onConfirm={(o) => {
          const id = `TH-${nextOrder}`
          setNextOrder(nextOrder + 1)
          update(sheetFor!, { state: 'ordered', orderId: id, order: o })
          setSheetFor(null)
          notify(`Order ${id} made for ${madeFor}: ${o.total} pcs, ${inr(o.value)}. Production starts today.`)
        }} />
    </section>
  )
}

function DesignCard({ d, t, pcs, shareHref, onShare, onLiked, onOrder }: {
    d: Design; t: T; pcs: string; shareHref: string; onShare: () => void; onLiked: () => void; onOrder: () => void
  }) {
    return (
      <li className={`dz ${d.state}`}>
        <div className="img"><img src={d.img} alt={`${d.name}: ${d.detail}`} loading="lazy" /></div>
        <div className="dz-info">
          <div className="dz-title">
            <div><b>{d.name}</b><span>{d.detail}</span></div>
            {d.state === 'shared' && <span className="chip blue">{t('Shared')} {d.sharedAt}</span>}
            {d.state === 'liked' && <span className="chip healthy">{t('Buyer liked')}</span>}
            {d.state === 'ordered' && <span className="chip healthy">{t('In production')}</span>}
          </div>
          <div className="dz-act">
            {d.state === 'new' && (
              <a className="pbtn light wide" href={shareHref} target="_blank" rel="noreferrer" onClick={onShare}>
                <I.Share size={16} /> {t('Share to buyer')}
              </a>
            )}
            {d.state === 'shared' && (
              <>
                <span className="wait">{t('Waiting for the buyer')}</span>
                <button className="pbtn dark" type="button" onClick={onLiked}><I.Check size={16} /> {t('Buyer liked it')}</button>
              </>
            )}
            {d.state === 'liked' && (
              <button className="pbtn dark wide" type="button" onClick={onOrder}><I.Plus size={17} /> {t('Make order')}</button>
            )}
            {d.state === 'ordered' && (
              <>
                <span className="wait"><b>Order {d.orderId}</b> · {d.order?.total ?? pcs} pcs · {inr(d.order?.value ?? 0)}<br />
                  {t('Delivery by')} {d.order && new Date(d.order.date + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} · {d.order && t(d.order.pay)}</span>
                <span className="started"><I.Check size={14} /> {t('Production started today')}</span>
              </>
            )}
          </div>
        </div>
      </li>
    )
  }
