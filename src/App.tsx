import { useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Logo } from './Brand'
import { DICT, SHOPS } from './i18n'
import type { Lang, T } from './i18n'
import ScooterLoader from './ScooterLoader'
import SetupLoader from './SetupLoader'
import { Avatar, MiniTag, StaffTag, sellText } from './Tag'
import type { Data, Stamp } from './Tag'

type Step = 'signin' | 'code' | 'details' | 'sell' | 'shops' | 'review' | 'waiting' | 'approved' | 'changes' | 'setup'
type Saved = { lang: Lang; step: Step; d: Data }

const KEY = 'kuppayam-demo-v1'
const EMPTY: Data = { contact: '', verified: false, name: '', photo: null, sell: [], shops: [], wa: true }

function load(): Saved {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const s = JSON.parse(raw) as Saved
      if (s.step === 'setup') s.step = 'approved'
      if (s.step === 'code') s.step = 'signin'
      return { lang: s.lang === 'ml' ? 'ml' : 'en', step: s.step || 'signin', d: { ...EMPTY, ...s.d } }
    }
  } catch { /* storage blocked: start fresh */ }
  return { lang: 'en', step: 'signin', d: EMPTY }
}

const STEP_NO: Record<Step, number> = { signin: 1, code: 1, details: 2, sell: 3, shops: 4, review: 5, waiting: 6, approved: 6, changes: 5, setup: 6 }
const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
const phoneDigits = (v: string) => { const d = v.replace(/\D/g, ''); return d.length === 12 && d.startsWith('91') ? d.slice(2) : d }
const isPhone = (v: string) => /^[6-9]\d{9}$/.test(phoneDigits(v)) && !/[a-z@]/i.test(v)
const fmtPhone = (v: string) => { const d = phoneDigits(v); return `+91 ${d.slice(0, 5)} ${d.slice(5)}` }

/* ---------- small UI bits ---------- */
function Title({ parts, period = '.', br }: { parts: string[]; period?: string; br?: boolean }) {
  return (
    <h1 className="h">
      {parts[0]}{br ? <br /> : ' '}<span className="hl">{parts[1]}</span>{parts[2] ?? period}
    </h1>
  )
}

function Btn({ children, onClick, disabled, busy, type = 'button' }: { children: ReactNode; onClick?: () => void; disabled?: boolean; busy?: boolean; type?: 'button' | 'submit' }) {
  return (
    <button type={type} className={`btn${busy ? ' busy' : ''}`} onClick={onClick} disabled={disabled || busy} aria-busy={busy}>
      {busy && <i className="spin" aria-hidden="true" />}{children}
    </button>
  )
}

function Icon({ name }: { name: 'back' | 'check' | 'lock' | 'search' | 'plus' | 'clock' | 'x' | 'phone' | 'chat' | 'alert' }) {
  const p: Record<string, ReactNode> = {
    back: <path d="M12.5 4.5L7 10l5.5 5.5M7.5 10H17" />,
    check: <path d="M4.5 10.5l3.5 3.5 7.5-8" />,
    lock: <><rect x="5" y="9" width="10" height="7.5" rx="2" /><path d="M7.2 9V7a2.8 2.8 0 015.6 0v2" /></>,
    search: <><circle cx="9" cy="9" r="5.5" /><path d="M13.2 13.2L17 17" /></>,
    plus: <path d="M10 4v12M4 10h12" />,
    clock: <><circle cx="10" cy="10" r="7" /><path d="M10 6v4.3l2.6 1.6" /></>,
    x: <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />,
    phone: <path d="M6.2 3.5h2l1.2 3.3-1.6 1.1a9 9 0 004.3 4.3l1.1-1.6 3.3 1.2v2A1.9 1.9 0 0114.6 16 12.6 12.6 0 014 5.4a1.9 1.9 0 012.2-1.9z" />,
    chat: <path d="M4 15.5l1-3.2A6.3 6.3 0 1110 16.3a6.4 6.4 0 01-2.9-.7L4 15.5z" />,
    alert: <><path d="M10 6v5" /><path d="M10 14h.01" /></>,
  }
  return <svg className={`ic ic-${name}`} viewBox="0 0 20 20" aria-hidden="true">{p[name]}</svg>
}

