import * as I from './components/Icons'
import { ORDERS, OPEN_STAGES, STAGES, inr, type Stage } from './dashData'

export type OrderFilter = 'all' | 'open' | 'today' | Stage

export function OrdersPage({ filter, setFilter, query, setQuery, t, onBack }: {
  filter: OrderFilter; setFilter: (f: OrderFilter) => void; query: string; setQuery: (q: string) => void
  t: (s: string) => string; onBack: () => void
}) {
  const match = (f: OrderFilter) => ORDERS.filter((x) =>
    f === 'all' ? true : f === 'open' ? OPEN_STAGES.includes(x.stage) : f === 'today' ? !!x.dispatch : x.stage === f)
  const tabs: { id: OrderFilter; label: string }[] = [
    { id: 'open', label: 'Open' }, { id: 'today', label: 'Dispatch today' },
    ...STAGES.map((s) => ({ id: s.id as OrderFilter, label: t(s.id) })), { id: 'all', label: 'All' },
  ]
  const q = query.trim().toLowerCase()
  const list = match(filter).filter((x) => !q || `${x.id} ${x.shop} ${x.town} ${x.note}`.toLowerCase().includes(q))
  const dot = (s: Stage) => STAGES.find((x) => x.id === s)!.dot

  return (
    <section className="orders">
      <button className="back" onClick={onBack}><I.ArrowLeft size={16} /> {t('Overview')}</button>
      <h1>{t('Orders')}</h1>
      <div className="tabs" role="tablist" aria-label="Filter orders">
        {tabs.map((x) => (
          <button key={x.id} role="tab" aria-selected={filter === x.id} className={filter === x.id ? 'on' : ''} onClick={() => setFilter(x.id)}>
            <span className="cap">{x.label}</span> <span className="n">{match(x.id).length}</span>
          </button>
        ))}
      </div>
      {q && (
        <p className="qinfo">
          {list.length} result{list.length === 1 ? '' : 's'} for “{query.trim()}”
          <button className="link" onClick={() => setQuery('')}>Clear search</button>
        </p>
      )}
      {list.length === 0 ? (
        <div className="empty">
          <I.Search size={22} />
          <b>No orders found</b>
          <p>Try another shop name or order number, or look in All orders.</p>
          <button className="btn outline" onClick={() => { setQuery(''); setFilter('all') }}>Show all orders</button>
        </div>
      ) : (
        <div className="otbl-wrap">
          <table className="otbl">
            <thead><tr><th>Order</th><th>Shop</th><th>Stage</th><th>Pieces</th><th>Amount</th><th>Update</th></tr></thead>
            <tbody>
              {list.map((x) => (
                <tr key={x.id}>
                  <td className="oid">#{x.id}</td>
                  <td><b>{x.shop}</b><span>{x.town}</span></td>
                  <td><span className="stage" style={{ '--c': dot(x.stage) } as React.CSSProperties}><i />{t(x.stage)}</span></td>
                  <td data-l="Pieces">{x.pcs ?? '—'}</td>
                  <td data-l="Amount">{x.amount ? inr(x.amount) : '—'}</td>
                  <td className="onote">
                    {x.dispatch && <span className="dpill blue">{x.dispatch === 'bus' ? 'Bus today' : 'Courier today'}</span>} {x.note}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <ul className="ocards">
            {list.map((x) => (
              <li key={x.id}>
                <div className="oc-top"><b>{x.shop}</b><span className="oid">#{x.id}</span></div>
                <div className="oc-meta">
                  <span className="stage" style={{ '--c': dot(x.stage) } as React.CSSProperties}><i />{t(x.stage)}</span>
                  <span aria-hidden="true">·</span> {x.town}
                </div>
                <div className={x.pcs ? 'oc-qty' : 'oc-qty none'}>{x.pcs ? `${x.pcs} pcs · ${x.amount ? inr(x.amount) : '—'}` : t('No quantity yet')}</div>
                <div className="oc-note">
                  {x.dispatch && <span className="dpill blue">{x.dispatch === 'bus' ? 'Bus today' : 'Courier today'}</span>} {x.note}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
