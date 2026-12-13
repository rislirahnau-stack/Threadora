import { ButtonMark, Wordmark } from './Brand'
import type { Lang, T } from './i18n'
import { SHOPS } from './i18n'

export type Data = {
  contact: string
  verified: boolean
  name: string
  photo: string | null
  sell: string[]
  shops: string[]
  wa: boolean
}

export type Stamp = 'pending' | 'approved' | 'fix' | null

export const initials = (n: string) =>
  n.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('')

export function sellText(d: Data, t: T, max = 4) {
  const label = (k: string) => (k[0] === 't' ? t.tItems : t.sItems)[Number(k.slice(1))]
  const names = d.sell.map(label)
  return names.length > max ? `${names.slice(0, max).join(', ')} +${names.length - max}` : names.join(', ')
}

export function shopsShort(d: Data) {
  const names = d.shops.map((id) => SHOPS.find((s) => s.id === id)?.name).filter(Boolean) as string[]
  if (!names.length) return ''
  return names.length > 1 ? `${names[0]} +${names.length - 1}` : names[0]
}

function Check() {
  return (
    <span className="tag-check" aria-hidden="true">
      <svg viewBox="0 0 20 20"><path d="M6 10.4l2.6 2.6 5.4-5.8" fill="none" stroke="#111" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </span>
  )
}

export function Avatar({ d, size, dashed = true }: { d: Data; size: number; dashed?: boolean }) {
  const ini = initials(d.name)
  if (d.photo) return <img className="avatar" src={d.photo} alt="" style={{ width: size, height: size }} />
  if (ini) return <span className="avatar ini" style={{ width: size, height: size, fontSize: size * .3 }}>{ini}</span>
  return <span className={`avatar empty${dashed ? ' dashed' : ''}`} style={{ width: size, height: size }} />
}

/** Desktop: the big hanging staff tag on the denim photo. */
export function StaffTag({ d, t, lang, step, stamp }: { d: Data; t: T; lang: Lang; step: number; stamp: Stamp }) {
  const area = step >= 2 ? t.area : ''
  const rows: [string, string, string, boolean][] = [
    [t.tEmail, d.contact, t.phContact, d.verified],
    [t.tName, d.name.trim(), t.phName, d.name.trim().length > 1],
    [t.tArea, area, t.phArea, step > 2],
    [t.tSell, sellText(d, t), t.phSell, d.sell.length > 0 && step > 3],
    [t.tShops, shopsShort(d), t.phShops, d.shops.length > 0 && step > 4],
  ]
  return (
    <div className={`tag lang-${lang}`}>
      <svg className="tag-string" viewBox="0 0 12 118" aria-hidden="true"><path d="M3.07 .6C21.07 41.55-4.93 76.65 3.07 117.6" stroke="#F2620F" strokeWidth="3" fill="none" /></svg>
      <span className="tag-hole" />
      <div className="tag-brand">
        <ButtonMark size={46} />
        <div>
          <Wordmark height={32} />
          <p className="tag-role">{t.salesStaff}</p>
        </div>
      </div>
      <hr />
      <div className="tag-photo">
        {d.photo || initials(d.name)
          ? <Avatar d={d} size={88} />
          : <span className="avatar empty dashed" style={{ width: 88, height: 88 }}><em>{t.photo}</em></span>}
        {stamp && <span className={`stamp ${stamp}`}>{stamp === 'pending' ? t.pending : stamp === 'approved' ? t.approved : t.fixNeeded}</span>}
      </div>
      <dl>
        {rows.map(([label, value, ph, done], i) => (
          <div key={label} className="tag-row">
            <dt>{label}</dt>
            <dd className={value ? '' : 'ph'}>{value || ph}</dd>
            {i === 0 && d.contact && !d.verified ? <span className="tag-wait">{t.waitingCode}</span> : done && <Check />}
          </div>
        ))}
      </dl>
    </div>
  )
}

/** Mobile: the small tag card in the denim header. */
export function MiniTag({ d, t, step }: { d: Data; t: T; step: number }) {
  const sub = d.shops.length && step > 4 ? shopsShort(d) : d.contact
  return (
    <div className="mini">
      <span className="mini-hole" />
      <Avatar d={d} size={44} />
      <div className="mini-text">
        <p className="tag-role">{t.salesStaff}</p>
        <p className={`mini-name${d.name.trim() ? '' : ' ph'}`}>{d.name.trim() || t.phName}</p>
        <p className="mini-sub">{sub || t.phContact}</p>
      </div>
      <span className="mini-dots" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((i) => <b key={i} className={i < step || step > 5 ? 'on' : ''} />)}
      </span>
    </div>
  )
}
