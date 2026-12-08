import { useEffect, useRef, useState, type ReactNode } from 'react'
import Splash, { SPLASH_MS } from './Splash'
import Opening, { OPENING_MS } from './Opening'
import * as I from './components/Icons'
import { BundlesPhone, Card, PhoneSms, Rack, Shop, ShopOpen, TaskBoard } from './components/Illustrations'
import { Dashboard } from './Dashboard'
import './task.css'
import { hasSupabase, supabase } from './lib/supabase'
import { friendly, loadProfile, saveProfile, sendOtp, signOut, submitForReview, uploadPhoto, verifyOtp, type DraftPatch } from './lib/onboarding'

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

type Screen =
  | 'splash' | 'task' | 'email' | 'otp' | 'details' | 'categories'
  | 'review' | 'approved' | 'ready' | 'opening' | 'dashboard'

export const CATEGORIES = [
  { id: 'kurtis', t: 'Kurtis', d: 'Daily and office wear' },
  { id: 'western', t: 'Western dresses', d: 'Tops, dresses, co-ords' },
  { id: 'ethnic', t: 'Ethnic wear', d: 'Traditional wear' },
  { id: 'gowns', t: 'Gowns', d: 'Occasion wear' },
  { id: 'kids', t: 'Kids wear', d: "Children's clothing" },
  { id: 'night', t: 'Nightwear', d: 'Nighties' },
]

export const TASKS = [
  { id: 'orders', t: 'Create orders', d: 'Turn enquiries into confirmed orders', can: 'Create orders and track payments' },
  { id: 'stock', t: 'Check stock', d: 'See what is available before you confirm', can: 'Check live stock by size and colour' },
  { id: 'payments', t: 'Follow up payments', d: 'Track pending amounts and send reminders', can: 'Follow up pending payments' },
  { id: 'catalogue', t: 'Share catalogue', d: 'Send dress photos and wholesale prices', can: 'Share the catalogue and prices in one tap' },
] as const
type TaskId = (typeof TASKS)[number]['id']

// Set by the office (read-only for sales staff)
export const OFFICE = { role: 'Sales staff', area: 'Kottakkal, Malappuram', approver: 'Rafeeq' }

const DEMO_WRONG_CODE = '000000'
const RESEND_SECONDS = 30
const MAX_TRIES = 3
const DRAFT_KEY = 'threadora.draft'
const CHAT_URL = 'https://wa.me/?text=' + encodeURIComponent('Hi, I need help logging in to Threadora.')

type Draft = { email: string; name: string; photo: string | null; cats: string[] }

function loadDraft(): Partial<Draft> {
  try { return JSON.parse(localStorage.getItem(DRAFT_KEY) || '{}') } catch { return {} }
}
function saveDraft(d: Draft) {
  try { localStorage.setItem(DRAFT_KEY, JSON.stringify(d)) } catch {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...d, photo: null })) } catch { /* storage off */ }
  }
}
function clearDraft() { try { localStorage.removeItem(DRAFT_KEY) } catch { /* storage off */ } }

const fmtTime = (d: Date) => d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase()
const initials = (name: string) => name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase() || '?'
const firstName = (name: string) => name.trim().split(/\s+/)[0] || 'there'

/* ------------------------------------------------------------------ */
/* App                                                                 */
/* ------------------------------------------------------------------ */