function LangToggle({ lang, set, dark }: { lang: Lang; set: (l: Lang) => void; dark?: boolean }) {
  return (
    <div className={`lang${dark ? ' dark' : ''}`} role="group" aria-label="Language">
      <button type="button" className={lang === 'en' ? 'on' : ''} aria-pressed={lang === 'en'} onClick={() => set('en')}>EN</button>
      <button type="button" className={lang === 'ml' ? 'on' : ''} aria-pressed={lang === 'ml'} onClick={() => set('ml')} lang="ml">മലയാളം</button>
    </div>
  )
}

function Progress({ step, t, label, done, saved, onBack }: { step: number; t: T; label?: string; done?: boolean; saved?: boolean; onBack?: () => void }) {
  return (
    <div className="prog-wrap">
      {onBack && <button type="button" className="back-sm" onClick={onBack} aria-label={t.back}><Icon name="back" /></button>}
      <div className={`prog${done ? ' done' : ''}`}>
        <div className="prog-top">
          {done
            ? <span className="prog-step">{t.allDone}</span>
            : <span><span className="prog-step">{t.stepOf(step)}</span><span className="prog-dot">·</span><span className="prog-name">{label ?? t.stepNames[step - 1]}</span></span>}
          {saved && <span className="saved"><Icon name="check" />{t.saved}</span>}
        </div>
        <div className="track"><span style={{ width: `${done ? 100 : (step / 5) * 100}%` }} /></div>
      </div>
    </div>
  )
}

function Back({ t, onClick }: { t: T; onClick: () => void }) {
  return <button type="button" className="back" onClick={onClick}><Icon name="back" />{t.back}</button>
}

/* ---------- steps ---------- */
function SignIn({ t, d, set, next }: { t: T; d: Data; set: (p: Partial<Data>) => void; next: () => void }) {
  const [v, setV] = useState(d.contact)
  const [touched, setTouched] = useState(false)
  const [sending, setSending] = useState(false)
  const ok = isEmail(v) || isPhone(v)
  const phone = isPhone(v)
  const err = touched && v.trim() !== '' && !ok
  const submit = () => {
    setTouched(true)
    if (!ok) return
    const contact = phone ? fmtPhone(v) : v.trim().toLowerCase()
    set({ contact, verified: false })
    setSending(true)
    window.setTimeout(next, 1100)
  }
  return (
    <form className="step" onSubmit={(e) => { e.preventDefault(); submit() }} noValidate>
      <p className="invite"><span className="invite-mark" aria-hidden="true" />{t.invited[0]}<b>{t.invited[1]}</b></p>
      <Title parts={t.welcome} br />
      <p className="body">{t.welcomeBody}</p>
      <label className="label" htmlFor="contact">{t.contactLabel}</label>
      <div className={`field${err ? ' err' : ''}${phone ? ' ok' : ''}`}>
        {phone && <span className="cc">+91</span>}
        <input id="contact" inputMode="email" autoComplete="username" placeholder={t.contactPh} value={v}
          onChange={(e) => setV(e.target.value)} onBlur={() => setTouched(true)} disabled={sending} aria-invalid={err} aria-describedby="contact-hint" />
        {phone && <Icon name="check" />}
      </div>
      <p id="contact-hint" className={`hint${err ? ' err' : ''}${phone && !err ? ' good' : ''}`} aria-live="polite">
        {sending ? t.sendingTo(phone ? fmtPhone(v) : v.trim()) : err ? t.contactErr : phone ? t.phoneOk : t.contactHint}
      </p>
      <Btn type="submit" disabled={!v.trim()} busy={sending}>{sending ? t.sending : t.sendCode}</Btn>
      <div className="login-row">
        <span>{t.already[0]}</span>
        <button type="button" className="login-btn" onClick={() => document.getElementById('contact')?.focus()}>{t.already[1]} →</button>
        <small>{t.already[2]}</small>
      </div>
    </form>
  )
}

