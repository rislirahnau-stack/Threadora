import * as I from './components/Icons'
import { CATEGORIES } from './App'

const NAV: [string, number?][] = [
  ['Overview'], ['Enquiries', 4], ['Catalogue'], ['Stock'], ['Orders', 18], ['Payments'], ['Dispatch'], ['Shops'],
]

const STOCK: Record<string, [string, number, number][]> = {
  kurtis: [['Cotton A-line kurti · Maroon', 42, 70], ['Rayon straight kurti · Navy', 18, 30]],
  western: [['Co-ord set · Olive', 26, 55], ['Wrap dress · Black', 9, 20]],
  ethnic: [['Chudidar set · Bottle green', 34, 60], ['Anarkali · Mustard', 12, 40]],
  gowns: [['Party gown · Wine', 8, 24], ['Net gown · Peach', 15, 30]],
  kids: [['Frock · Pink floral', 40, 60], ['Kurta set · Cream', 22, 40]],
  night: [['Cotton nighty · Blue print', 64, 90], ['Feeding nighty · Lilac', 20, 45]],
}

export function Dashboard({ name, photo, cats }: { name: string; photo: string | null; cats: string[] }) {
  const first = name.trim().split(/\s+/)[0] || 'there'
  const picked = cats.length ? cats : ['kurtis', 'gowns']
  const hour = new Date().getHours()
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="dash">
      <nav className="side" aria-label="Main">
        <div className="logo">Threadora<span className="dot">.</span></div>
        {NAV.map(([n, b]) => (
          <a key={n} href="#" className={`nav ${n === 'Overview' ? 'on' : ''}`} onClick={(e) => e.preventDefault()}>
            {n}{b ? <span className="badge">{b}</span> : null}
          </a>
        ))}
        <div className="helpcard"><b>Need help?</b>Chat with the office any time.</div>
      </nav>

      <main className="main">
        <div className="topbar">
          <div>
            <h1>{greet}, {first}</h1>
            <p>Here's your sales desk for today.</p>
          </div>
          <label className="search"><I.Search size={16} /><input placeholder="Search product, shop or order" /></label>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <button className="btn secondary sm" aria-label="Notifications"><I.Bell size={16} /></button>
            <button className="btn primary sm"><I.Plus size={16} /> New order</button>
            <div className="avatar solid" style={{ width: 36, height: 36, fontSize: 13 }}>
              {photo ? <img src={photo} alt="" /> : name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase()}
            </div>
          </div>
        </div>

        <section className="kpis">
          <div className="kpi"><div className="k">Today's sales</div><div className="v">₹48,250</div><div className="s up">↑ 12% vs yesterday</div></div>
          <div className="kpi"><div className="k">Open orders</div><div className="v">18</div><div className="s">6 ready to dispatch</div></div>
          <div className="kpi"><div className="k">New enquiries</div><div className="v">4</div><div className="s warn">2 waiting over 1 hour</div></div>
          <div className="kpi"><div className="k">Payments due</div><div className="v">₹1,12,400</div><div className="s warn">3 shops overdue</div></div>
        </section>

        <section className="panels">
          <div className="box">
            <h3>Live stock · your categories <span className="pill success">{picked.length} categories</span></h3>
            {picked.flatMap((id) => (STOCK[id] ?? []).map(([p, qty, max]) => (
              <div className="list-row" key={p}>
                <div>
                  <div className="t">{p}</div>
                  <div className="d">{CATEGORIES.find((c) => c.id === id)?.t} · S–XXL</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div className="stock-bar"><span style={{ width: `${(qty / max) * 100}%`, background: qty < 12 ? 'var(--accent)' : undefined }} /></div>
                  <b style={{ minWidth: 48, textAlign: 'right' }}>{qty} pcs</b>
                </div>
              </div>
            )))}
          </div>
          <div className="box">
            <h3>Recent orders</h3>
            {[
              ['Fathima Textiles, Tirur', '#TH-1042 · 120 pcs', 'Washing', 'warning'],
              ['Noor Fashions, Kottakkal', '#TH-1041 · 60 pcs', 'Packed', 'success'],
              ['Al Ameen Garments, Malappuram', '#TH-1039 · 200 pcs', 'Dispatched', 'success'],
              ['Rose Boutique, Manjeri', '#TH-1038 · 45 pcs', 'Payment due', 'warning'],
            ].map(([s, d, st, tone]) => (
              <div className="list-row" key={s}>
                <div><div className="t">{s}</div><div className="d">{d}</div></div>
                <span className={`pill ${tone}`}><span className="bullet" /> {st}</span>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