export default function App() {
  const draft = useRef(loadDraft()).current
  const [screen, setScreen] = useState<Screen>('splash')
  const [email, setEmail] = useState(draft.email ?? '')
  const [name, setName] = useState(draft.name ?? '')
  const [photo, setPhoto] = useState<string | null>(draft.photo ?? null)
  const [cats, setCats] = useState<string[]>(draft.cats ?? [])
  const [resumeTo, setResumeTo] = useState<Screen | null>(draft.name ? 'details' : null)
  const [sentAt, setSentAt] = useState<Date | null>(null)
  const [approvedAt, setApprovedAt] = useState<Date | null>(null)
  const [task, setTask] = useState<TaskId | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  const go = (s: Screen) => { setScreen(s); window.scrollTo(0, 0) }
  const notify = (msg: string) => setToast(msg)

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3200)
    return () => clearTimeout(t)
  }, [toast])

  // Auto-advancing screens
  useEffect(() => {
    let t: number | undefined
    if (screen === 'splash') t = window.setTimeout(async () => {
      // Opened from the email login link (or still logged in): skip straight past login
      const session = hasSupabase ? (await supabase!.auth.getSession()).data.session : null
      if (session) { setEmail(session.user.email ?? ''); afterLogin() } else go('task')
    }, SPLASH_MS)
    if (screen === 'opening') t = window.setTimeout(() => go('dashboard'), OPENING_MS)
    return () => clearTimeout(t)
  }, [screen])

  // Supabase: save answers in the background; demo mode keeps them in this browser only
  const persist = (patch: DraftPatch) => {
    if (hasSupabase) saveProfile(patch).catch(() => notify('Could not save. Check your internet.'))
  }
  const persistDetails = async () => {
    if (!hasSupabase) return
    try {
      let url = photo
      if (photo?.startsWith('data:')) { url = await uploadPhoto(photo); setPhoto(url) }
      await saveProfile({ full_name: name.trim(), photo_url: url })
    } catch { notify('Could not save your details. Check your internet.') }
  }
  const afterLogin = async () => {
    try {
      const p = await loadProfile()
      if (p?.full_name) setName(p.full_name)
      if (p?.photo_url) setPhoto(p.photo_url)
      if (p?.categories?.length) setCats(p.categories)
      if (p?.first_task && TASKS.some((x) => x.id === p.first_task)) setTask(p.first_task as TaskId)
      else if (task) persist({ first_task: task })
      if (p && (p.status === 'submitted' || p.status === 'approved')) {
        setSentAt(new Date(p.submitted_at ?? Date.now()))
        setApprovedAt(p.approved_at ? new Date(p.approved_at) : new Date())
        // Returning staff: already approved, so skip the approved / ready screens
        go('opening'); return
      }
      if (p?.full_name) notify('Welcome back. Continue from where you left.')
    } catch { notify('Could not load your saved details.') }
    go('details')
  }

  // Link clicked in another tab: the waiting login screen continues by itself
  const screenRef = useRef(screen)
  screenRef.current = screen
  const afterLoginRef = useRef(afterLogin)
  afterLoginRef.current = afterLogin
  useEffect(() => {
    if (!hasSupabase) return
    const { data } = supabase!.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session && (screenRef.current === 'email' || screenRef.current === 'otp')) {
        setEmail(session.user.email ?? '')
        setTimeout(() => afterLoginRef.current(), 0)
      }
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const restart = () => {
    if (hasSupabase) signOut().catch(() => {})
    clearDraft()
    setEmail(''); setName(''); setPhoto(null); setCats([]); setResumeTo(null); setSentAt(null); setApprovedAt(null); setTask(null)
    go('splash')
  }

  if (screen === 'splash') {
    return (
      <Splash />
    )
  }

  if (screen === 'opening') return <Opening name={name} />

  if (screen === 'dashboard') {
    return (
      <>
        <Dashboard name={name} photo={photo} cats={cats} task={task === 'stock' || task === 'payments' || task === 'orders' || task === 'catalogue' ? task : null} />
        <button className="restart" onClick={restart}><I.LogOut size={14} /> Log out</button>
      </>
    )
  }

  const step = ({ task: 1, email: 2, otp: 2, details: 3, categories: 4, review: 5 } as Record<string, number>)[screen] ?? 6
  const art: Record<string, ReactNode> = {
    task: <TaskBoard />, email: <Shop />, otp: <PhoneSms />, details: <Card />, categories: <Rack />,
    review: <BundlesPhone sent />, approved: <BundlesPhone />, ready: <ShopOpen />,
  }

  return (
    <div className="shell">
      <aside className="left">
        <div className="logo">Threadora<span className="dot">.</span></div>
        <div className="art" key={screen}>{art[screen]}</div>
        <Stepper current={step} />
        <div className="foot"><I.Shield size={14} /> Your details stay inside your business.</div>
      </aside>

      <main className="right">
        <div className="top-pills">
          {(screen === 'details' || screen === 'categories' || screen === 'review') && (
            <button className="help-pill" onClick={restart}>
              <I.LogOut size={14} /> Log out
            </button>
          )}
          <a className="help-pill" href={CHAT_URL} target="_blank" rel="noreferrer">
            <I.Help size={14} /> Need help?
          </a>
        </div>

        {screen === 'task' && (
          <TaskScreen
            task={task} setTask={setTask}
            onContinue={() => go('email')}
            onSkip={() => { setTask(null); go('email') }}
          />
        )}
        {screen === 'email' && (
          <EmailScreen
            email={email}
            onSent={(e) => { setEmail(e); go('otp') }}
          />
        )}
        {screen === 'otp' && (
          <OtpScreen
            email={email}
            onChange={() => go('email')}
            onVerified={() => {
              if (hasSupabase) { afterLogin(); return }
              // Details already sent to the office: logging in again shows the approval, not the setup again
              if (sentAt) { go('opening'); return }
              if (resumeTo) { notify('Welcome back. Continue from where you left.'); setResumeTo(null) }
              go('details')
            }}
            notify={notify}
          />
        )}
        {screen === 'details' && (
          <DetailsScreen
            name={name} setName={setName} photo={photo} setPhoto={setPhoto} email={email}
            onBack={() => go('otp')}
            onNext={() => { persistDetails(); go('categories') }}
            onExit={() => {
              saveDraft({ email, name, photo, cats })
              persistDetails().then(() => { if (hasSupabase) signOut().catch(() => {}) })
              setResumeTo('details')
              notify('Saved. Log in with the same email to continue.')
              go('email')
            }}
            notify={notify}
          />
        )}
        {screen === 'categories' && (
          <CategoriesScreen
            cats={cats} setCats={setCats}
            onBack={() => go('details')}
            onNext={() => { persist({ categories: cats }); go('review') }}
            onSkip={() => { setCats([]); persist({ categories: [] }); go('review') }}
          />
        )}
        {screen === 'review' && (
          <ReviewScreen
            name={name} email={email} cats={cats}
            onEditName={() => go('details')}
            onEditCats={() => go('categories')}
            onBack={() => go('categories')}
            onSent={async () => {
              if (hasSupabase) {
                try { await submitForReview({ full_name: name.trim(), categories: cats, first_task: task }) }
                catch (e) { notify(friendly(e)); return }
              }
              clearDraft(); const now = new Date(); setSentAt(now); setApprovedAt(now); go('opening') }}
          />
        )}
        {screen === 'approved' && (
          <ApprovedScreen sentAt={sentAt ?? new Date()} approvedAt={approvedAt ?? new Date()} email={email} onContinue={() => go('ready')} />
        )}
        {screen === 'ready' && (
          <ReadyScreen
            name={name} photo={photo} cats={cats} task={task} approvedAt={approvedAt ?? new Date()}
            onGo={() => { clearDraft(); go('opening') }}
          />
        )}
      </main>

      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

const STEPS = [
  { t: 'Your work', d: 'Orders, stock or payments' },
  { t: 'Verify email', d: hasSupabase ? 'Login link sent to your email' : 'Code sent to your email' },
  { t: 'Your details', d: 'Name and photo' },
  { t: 'Categories', d: 'What you sell' },
  { t: 'Review & submit', d: 'Send to the office' },
]

function Stepper({ current }: { current: number }) {
  return (
    <ol className="stepper" aria-label="Setup progress">
      {STEPS.map((s, i) => {
        const n = i + 1
        const state = n < current ? 'done' : n === current ? 'current' : 'upcoming'
        return (
          <li key={s.t} className={state} aria-current={state === 'current' ? 'step' : undefined}>
            <span className="num">{state === 'done' ? <I.Check size={13} strokeWidth={2.5} /> : n}</span>
            <div>
              <div className="t">{s.t}</div>
              <div className="d">{s.d}</div>
            </div>
          </li>
        )
      })}
    </ol>
  )
}

function Panel({ title, lead, children }: { title: string; lead?: ReactNode; children: ReactNode }) {
  return (
    <section className="panel">
      <h1>{title}</h1>
      {lead && <p className="lead">{lead}</p>}
      {children}
    </section>
  )
}

function Btn({ loading, loadingText, children, className = 'primary', ...rest }:
  React.ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean; loadingText?: string }) {
  return (
    <button className={`btn ${className} ${loading ? 'loading' : ''}`} disabled={loading || rest.disabled} aria-busy={loading} {...rest}>
      {loading ? (<><span className="spinner" /> {loadingText}</>) : children}
    </button>
  )
}

/** Runs `fn` with a busy flag. In demo mode (no Supabase) it adds a fake network delay first. */
function useRequest(ms = 1500) {
  const [busy, setBusy] = useState(false)
  const alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  const run = async (fn: () => void | Promise<void>) => {
    setBusy(true)
    try {
      if (!hasSupabase) await new Promise((r) => setTimeout(r, ms))
      if (alive.current) await fn()
    } finally { if (alive.current) setBusy(false) }
  }
  return [busy, run] as const
}

/* ------------------------------------------------------------------ */
/* OB-00 First task                                                    */
/* ------------------------------------------------------------------ */

const TASK_ICONS: Record<TaskId, ReactNode> = {
  orders: <I.Clipboard size={19} />, stock: <I.Gem size={19} />, payments: <I.Wallet size={19} />, catalogue: <I.Upload size={19} />,
}

function TaskScreen({ task, setTask, onContinue, onSkip }:
  { task: TaskId | null; setTask: (t: TaskId) => void; onContinue: () => void; onSkip: () => void }) {
  return (
    <Panel title="What do you want to do first?" lead="Pick the task you will do most. You can always change this later.">
      <form className="task-card" onSubmit={(e) => { e.preventDefault(); onContinue() }}>
        <div className="task-head">
          <span className="t" id="task-label">Your work</span>
          <button type="button" className="task-skip" onClick={onSkip}>Skip for now</button>
        </div>
        <div className="task-body">
          <fieldset className="task-list" aria-labelledby="task-label">
            {TASKS.map((x) => {
              const on = task === x.id
              return (
                <label key={x.id} className={`task ${on ? 'on' : ''}`}>
                  <input type="radio" name="first-task" className="sr" value={x.id} checked={on} onChange={() => setTask(x.id)} />
                  <span className="ico">{TASK_ICONS[x.id]}</span>
                  <span className="txt"><span className="t">{x.t}</span><br /><span className="d">{x.d}</span></span>
                  <span className="radio" aria-hidden="true" />
                </label>
              )
            })}
          </fieldset>
          <div className="actions">
            <span className="spacer" />
            <button type="submit" className="btn primary" disabled={!task}>Continue ›</button>
          </div>
        </div>
      </form>
      <p className="secure"><I.Lock size={13} /> Your information is secure with Threadora</p>
    </Panel>
  )
}

/* ------------------------------------------------------------------ */
/* OB-01 Email                                                       */
/* ------------------------------------------------------------------ */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function EmailScreen({ email, onSent }: { email: string; onSent: (e: string) => void }) {
  const [value, setValue] = useState(email)
  const [error, setError] = useState('')
  const [busy, run] = useRequest()

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const v = value.trim().toLowerCase()
    if (!EMAIL_RE.test(v)) { setError('This doesn’t look like an email address. Check and try again.'); return }
    run(async () => {
      try { if (hasSupabase) await sendOtp(v); onSent(v) }
      catch (err) { setError(friendly(err)) }
    })
  }

  return (
    <Panel title="Enter your email" lead={hasSupabase ? "We'll email you a login link to check it's you." : "We'll send a 6-digit code to your email to check it's you."}>
      <form className="card" onSubmit={submit} noValidate>
        <div className="field">
          <label className="label" htmlFor="email">Email address</label>
          <input
            id="email" type="email" className={`input ${error ? 'error' : ''}`} inputMode="email" autoComplete="email"
            placeholder="name@example.com" autoFocus disabled={busy} value={value}
            aria-invalid={!!error} aria-describedby="email-help"
            onChange={(e) => { setValue(e.target.value); setError('') }}
          />
          {error
            ? <p id="email-help" className="helper err"><I.Alert size={14} /> {error}</p>
            : <p id="email-help" className="helper">Use the email the office has saved for you.</p>}
        </div>
        <Btn type="submit" className="primary block" style={{ marginTop: 18 }} disabled={!value.trim()} loading={busy} loadingText="Sending…">
          {hasSupabase ? 'Send login link' : 'Send code'}
        </Btn>
      </form>
      <p className="below">
        Can't log in?
        <a className="link" href={CHAT_URL} target="_blank" rel="noreferrer"><I.Chat size={14} /> Chat with the office</a>
      </p>
    </Panel>
  )
}

