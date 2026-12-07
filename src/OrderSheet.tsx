import { useEffect, useMemo, useRef, useState } from 'react'
import * as I from './components/Icons'
import { inr } from './dashData'

// Confirm sheet shown when the buyer liked a design and the staff tap "Make order".
// Nothing is sent to the office until the staff check sizes, price, date and payment.

type T = (s: string) => string
export type OrderDraft = { sizes: Record<string, number>; total: number; price: number; value: number; date: string; pay: string; note: string }

const SIZES: Record<string, string[]> = { kids: ['3–4 y', '5–6 y', '7–8 y'] }
const SPLIT: Record<number, number[]> = { 3: [0.3, 0.4, 0.3], 5: [0.1, 0.25, 0.3, 0.25, 0.1] }
const PRICE: Record<string, number> = { gowns: 650, kurtis: 320, kids: 240, ethnic: 780 }
const PAY = ['Advance 30%', 'Credit 30 days', 'On delivery']
const MIN_DAYS = 10

const iso = (d: Date) => d.toISOString().slice(0, 10)
const addDays = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return d }
const nice = (s: string) => new Date(s + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })

function split(total: number, sizes: string[]) {
  const w = SPLIT[sizes.length]
  const out = sizes.map((_, i) => Math.round(total * w[i]))
  out[Math.floor(sizes.length / 2)] += total - out.reduce((a, b) => a + b, 0)
  return Object.fromEntries(sizes.map((s, i) => [s, out[i]]))
}

export function OrderSheet({ t, open, design, buyer, cat, catName, fabric, pcs, orderId, onClose, onConfirm }: {
  t: T; open: boolean; design: { name: string; detail: string; img: string } | null; buyer: string
  cat: string; catName: string; fabric: string; pcs: string; orderId: string
  onClose: () => void; onConfirm: (o: OrderDraft) => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const sizeList = SIZES[cat] ?? ['S', 'M', 'L', 'XL', 'XXL']
  const [sizes, setSizes] = useState<Record<string, number>>({})
  const [price, setPrice] = useState('')
  const [date, setDate] = useState('')
  const [pay, setPay] = useState(PAY[0])
  const [note, setNote] = useState('')

  // Fresh values every time the sheet opens for a design.
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && design) {
      setSizes(split(Math.max(0, parseInt(pcs) || 0), sizeList))
      setPrice(String(PRICE[cat] ?? 400))
      setDate(iso(addDays(21)))
      setPay(PAY[0]); setNote('')
      if (!d.open) d.showModal()
    } else if (d.open) d.close()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, design])

  const total = useMemo(() => Object.values(sizes).reduce((a, b) => a + b, 0), [sizes])
  const rate = parseInt(price) || 0
  const value = total * rate
  const minDate = iso(addDays(MIN_DAYS))
  const problem = total === 0 ? t('Add pieces for at least one size.')
    : rate === 0 ? t('Add the price per piece.')
    : !date || date < minDate ? `${t('Delivery needs at least')} ${MIN_DAYS} ${t('days')} (${nice(minDate)}).`
    : ''

  const setSize = (s: string, v: string) => setSizes((x) => ({ ...x, [s]: Math.min(9999, parseInt(v.replace(/\D/g, '')) || 0) }))
  const step = (s: string, by: number) => setSizes((x) => ({ ...x, [s]: Math.max(0, (x[s] || 0) + by) }))

  return (
    <dialog ref={ref} className="osheet" aria-labelledby="os-title" onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose() }}>
      {design && (
        <form method="dialog" className="os-in" onSubmit={(e) => {
          e.preventDefault()
          if (problem) return
          onConfirm({ sizes, total, price: rate, value, date, pay, note: note.trim() })
        }}>
          <header className="os-head">
            <img src={design.img} alt="" />
            <div>
              <p className="eyebrow">{t('Buyer liked it')} · {orderId}</p>
              <h2 id="os-title">{t('Confirm the order')}</h2>
              <span>{design.name} · {catName} · {fabric} · {t('for')} <b>{buyer}</b></span>
            </div>
            <button type="button" className="icon-btn" aria-label={t('Close')} onClick={onClose}><I.X size={18} /></button>
          </header>

          <div className="os-body">
            <fieldset className="fld">
              <legend className="lbl">{t('Sizes and pieces')}</legend>
              <div className="os-sizes" style={{ gridTemplateColumns: `repeat(${sizeList.length}, minmax(0, 1fr))` }}>
                {sizeList.map((s) => (
                  <div key={s} className="os-size">
                    <label htmlFor={`os-${s}`}>{s}</label>
                    <input id={`os-${s}`} inputMode="numeric" value={sizes[s] ?? 0} onChange={(e) => setSize(s, e.target.value)} onFocus={(e) => e.target.select()} />
                    <div className="os-step">
                      <button type="button" aria-label={`${s} −10`} onClick={() => step(s, -10)}>−</button>
                      <button type="button" aria-label={`${s} +10`} onClick={() => step(s, 10)}>+</button>
                    </div>
                  </div>
                ))}
              </div>
              <p className="os-total">{t('Total')} <b>{total} pcs</b></p>
            </fieldset>

            <div className="os-row">
              <label className="opt"><span>{t('Price per piece')}</span>
                <div className="os-money">₹<input inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value.replace(/\D/g, '').slice(0, 5))} /></div>
              </label>
              <label className="opt"><span>{t('Delivery by')}</span>
                <input type="date" min={minDate} value={date} onChange={(e) => setDate(e.target.value)} />
              </label>
            </div>

            <div className="fld">
              <span className="lbl" id="os-pay">{t('Payment')}</span>
              <div className="seg os-pay" role="radiogroup" aria-labelledby="os-pay">
                {PAY.map((p) => (
                  <button key={p} type="button" role="radio" aria-checked={pay === p} aria-selected={pay === p} onClick={() => setPay(p)}>{t(p)}</button>
                ))}
              </div>
            </div>

            <div className="fld">
              <label className="lbl" htmlFor="os-note">{t('Note for the office')} <i>({t('optional')})</i></label>
              <div className="box"><textarea id="os-note" rows={2} maxLength={200} value={note} onChange={(e) => setNote(e.target.value)}
                placeholder={t('Packing, labels, colour changes…')} /></div>
            </div>
          </div>

          <footer className="os-foot">
            <div className="os-sum">
              <span>{total} pcs × {inr(rate)}</span>
              <b>{inr(value)}</b>
              {pay === PAY[0] && value > 0 && <span>{t('Advance')} {inr(Math.round(value * 0.3))}</span>}
            </div>
            {problem && <p className="os-err" role="alert"><I.Alert size={15} /> {problem}</p>}
            <div className="os-btns">
              <button type="button" className="pbtn light" onClick={onClose}>{t('Cancel')}</button>
              <button type="submit" className="pbtn dark" disabled={!!problem}><I.Check size={16} /> {t('Confirm and start production')}</button>
            </div>
          </footer>
        </form>
      )}
    </dialog>
  )
}