function Code({ t, d, set, next, change }: { t: T; d: Data; set: (p: Partial<Data>) => void; next: () => void; change: () => void }) {
  const [digits, setDigits] = useState<string[]>(Array(6).fill(''))
  const [state, setState] = useState<'idle' | 'checking' | 'wrong' | 'verified'>('idle')
  const [left, setLeft] = useState(30)
  const [resent, setResent] = useState(false)
  const refs = useRef<(HTMLInputElement | null)[]>([])
  useEffect(() => { refs.current[0]?.focus() }, [])
  useEffect(() => {
    if (left <= 0) return
    const id = window.setTimeout(() => setLeft((s) => s - 1), 1000)
    return () => window.clearTimeout(id)
  }, [left])

  const check = (code: string) => {
    setState('checking')
    window.setTimeout(() => {
      if (code === '000000') {
        setState('wrong'); setDigits(Array(6).fill('')); refs.current[0]?.focus()
      } else {
        setState('verified'); set({ verified: true })
        window.setTimeout(next, 900)
      }
    }, 900)
  }
  const put = (i: number, raw: string) => {
    const nums = raw.replace(/\D/g, '')
    if (!nums) { const n = [...digits]; n[i] = ''; setDigits(n); return }
    const n = [...digits]
    for (let k = 0; k < nums.length && i + k < 6; k++) n[i + k] = nums[k]!
    setDigits(n)
    if (state === 'wrong') setState('idle')
    const nextI = Math.min(5, i + nums.length)
    refs.current[nextI]?.focus()
    if (n.every(Boolean)) check(n.join(''))
  }
  const sms = d.contact.startsWith('+91')
  const [a, b, c, link] = sms ? t.codeSms(d.contact) : t.codeSent(d.contact)
  const busy = state === 'checking' || state === 'verified'
  return (
    <div className="step">
      <Title parts={t.codeTitle} br />
      <p className="body">{a}<b>{b}</b>{c}<button type="button" className="link" onClick={change}>{link}</button></p>
      <div className={`otp${state === 'wrong' ? ' wrong' : ''}${state === 'verified' ? ' ok' : ''}`} role="group" aria-label={t.codeTitle.join(' ')}>
        {digits.map((v, i) => (
          <input key={i} ref={(el) => { refs.current[i] = el }} value={v} inputMode="numeric" autoComplete={i === 0 ? 'one-time-code' : 'off'}
            aria-label={`${i + 1}`} disabled={busy} maxLength={6}
            onChange={(e) => put(i, e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Backspace' && !v && i > 0) { const n = [...digits]; n[i - 1] = ''; setDigits(n); refs.current[i - 1]?.focus() } }}
            onPaste={(e) => { e.preventDefault(); put(i, e.clipboardData.getData('text')) }} />
        ))}
      </div>
      <p className={`hint${state === 'wrong' ? ' err' : ''}${state === 'verified' ? ' good' : ''}`} aria-live="polite">
        {state === 'wrong' ? t.wrongCode : state === 'verified' ? t.verifiedBody : t.codeWorks}
      </p>
      <p className="hint">
        {resent && left > 25 ? t.resent : left > 0
          ? t.resendIn(`0:${String(left).padStart(2, '0')}`)
          : <>{t.resendQ}<button type="button" className="link" onClick={() => { setLeft(30); setResent(true) }}>{t.resend}</button></>}
      </p>
      <Btn busy={state === 'checking'} disabled={!digits.every(Boolean) || state === 'verified'} onClick={() => check(digits.join(''))}>
        {state === 'checking' ? t.checking : state === 'verified' ? t.verified : t.cont}
      </Btn>
      <p className="demo-note">{t.demoCode}</p>
    </div>
  )
}

function shrink(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const s = 256, c = document.createElement('canvas'); c.width = s; c.height = s
      const k = Math.max(s / img.width, s / img.height), w = img.width * k, h = img.height * k
      c.getContext('2d')!.drawImage(img, (s - w) / 2, (s - h) / 2, w, h)
      URL.revokeObjectURL(url); resolve(c.toDataURL('image/jpeg', .82))
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('bad image')) }
    img.src = url
  })
}