/* ------------------------------------------------------------------ */
/* OB-02 Verify code                                                   */
/* ------------------------------------------------------------------ */

function OtpScreen({ email, onChange, onVerified, notify }:
  { email: string; onChange: () => void; onVerified: () => void; notify: (m: string) => void }) {
  const [digits, setDigits] = useState<string[]>(Array(6).fill(''))
  const [seconds, setSeconds] = useState(RESEND_SECONDS)
  const [tries, setTries] = useState(MAX_TRIES)
  const [error, setError] = useState('')
  const [busy, run] = useRequest()
  const refs = useRef<(HTMLInputElement | null)[]>([])
  const code = digits.join('')
  const locked = tries === 0

  const [focusTick, setFocusTick] = useState(0)
  // Focus the first box on mount and after a wrong code (once the inputs are enabled again)
  useEffect(() => { if (!busy) refs.current[0]?.focus() }, [focusTick, busy])
  useEffect(() => {
    if (seconds <= 0) return
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [seconds])

  const setAt = (i: number, v: string) => {
    const chars = v.replace(/\D/g, '')
    if (!chars) { setDigits((d) => d.map((x, j) => (j === i ? '' : x))); return }
    setDigits((d) => {
      const next = [...d]
      for (let k = 0; k < chars.length && i + k < 6; k++) next[i + k] = chars[k]
      return next
    })
    setError('')
    refs.current[Math.min(i + chars.length, 5)]?.focus()
  }

  const onKey = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) refs.current[i - 1]?.focus()
    if (e.key === 'ArrowLeft' && i > 0) refs.current[i - 1]?.focus()
    if (e.key === 'ArrowRight' && i < 5) refs.current[i + 1]?.focus()
  }

  const verify = (e?: React.FormEvent) => {
    e?.preventDefault()
    if (code.length < 6 || locked) return
    run(async () => {
      try {
        if (hasSupabase) await verifyOtp(email, code)
        else if (code === DEMO_WRONG_CODE) throw new Error('invalid code')
      } catch (err) {
        const left = tries - 1
        setTries(left)
        setError(left > 0
          ? `${friendly(err)} ${left} ${left === 1 ? 'try' : 'tries'} left.`
          : 'Too many wrong tries. Get a new code to try again.')
        setDigits(Array(6).fill(''))
        setFocusTick((n) => n + 1)
        return
      }
      onVerified()
    })
  }

  const resend = () => {
    if (hasSupabase) sendOtp(email).catch((err) => notify(friendly(err)))
    setSeconds(RESEND_SECONDS); setTries(MAX_TRIES); setError(''); setDigits(Array(6).fill(''))
    refs.current[0]?.focus()
    notify(`New code sent to ${email}`)
  }

  return (
    <Panel
      title={hasSupabase ? 'Check your email' : 'Enter the 6-digit code'}
      lead={
        <span className="sent-to" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 6 }}>
          <span>{hasSupabase
            ? <>We sent a login link to <b>{email}</b>. Open the email and tap <b>Log In</b>. This page continues by itself. Check spam if you don't see it.</>
            : <>Sent to {email}. Check your inbox and spam folder.</>}</span>
          <button type="button" className="link" onClick={onChange}><I.Edit size={13} /> Change email</button>
        </span>
      }
    >
      <form className="card" onSubmit={verify}>
        <div className="field">
          <label className="label" id="otp-label">{hasSupabase ? 'Got a 6-digit code instead? Enter it here' : '6-digit code'}</label>
          <div className={`otp ${error ? 'error' : ''}`} role="group" aria-labelledby="otp-label">
            {digits.map((d, i) => (
              <input
                key={i} ref={(el) => { refs.current[i] = el }}
                value={d} inputMode="numeric" autoComplete={i === 0 ? 'one-time-code' : 'off'}
                aria-label={`Digit ${i + 1}`} disabled={busy || locked} maxLength={6}
                onChange={(e) => setAt(i, e.target.value)}
                onKeyDown={(e) => onKey(i, e)}
                onFocus={(e) => e.target.select()}
              />
            ))}
          </div>
          {error && <p className="helper err" role="alert"><I.Alert size={14} /> {error}</p>}
          <div className="otp-meta">
            {seconds > 0
              ? <span className="sent-to"><I.Hourglass size={13} /> Resend code in 0:{String(seconds).padStart(2, '0')}</span>
              : <button type="button" className="link" onClick={resend}>Resend code</button>}
          </div>
        </div>
        <div className="actions">
          <button type="button" className="btn ghost" onClick={onChange} disabled={busy}>Back</button>
          <span className="spacer" />
          <Btn type="submit" disabled={code.length < 6 || locked} loading={busy} loadingText="Verifying…">Verify</Btn>
        </div>
      </form>
    </Panel>
  )
}

