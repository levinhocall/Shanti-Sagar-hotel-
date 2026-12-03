import { useId, useState } from 'react'
import { DELIVERY_CATEGORIES, DELIVERY_CHECKED, DELIVERY_MENU, DELIVERY_SOURCE } from '../data/deliveryMenu'
import type { DeliveryCategory } from '../data/deliveryMenu'
import '../styles/delivery-menu.css'

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
const searchKey = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

export function DeliveryMenu() {
  const title = useId()
  const search = useId()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<DeliveryCategory | null>(null)
  const terms = searchKey(query).split(' ').filter(Boolean)
  const filtered = DELIVERY_MENU.filter((item) => (
    (category === null || category === item.category) &&
    terms.every((term) => searchKey(`${item.name} ${item.category}`).includes(term))
  ))

  return (
    <section id="delivery-menu" tabIndex={-1} className="ss-menu" aria-labelledby={title}>
      <div className="ss-menu__wrap">
        <header className="ss-menu__header">
          <div>
            <p className="ss-menu__kicker">The delivery edit</p>
            <h2 id={title}>From our kitchen.</h2>
          </div>
          <p className="ss-menu__lede">A selection from the public Magicpin menu. Prices shown in INR are for delivery, not dine-in.</p>
        </header>

        <div className="ss-menu__search">
          <label htmlFor={search}>Search dishes</label>
          <input id={search} type="search" value={query} placeholder="Try dosa or paneer" onChange={(event) => setQuery(event.target.value)} />
          {query && <button type="button" onClick={() => setQuery('')}>Clear search</button>}
        </div>

        <div className="ss-menu__filters" role="group" aria-label="Filter by dish category">
          <button type="button" aria-pressed={category === null} onClick={() => setCategory(null)}>All</button>
          {DELIVERY_CATEGORIES.map((group) => (
            <button key={group} type="button" aria-pressed={category === group} onClick={() => setCategory(group)}>{group}</button>
          ))}
        </div>
        <p className="ss-menu__results" role="status">{filtered.length} {filtered.length === 1 ? 'dish' : 'dishes'}</p>

        {filtered.length > 0 ? (
          <ul className="ss-menu__list" aria-label="Delivery dishes">
            {filtered.map((item) => (
              <li key={item.id}>
                <details className="ss-menu__dish">
                  <summary>
                    <span className="ss-menu__dish-name"><span>{item.name}</span><small>{item.category}</small></span>
                    <span className="ss-menu__price">{rupees.format(item.price)}</span>
                    <span className="ss-menu__toggle" aria-hidden="true" />
                  </summary>
                  <div className="ss-menu__details">
                    <p>Delivery price listed on Magicpin when checked on {DELIVERY_CHECKED}. Check the current menu for final pricing and availability.</p>
                    <a href={DELIVERY_SOURCE}>View on Magicpin <span aria-hidden="true">↗</span></a>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        ) : (
          <div className="ss-menu__empty">
            <p>No dishes match the current search and category.</p>
            <button type="button" onClick={() => { setQuery(''); setCategory(null) }}>Reset filters</button>
          </div>
        )}

        <footer className="ss-menu__footer">
          <p>Source: Magicpin delivery listing, checked {DELIVERY_CHECKED}. Prices and availability may change.</p>
          <a href={DELIVERY_SOURCE}>Open the current delivery menu <span aria-hidden="true">↗</span></a>
        </footer>
      </div>
    </section>
  )
}