function Details({ t, d, set, next }: { t: T; d: Data; set: (p: Partial<Data>) => void; next: () => void }) {
  const [touched, setTouched] = useState(false)
  const [photoState, setPhotoState] = useState<'idle' | 'uploading' | 'big'>('idle')
  const [pct, setPct] = useState(0)
  const file = useRef<HTMLInputElement>(null)
  const ok = d.name.trim().length > 1
  const err = touched && !ok
  const pick = async (f?: File) => {
    if (!f) return
    if (f.size > 5 * 1024 * 1024) { setPhotoState('big'); return }
    setPhotoState('uploading'); setPct(8)
    const tick = window.setInterval(() => setPct((p) => Math.min(92, p + 14)), 120)
    try {
      const data = await shrink(f)
      window.setTimeout(() => { window.clearInterval(tick); set({ photo: data }); setPhotoState('idle') }, 900)
    } catch { window.clearInterval(tick); setPhotoState('big') }
  }
  return (
    <form className="step" onSubmit={(e) => { e.preventDefault(); setTouched(true); if (ok) next() }} noValidate>
      <Title parts={t.aboutTitle} />
      <p className="body">{t.aboutBody}</p>
      <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { pick(e.target.files?.[0]); e.target.value = '' }} />
      <div className={`photo-row${photoState === 'big' ? ' err' : ''}`}>
        <button type="button" className="photo-btn" onClick={() => file.current?.click()} aria-label={d.photo ? t.changePhoto : t.addPhoto}>
          {d.photo ? <Avatar d={d} size={64} /> : <span className="photo-empty"><Icon name="plus" /></span>}
          {photoState === 'uploading' && <svg className="ring" viewBox="0 0 68 68"><circle cx="34" cy="34" r="32" pathLength={100} strokeDasharray={`${pct} 100`} /></svg>}
        </button>
        <div>
          {photoState === 'uploading' ? <><p className="photo-t">{t.uploading}</p><p className="photo-s">{pct}%</p></>
            : photoState === 'big' ? <><p className="photo-t err">{t.photoBig}</p><button type="button" className="link" onClick={() => file.current?.click()}>{t.tryPhoto}</button></>
              : d.photo ? <><p className="photo-t">{t.photoAdded}</p><button type="button" className="link" onClick={() => file.current?.click()}>{t.changePhoto}</button></>
                : <><p className="photo-t">{t.addPhoto}</p><p className="photo-s">{t.photoOptional}</p></>}
        </div>
      </div>
      <label className="label" htmlFor="name">{t.fullName}</label>
      <div className={`field${err ? ' err' : ''}`}>
        <input id="name" autoComplete="name" placeholder={t.namePh} value={d.name} onChange={(e) => set({ name: e.target.value })} onBlur={() => setTouched(true)} aria-invalid={err} />
      </div>
      {err && <p className="hint err">{t.nameErr}</p>}
      <div className="label-row"><span className="label">{t.areaLabel}</span><span className="locked"><Icon name="lock" />{t.setByOffice}</span></div>
      <div className="field locked-field"><span>{t.area}</span><Icon name="lock" /></div>
      <p className="hint">{t.areaHint}</p>
      <Btn type="submit" disabled={!ok || photoState === 'uploading'}>{t.cont}</Btn>
    </form>
  )
}