/* ------------------------------------------------------------------ */
/* OB-03 Your details                                                  */
/* ------------------------------------------------------------------ */

function DetailsScreen(props: {
  name: string; setName: (s: string) => void; photo: string | null; setPhoto: (s: string | null) => void
  email: string; onBack: () => void; onNext: () => void; onExit: () => void; notify: (m: string) => void
}) {
  const { name, setName, photo, setPhoto, email, onBack, onNext, onExit, notify } = props
  const [error, setError] = useState('')
  const [askExit, setAskExit] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const pick = (f?: File) => {
    if (!f) return
    if (!f.type.startsWith('image/')) return notify('Choose a photo (JPG or PNG).')
    if (f.size > 5 * 1024 * 1024) return notify('That photo is too big. Pick one under 5 MB.')
    const r = new FileReader()
    r.onload = () => setPhoto(r.result as string)
    r.readAsDataURL(f)
  }

  const next = (e: React.FormEvent) => {
    e.preventDefault()
    if (name.trim().length < 2) { setError('Enter your full name.'); return }
    onNext()
  }

  return (
    <Panel title="Confirm your details" lead="The office has already added your role and area. Check your name and add a photo if you like.">
      <form className="card" onSubmit={next} noValidate>
        <div className="photo-row">
          <div className="avatar">{photo ? <img src={photo} alt="Your profile photo" /> : <I.User size={20} />}</div>
          <div className="grow">
            <div className="t">Profile photo</div>
            <div className="d">Optional · helps shops recognise you</div>
          </div>
          {photo && <button type="button" className="btn ghost sm" onClick={() => setPhoto(null)}>Remove</button>}
          <button type="button" className="btn secondary sm" onClick={() => fileRef.current?.click()}>
            {photo ? 'Change' : 'Upload'}
          </button>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { pick(e.target.files?.[0]); e.target.value = '' }} />
        </div>
        <hr className="divider" />

        <div className="field">
          <label className="label" htmlFor="name">Full name</label>
          <input
            id="name" className={`input ${error ? 'error' : ''}`} value={name} autoComplete="name" placeholder="Enter your full name"
            aria-invalid={!!error} onChange={(e) => { setName(e.target.value); setError('') }}
          />
          {error ? <p className="helper err"><I.Alert size={14} /> {error}</p> : <p className="helper">As it should appear on bills</p>}
        </div>

        <div className="field">
          <span className="label">Email</span>
          <div className="locked">
            <span>{email}</span>
            <span className="verified"><I.Check size={13} /> Verified</span>
          </div>
        </div>

        <div className="grid-2">
          <div className="field">
            <span className="label">Role</span>
            <div className="locked"><span>{OFFICE.role}</span><I.Lock size={14} /></div>
          </div>
          <div className="field">
            <span className="label">Area</span>
            <div className="locked"><span>{OFFICE.area}</span><I.Lock size={14} /></div>
          </div>
        </div>
        <p className="note"><I.Info size={14} /> Role and area are set by the office. Ask them if something is wrong.</p>

        <div className="actions">
          <button type="button" className="btn ghost" onClick={onBack}>Back</button>
          <span className="spacer" />
          <button type="button" className="btn ghost" onClick={() => setAskExit(true)}>Save &amp; exit</button>
          <button type="submit" className="btn primary">Next</button>
        </div>
      </form>

      {askExit && (
        <div className="scrim" onClick={() => setAskExit(false)}>
          <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="exit-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="exit-title">Leave setup for now?</h2>
            <p>Your details are saved as a draft. Next time you log in, you'll continue from here.</p>
            <div className="actions">
              <button className="btn ghost" onClick={() => setAskExit(false)} autoFocus>Stay</button>
              <button className="btn primary" onClick={onExit}>Save &amp; exit</button>
            </div>
          </div>
        </div>
      )}
    </Panel>
  )
}