function Sell({ t, d, set, next }: { t: T; d: Data; set: (p: Partial<Data>) => void; next: () => void }) {
  const toggle = (k: string) => set({ sell: d.sell.includes(k) ? d.sell.filter((x) => x !== k) : [...d.sell, k] })
  const group = (title: string, items: string[], p: string) => (
    <fieldset className="chips">
      <legend>{title}</legend>
      <div>
        {items.map((label, i) => {
          const k = `${p}${i}`, on = d.sell.includes(k)
          return <button key={k} type="button" className={`chip${on ? ' on' : ''}`} aria-pressed={on} onClick={() => toggle(k)}>{on && <Icon name="check" />}{label}</button>
        })}
      </div>
    </fieldset>
  )
  return (
    <div className="step">
      <Title parts={t.sellTitle} />
      <p className="body">{t.sellBody}</p>
      {group(t.tshirts, t.tItems, 't')}
      {group(t.shirts, t.sItems, 's')}
      <Btn disabled={!d.sell.length} onClick={next}>{t.cont}</Btn>
      {!d.sell.length && <p className="note">{t.pickOne}</p>}
    </div>
  )
}

function Shops({ t, lang, d, set, next }: { t: T; lang: Lang; d: Data; set: (p: Partial<Data>) => void; next: () => void }) {
  const [q, setQ] = useState('')
  const found = q.trim() ? SHOPS.filter((s) => s.name.toLowerCase().includes(q.trim().toLowerCase())) : []
  const add = (id: string) => { if (!d.shops.includes(id)) set({ shops: [...d.shops, id] }); setQ('') }
  const mine = d.shops.map((id) => SHOPS.find((s) => s.id === id)!).filter(Boolean)
  return (
    <div className="step">
      <Title parts={t.shopsTitle} />
      <p className="body">{t.shopsBody}</p>
      <div className="field search">
        <Icon name="search" />
        <input placeholder={t.searchShop} value={q} onChange={(e) => setQ(e.target.value)} aria-label={t.searchShop} />
        {q && <button type="button" className="clear" onClick={() => setQ('')} aria-label={t.close}><Icon name="x" /></button>}
      </div>
      {q.trim() && (
        <ul className="results">
          {found.map((s) => {
            const has = d.shops.includes(s.id)
            return (
              <li key={s.id}>
                <span className="shop-ini">{s.name.split(' ').map((w) => w[0]).join('')}</span>
                <span className="shop-txt"><b>{s.name}</b><small>{s.place[lang]}</small></span>
                <button type="button" className={`add${has ? ' has' : ''}`} disabled={has} onClick={() => add(s.id)}>{has ? t.added : t.add}</button>
              </li>
            )
          })}
          {!found.length && <li className="none">{t.noMatch}</li>}
        </ul>
      )}
      {!q.trim() && !mine.length && <p className="hint">{t.cantFind}</p>}
      {!q.trim() && mine.length > 0 && (
        <div className="mine">
          <p className="mine-h"><Icon name="check" />{t.shopsAdded(mine.length)}</p>
          <ul className="results">
            {mine.map((s) => (
              <li key={s.id}>
                <span className="shop-ini">{s.name.split(' ').map((w) => w[0]).join('')}</span>
                <span className="shop-txt"><b>{s.name}</b><small>{s.place[lang]}</small></span>
                <button type="button" className="rm" onClick={() => set({ shops: d.shops.filter((x) => x !== s.id) })} aria-label={`${t.remove} ${s.name}`}><Icon name="x" /></button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <Btn disabled={!d.shops.length} onClick={next}>{t.cont}</Btn>
      <button type="button" className="link center" onClick={next}>{t.skip}</button>
    </div>
  )
}

function Review({ t, d, go, send }: { t: T; d: Data; go: (s: Step) => void; send: () => void }) {
  const [busy, setBusy] = useState(false)
  const phone = d.contact.startsWith('+91')
  const names = d.shops.map((id) => SHOPS.find((s) => s.id === id)?.name).filter(Boolean).join(', ')
  const rows: [string, string, Step][] = [
    [phone ? t.rPhone : t.rEmail, d.contact, 'signin'],
    [t.rName, `${d.name.trim()} · ${t.area.replace(' · ', ', ')}`, 'details'],
    [t.rSell, sellText(d, t, 8), 'sell'],
    [t.rShops, names || t.noShops, 'shops'],
  ]
  return (
    <div className="step">
      <Title parts={t.reviewTitle} />
      <p className="body">{t.reviewBody}</p>
      <dl className="summary">
        {rows.map(([k, v, s]) => (
          <div key={k}><dt>{k}</dt><dd>{v}</dd><button type="button" className="link" onClick={() => go(s)}>{t.edit}</button></div>
        ))}
      </dl>
      <Btn busy={busy} onClick={() => { setBusy(true); window.setTimeout(send, 900) }}>{t.sendOffice}</Btn>
      <p className="note">{t.officeWill}</p>
    </div>
  )
}

function Waiting({ t, d, go, approve, ask }: { t: T; d: Data; go: (s: Step) => void; approve: () => void; ask: () => void }) {
  const phone = d.contact.startsWith('+91')
  return (
    <div className="step">
      <span className="badge-ic warn"><Icon name="clock" /></span>
      <Title parts={t.sentTitle} />
      <p className="body">{phone ? t.sentSms(d.contact) : t.sentEmail(d.contact)}</p>
      <ol className="status">
        <li className="done"><span><Icon name="check" /></span>{t.sDetails}</li>
        <li className="now"><span /><b>{t.sChecking}</b><em>{t.sUsually}</em></li>
        <li className="later"><span />{t.sReady}</li>
      </ol>
      <p className="hint">{t.changeQ}<button type="button" className="link" onClick={() => go('review')}>{t.editDetails}</button></p>
      <div className="demo">
        <button type="button" onClick={approve}>{t.demoApprove}</button>
        <button type="button" onClick={ask}>{t.demoChanges}</button>
      </div>
    </div>
  )
}

function Approved({ t, d, set, start }: { t: T; d: Data; set: (p: Partial<Data>) => void; start: () => void }) {
  const first = d.name.trim().split(/\s+/)[0] ?? ''
  const [a, b] = t.inTitle(first)
  return (
    <div className="step">
      <span className="badge-ic ok"><Icon name="check" /></span>
      <Title parts={[a, b]} />
      <p className="body">{t.approvedBody}</p>
      <div className="wa">
        <span className="wa-ic"><Icon name="chat" /></span>
        <span className="wa-txt"><b>{t.waTitle}</b><small>{t.waBody}</small></span>
        <button type="button" role="switch" aria-checked={d.wa} aria-label={t.waTitle} className={`switch${d.wa ? ' on' : ''}`} onClick={() => set({ wa: !d.wa })}><i /></button>
      </div>
      <Btn onClick={start}>{t.startOrders}</Btn>
      <p className="note">{t.alsoSent(d.contact)}</p>
    </div>
  )
}

function Changes({ t, fix }: { t: T; fix: () => void }) {
  return (
    <div className="step">
      <span className="badge-ic warn"><Icon name="alert" /></span>
      <Title parts={t.fixTitle} />
      <p className="body">{t.fixBody}</p>
      <blockquote className="office-note"><span>{t.fromOffice}</span>{t.officeNote}</blockquote>
      <Btn onClick={fix}>{t.fixDetails}</Btn>
    </div>
  )
}

function Help({ t, close }: { t: T; close: () => void }) {
  const [msg, setMsg] = useState(false)
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [close])
  return (
    <div className="sheet-bg" onClick={close}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={t.needHelp} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head"><b>{t.needHelp}</b><button type="button" className="rm" onClick={close} aria-label={t.close}><Icon name="x" /></button></div>
        <p className="body">{t.helpTitle}</p>
        <button type="button" className="help-row" onClick={() => setMsg(true)}><span className="help-ic"><Icon name="phone" /></span><span><b>{t.callOffice}</b><small>{t.callSub}</small></span></button>
        <button type="button" className="help-row" onClick={() => setMsg(true)}><span className="help-ic wa"><Icon name="chat" /></span><span><b>{t.waOffice}</b><small>{t.waSub}</small></span></button>
        {msg && <p className="hint" role="status">{t.noNumber}</p>}
      </div>
    </div>
  )
}

/* ---------- app ---------- */
export default function App() {
  const init = useMemo(load, [])
  const [lang, setLang] = useState<Lang>(init.lang)
  const [step, setStep] = useState<Step>(init.step)
  const [d, setD] = useState<Data>(init.d)
  const [booting, setBooting] = useState(true)
  const [help, setHelp] = useState(false)
  const [editing, setEditing] = useState(false)
  const t = DICT[lang]
  const main = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fast = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const id = window.setTimeout(() => setBooting(false), fast ? 900 : 3400)
    return () => window.clearTimeout(id)
  }, [])
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify({ lang, step, d })) } catch { /* ignore */ }
  }, [lang, step, d])
  useEffect(() => { document.documentElement.lang = lang === 'ml' ? 'ml' : 'en' }, [lang])
  useEffect(() => { main.current?.scrollTo?.({ top: 0 }); window.scrollTo({ top: 0 }) }, [step])

  const set = (p: Partial<Data>) => setD((x) => ({ ...x, ...p }))
  const go = (s: Step) => { setEditing(s !== 'review' && (step === 'review' || step === 'waiting')); setStep(s) }
  const after = (s: Step) => () => { if (editing && s !== 'code') { setEditing(false); setStep('review') } else setStep(s) }
  const restart = () => { setD(EMPTY); setEditing(false); setStep('signin') }

  if (booting) return <div className={`app lang-${lang}`}><ScooterLoader t={t} /></div>
  if (step === 'setup') return <div className={`app lang-${lang}`}><SetupLoader name={d.name} t={t} onRestart={restart} /></div>

  const n = STEP_NO[step]
  const done = step === 'waiting' || step === 'approved'
  const stamp: Stamp = step === 'waiting' ? 'pending' : step === 'approved' ? 'approved' : step === 'changes' ? 'fix' : null
  const prev: Partial<Record<Step, Step>> = { sell: 'details', shops: 'sell', review: 'shops' }
  const back = prev[step]
  const onBack = back && !editing ? () => setStep(back) : undefined
  const caption = t.captions[step as keyof T['captions']] ?? ''

  const body = (() => {
    switch (step) {
      case 'signin': return <SignIn key={lang} t={t} d={d} set={set} next={() => { setEditing(false); setStep('code') }} />
      case 'code': return <Code t={t} d={d} set={set} next={after('details')} change={() => setStep('signin')} />
      case 'details': return <Details t={t} d={d} set={set} next={after('sell')} />
      case 'sell': return <Sell t={t} d={d} set={set} next={after('shops')} />
      case 'shops': return <Shops t={t} lang={lang} d={d} set={set} next={after('review')} />
      case 'review': return <Review t={t} d={d} go={go} send={() => setStep('waiting')} />
      case 'waiting': return <Waiting t={t} d={d} go={go} approve={() => setStep('approved')} ask={() => setStep('changes')} />
      case 'approved': return <Approved t={t} d={d} set={set} start={() => setStep('setup')} />
      case 'changes': return <Changes t={t} fix={() => { setEditing(true); setStep('details') }} />
    }
  })()

  return (
    <div className={`app lang-${lang}`}>
      <div className="shell">
        <main className="form" ref={main}>
          <div className="form-in">
            <header className="top">
              <Logo />
              <LangToggle lang={lang} set={setLang} />
            </header>
            <Progress step={n} t={t} done={done} saved={n >= 2 && !done}
              label={step === 'changes' ? t.changesStep : undefined}
              onBack={onBack} />
            {onBack && <Back t={t} onClick={onBack} />}
            <div key={step} className="enter">{body}</div>
            <button type="button" className="help" onClick={() => setHelp(true)}>{t.needHelp}</button>
          </div>
        </main>
        <aside className="preview" aria-label={t.salesStaff}>
          <div className="preview-tag"><StaffTag d={d} t={t} lang={lang} step={n} stamp={stamp} /></div>
          {caption && <p className="caption"><i />{caption}</p>}
        </aside>
        <div className="m-head">
          <div className="m-bar"><Logo mark={34} word={22} color="#fff" /><LangToggle lang={lang} set={setLang} dark /></div>
          <MiniTag d={d} t={t} step={n} />
        </div>
      </div>
      {help && <Help t={t} close={() => setHelp(false)} />}
    </div>
  )
}