/* ------------------------------------------------------------------ */
/* OB-04 Categories                                                    */
/* ------------------------------------------------------------------ */

function CategoriesScreen({ cats, setCats, onBack, onNext, onSkip }:
  { cats: string[]; setCats: (c: string[]) => void; onBack: () => void; onNext: () => void; onSkip: () => void }) {
  const toggle = (id: string) => setCats(cats.includes(id) ? cats.filter((c) => c !== id) : [...cats, id])
  return (
    <Panel title="What do you sell?" lead="Pick the categories you handle. Your dashboard will show these first. You can change this later.">
      <div className="card">
        <div className="card-head">
          <span className="label">Product categories</span>
          {cats.length > 0 && <span className="pill success">{cats.length} selected</span>}
        </div>
        <div className="cats" role="group" aria-label="Product categories">
          {CATEGORIES.map((c) => {
            const on = cats.includes(c.id)
            return (
              <button key={c.id} type="button" className={`cat ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => toggle(c.id)}>
                <span className="check">{on && <I.Check size={12} strokeWidth={3} />}</span>
                <span><span className="t">{c.t}</span><br /><span className="d">{c.d}</span></span>
              </button>
            )
          })}
        </div>
        <div className="actions">
          <button type="button" className="btn ghost" onClick={onBack}>Back</button>
          <span className="spacer" />
          <button type="button" className="btn ghost" onClick={onSkip}>Skip for now</button>
          <button type="button" className="btn primary" disabled={cats.length === 0} onClick={onNext}>Next</button>
        </div>
      </div>
    </Panel>
  )
}

/* ------------------------------------------------------------------ */
/* OB-05 Review                                                        */
/* ------------------------------------------------------------------ */

const catNames = (ids: string[]) => CATEGORIES.filter((c) => ids.includes(c.id)).map((c) => c.t).join(', ')

function ReviewScreen({ name, email, cats, onEditName, onEditCats, onBack, onSent }: {
  name: string; email: string; cats: string[]
  onEditName: () => void; onEditCats: () => void; onBack: () => void; onSent: () => void | Promise<void>
}) {
  const [busy, run] = useRequest()
  const edit = (fn: () => void) => <button className="link" onClick={fn} disabled={busy}><I.Edit size={13} /> Edit</button>
  const lock = <span className="lock" aria-label="Set by the office"><I.Lock size={14} /></span>

  return (
    <Panel title="Review and submit" lead="Check your details before you send them. The office uses them to set up your account.">
      <div className="card">
        <div className="rows">
          <div className="row"><span className="k">Name</span><span className="v">{name.trim()}</span>{edit(onEditName)}</div>
          <div className="row"><span className="k">Email</span><span className="v">{email}</span><span className="verified"><I.Check size={13} /> Verified</span></div>
          <div className="row"><span className="k">Role</span><span className="v">{OFFICE.role}</span>{lock}</div>
          <div className="row"><span className="k">Area</span><span className="v">{OFFICE.area}</span>{lock}</div>
          <div className="row" style={{ borderBottom: 0 }}>
            <span className="k">Categories</span>
            <span className="v" style={cats.length ? undefined : { color: 'var(--text-3)', fontWeight: 500 }}>{cats.length ? catNames(cats) : 'Not added yet'}</span>
            {edit(onEditCats)}
          </div>
        </div>
        <p className="note info">
          <I.Info size={15} />
          {busy ? 'Sending your details to the office. This takes a few seconds.' : "The office approves new accounts. You'll get an email when yours is ready."}
        </p>
        <div className="actions">
          <button className="btn ghost" onClick={onBack} disabled={busy}>Back</button>
          <span className="spacer" />
          <Btn onClick={() => run(onSent)} loading={busy} loadingText="Sending…">Send to office</Btn>
        </div>
      </div>
      <p className="below ok"><I.Check size={14} /> Saved as a draft. If the network drops, nothing is lost.</p>
    </Panel>
  )
}

/* ------------------------------------------------------------------ */
/* OB-06 Approved                                                        */
/* ------------------------------------------------------------------ */

type TStep = { state: 'done' | 'current' | 'upcoming'; icon: ReactNode; t: string; d: string }

function Timeline({ steps }: { steps: TStep[] }) {
  return (
    <ol className="timeline">
      {steps.map((s) => (
        <li key={s.t} className={s.state}>
          <span className="dot">{s.icon}</span>
          <div><div className="t">{s.t}</div><div className="d">{s.d}</div></div>
        </li>
      ))}
    </ol>
  )
}

function ApprovedScreen({ sentAt, approvedAt, email, onContinue }: { sentAt: Date; approvedAt: Date; email: string; onContinue: () => void }) {
  return (
    <Panel title="You're approved" lead="The office approved your account. We've also sent you an email.">
      <div className="card">
        <div className="status-head">
          <span className="pill success"><span className="bullet" /> Approved</span>
          <span>Today, {fmtTime(approvedAt)}</span>
        </div>
        <Timeline steps={[
          { state: 'done', icon: <I.Check size={12} strokeWidth={2.5} />, t: 'Details sent to the office', d: `Today, ${fmtTime(sentAt)}` },
          { state: 'done', icon: <I.Check size={12} strokeWidth={2.5} />, t: 'Office approved your account', d: `${OFFICE.approver} · Today, ${fmtTime(approvedAt)}` },
          { state: 'done', icon: <I.Check size={12} strokeWidth={2.5} />, t: 'Email sent to you', d: email },
        ]} />
        <div className="actions">
          <button className="btn primary block" onClick={onContinue} autoFocus>Continue</button>
        </div>
      </div>
    </Panel>
  )
}

/* ------------------------------------------------------------------ */
/* OB-07 Account ready                                                 */
/* ------------------------------------------------------------------ */

const CAN_DO = ['Check live stock by size and colour', 'Share the catalogue and prices in one tap', 'Create orders and track payments']

function ReadyScreen({ name, photo, cats, task, approvedAt, onGo }:
  { name: string; photo: string | null; cats: string[]; task: TaskId | null; approvedAt: Date; onGo: () => void }) {
  // The task picked on the first screen goes to the top of the list
  const first = TASKS.find((x) => x.id === task)?.can
  const can = first ? [first, ...CAN_DO.filter((c) => c !== first)].slice(0, 3) : CAN_DO
  return (
    <Panel title="Your account is ready" lead={`Welcome to Threadora, ${firstName(name)}. You're all set to start selling.`}>
      <div className="card">
        <div className="status-head" style={{ borderBottom: 0, paddingBottom: 0, marginBottom: 0 }}>
          <span className="pill success"><span className="bullet" /> Approved</span>
          <span>Today, {fmtTime(approvedAt)}</span>
        </div>
        <div className="profile">
          <div className="avatar solid">{photo ? <img src={photo} alt="" /> : initials(name)}</div>
          <div>
            <div className="t">{name.trim()}</div>
            <div className="d">{OFFICE.role} · {OFFICE.area}</div>
            {cats.length > 0 && <div className="d">{catNames(cats)}</div>}
          </div>
        </div>
        <p className="can-label">You can now</p>
        <ul className="can">
          {can.map((t) => (
            <li key={t}><span className="tick"><I.Check size={11} strokeWidth={2.5} /></span>{t}</li>
          ))}
        </ul>
        <button className="btn primary block" onClick={onGo} autoFocus>Go to dashboard</button>
      </div>
    </Panel>
  )
}
